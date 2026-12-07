#!/usr/bin/env python3
"""House 17's deterministic campaign model; this is not browser or human QA.

Run from the repository: python3 tests/playtest_simulator.py --seeds 1000
Use --allow-incomplete to exercise a modeled slice, never to claim release readiness.
"""
from __future__ import annotations

import argparse
from collections import Counter, deque
from dataclasses import dataclass, replace
import json
import math
from pathlib import Path
import random
import subprocess
import sys
from typing import NamedTuple

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATA = ROOT / "src/data/acts_1_to_6.json"
STEP_KINDS = {"observe", "interpret", "apply", "combine", "listen", "decode", "compare",
              "verify", "commit", "collect", "inspect", "trace", "align", "confirm", "deduce",
              "read", "use", "solve", "document", "match", "file", "configure"}
OBSERVATION = {"observe", "listen", "read", "inspect", "collect"}
DEDUCTION = {"interpret", "decode", "compare", "deduce", "trace", "match", "align", "combine", "verify"}
APPLICATION = {"apply", "commit", "confirm", "file", "use", "verify", "solve", "configure"}
TELL_CHANNELS = {"shadow", "draft", "audio", "light", "reflection", "texture", "echo",
                 "sound", "visual", "spatial", "tactile", "temperature", "acoustic",
                 "pattern", "airflow", "geometry"}
SENSOR_FAMILIES = {
    "shadow": "light", "reflection": "light", "visual": "light", "sound": "audio",
    "echo": "audio", "acoustic": "audio", "airflow": "draft",
    "geometry": "spatial",
}


class ModelError(ValueError):
    """The Act data cannot substantiate the requested claim."""


def need(condition, message):
    if not condition:
        raise ModelError(message)


def records(value, label, key="id"):
    need(isinstance(value, list), f"{label} must be an array")
    result = {}
    for row in value:
        identity = row.get(key) if isinstance(row, dict) else None
        need(isinstance(identity, str) and identity.strip(), f"{label}: missing {key}")
        need(identity not in result, f"{label}: duplicate {identity}")
        result[identity] = row
    return result


def names(value, label, allowed):
    need(isinstance(value, list) and all(isinstance(x, str) for x in value),
         f"{label} must be an array of IDs")
    need(len(value) == len(set(value)), f"{label} contains duplicates")
    missing = set(value) - set(allowed)
    need(not missing, f"{label}: unknown IDs {', '.join(sorted(missing))}")
    return tuple(value)


def seconds(value, label, minimum=0):
    need(type(value) in (int, float) and math.isfinite(value) and value >= minimum,
         f"{label} must be a finite number >= {minimum}")
    return float(value)


class Edge(NamedTuple):
    id: str
    first: str
    second: str
    requires: tuple[str, ...]
    one_way: bool
    seconds: float
    item: str | None
    consume: bool
    closes_when: tuple[str, ...]
    requires_steps: tuple[str, ...]
    disabled_steps: tuple[str, ...]
    clear_steps: tuple[str, ...]
    requires_traversed: tuple[str, ...]


class Step(NamedTuple):
    id: str
    room: str
    requires: frozenset[str]
    kind: str
    seconds: float
    item: str | None


class Trap(NamedTuple):
    id: str
    room: str
    safe_exit: str
    required: float
    normal: float
    zero: float


@dataclass(frozen=True)
class Shift:
    id: str
    rooms: frozenset[str]
    remove: frozenset[str]
    add: tuple[Edge, ...]
    requires: tuple[str, ...]


@dataclass(frozen=True)
class Jam:
    id: str
    room: str
    recovery: str
    limit: int
    windows: tuple[tuple[frozenset[str], frozenset[str]], ...]
    blocks: frozenset[str]
    holds_room: bool = False


@dataclass(frozen=True)
class State:
    room: str
    done: frozenset[str]
    # An item missing from this tuple is carried. Ground items retain their exact room.
    ground: tuple[tuple[str, str], ...]
    applied: frozenset[str]
    opened: frozenset[str] = frozenset()
    consumed: frozenset[str] = frozenset()
    cleared_traps: frozenset[str] = frozenset()
    traversed: frozenset[str] = frozenset()
    faults: tuple[tuple[str, int], ...] = ()


class Action(NamedTuple):
    kind: str
    name: str
    state: State
    seconds: float


class Act:
    def __init__(self, raw):
        self.id = raw.get("id")
        need(type(self.id) is int and 1 <= self.id <= 6, "Act id must be 1–6")
        self.title = raw.get("title", f"Act {self.id}")
        self.timing_mode = raw.get("timingMode", "authored")
        need(self.timing_mode in ("authored", "structural-only"), f"Act {self.id}: unknown timing mode")
        self.rooms = records(raw.get("rooms"), f"Act {self.id} rooms")
        self.start, self.exit = raw.get("start"), raw.get("exit")
        need(self.start in self.rooms and self.exit in self.rooms and self.start != self.exit,
             f"Act {self.id}: distinct, declared start and exit required")
        need(type(raw.get("inventorySlots", 6)) is int and raw.get("inventorySlots", 6) == 6,
             "The audit models exactly six inventory slots")
        self.items = records(raw.get("items", []), "items")
        self.critical = frozenset(i for i, item in self.items.items() if item.get("critical") is True)
        for key, item in self.items.items():
            need(item.get("room") in self.rooms, f"item {key}: unknown room")
        puzzles = records(raw.get("puzzles"), "puzzles")
        need(puzzles, f"Act {self.id}: no puzzles")
        self.required = frozenset(p for p, row in puzzles.items() if row.get("required", True))
        need(self.required, f"Act {self.id}: no progression puzzles")
        self.by_puzzle = {}
        self.steps = {}
        self.step_puzzles = {}
        self.step_annotations = {}
        for puzzle, row in puzzles.items():
            rows = records(row.get("steps"), f"puzzle {puzzle} steps")
            need(len(rows) >= 3, f"puzzle {puzzle}: fewer than three connected steps")
            depths, roles, visiting = {}, {}, set()

            def depth(identity):
                if identity in depths:
                    return depths[identity]
                need(identity not in visiting, f"puzzle {puzzle}: cyclic evidence steps")
                visiting.add(identity)
                requisites = names(rows[identity].get("requires", []),
                                  f"puzzle {puzzle}/{identity} requires", rows)
                value = 1 + max((depth(req) for req in requisites), default=0)
                visiting.remove(identity)
                kind = rows[identity].get("kind")
                before = set().union(*(roles[req] for req in requisites))
                roles[identity] = before | ({1} if kind in OBSERVATION else set())
                if kind in DEDUCTION and 1 in before:
                    roles[identity].add(2)
                if kind in APPLICATION and 2 in before:
                    roles[identity].add(3)
                depths[identity] = value
                return value

            need(max(map(depth, rows)) >= 3, f"puzzle {puzzle}: steps are not a connected chain")
            need(any(3 in role for role in roles.values()),
                 f"puzzle {puzzle}: no connected observation → deduction → application path")
            self.by_puzzle[puzzle] = frozenset(f"{puzzle}/{step}" for step in rows)
            for step, entry in rows.items():
                full = f"{puzzle}/{step}"
                loc, kind = entry.get("room"), entry.get("kind")
                need(loc in self.rooms, f"step {full}: unknown room")
                need(kind in STEP_KINDS, f"step {full}: unknown kind {kind!r}")
                clue = entry.get("clue")
                need(isinstance(clue, str) and len(clue.strip()) >= 8,
                     f"step {full}: missing diegetic clue/action text")
                item = entry.get("item")
                need(item is None or item in self.items, f"step {full}: unknown item")
                prereq = frozenset(f"{puzzle}/{p}" for p in entry.get("requires", []))
                self.step_puzzles[full] = puzzle
                self.step_annotations[full] = entry
                self.steps[full] = Step(full, loc, prereq, kind,
                                        seconds(entry.get("seconds", row.get("seconds", 0)),
                                                f"step {full} seconds"), item)
        self.puzzle_prerequisites = {
            key: names(puzzle.get("requiresPuzzles", []), f"puzzle {key} requiresPuzzles", self.by_puzzle)
            for key, puzzle in puzzles.items()
        }
        def assert_acyclic(key, path=frozenset()):
            need(key not in path, f"puzzle {key}: cyclic puzzle prerequisites")
            for prior in self.puzzle_prerequisites[key]:
                assert_acyclic(prior, path | {key})
        for key in puzzles:
            assert_acyclic(key)
        self.item_requirements = {
            key: names(item.get("requires", []), f"item {key} requires", self.by_puzzle)
            for key, item in self.items.items()
        }
        self.edge_ids = set(records(raw.get("edges"), "edges"))
        authored_shifts = records(raw.get("shifts", []), "shifts")
        for raw_shift in authored_shifts.values():
            self.edge_ids.update(records(raw_shift.get("addEdges", []), "shift edges"))
        self.edges = self.parse_edges(raw.get("edges"), "edges")
        self.shifts = {}
        all_ids = {e.id for e in self.edges}
        for key, shift in authored_shifts.items():
            erased = frozenset(names(shift.get("deleteRooms", []), key + " deleteRooms", self.rooms))
            removed = frozenset(names(shift.get("removeEdges", []), key + " removeEdges", all_ids))
            added = self.parse_edges(shift.get("addEdges", []), key + " addEdges")
            need(erased or removed or added, f"shift {key}: no graph effect")
            need(all(e.id not in all_ids and e.first not in erased and e.second not in erased
                     for e in added), f"shift {key}: invalid or duplicate added edge")
            self.shifts[key] = Shift(key, erased, removed, added,
                                     names(shift.get("requires", []), key + " requires", self.by_puzzle))
            all_ids.update(e.id for e in added)
        all_edges = (*self.edges, *(edge for shift in self.shifts.values() for edge in shift.add))
        self.tracked_traversals = frozenset(prior for edge in all_edges for prior in edge.requires_traversed)
        self.traps = {}
        for key, trap in records(raw.get("traps", []), "traps").items():
            room, safe = trap.get("room"), trap.get("safeExit")
            need(room in self.rooms and safe in self.rooms and room != safe and room not in self.traps,
                 f"trap {key}: distinct valid trap room and safe exit required")
            tells = trap.get("voidTells")
            need(isinstance(tells, list), f"trap {key}: missing Deleted Void tells")
            senses = set()
            descriptions = set()
            for tell in tells:
                need(isinstance(tell, dict), f"trap {key}: invalid tell")
                channel, description = tell.get("channel"), tell.get("description")
                need(channel in TELL_CHANNELS and isinstance(description, str) and len(description.strip()) >= 8
                     and tell.get("deterministic") is True,
                     f"trap {key}: tell must be named, described and deterministic")
                senses.add(SENSOR_FAMILIES.get(channel, channel))
                descriptions.add(description.strip().casefold())
            need(len(senses) >= 2 and len(descriptions) >= 2,
                 f"trap {key}: need two independently distinguishable Deleted Void tells")
            duration = seconds(trap.get("timerSeconds"), key + " timerSeconds", 1)
            zero = seconds(trap.get("zeroPardonSeconds", duration), key + " zeroPardonSeconds", 1)
            need(zero <= duration, f"trap {key}: zero Pardon timer is longer than normal")
            required = sum(seconds(trap.get(part), key + " " + part, 0.01)
                           for part in ("solveSeconds", "unlatchSeconds", "escapeSeconds", "hideSeconds"))
            # A supplied per-trap margin budgets transitions/input, not extra playtime.
            margin = seconds(trap.get("reactionMarginSeconds", 2), key + " margin", 0)
            need(required + margin <= zero,
                 f"trap {key}: 0% Pardon permits {zero:g}s, needs {required + margin:g}s including margin")
            self.traps[room] = Trap(key, room, safe, required, duration, zero)

        edge_ids = {edge.id for edge in self.edges if edge.item}
        edge_ids.update(edge.id for shift in self.shifts.values() for edge in shift.add if edge.item)
        self.step_opening = {
            key: frozenset(names(entry.get("requiresOpened", []),
                                 f"step {key} requiresOpened", edge_ids))
            for key, entry in self.step_annotations.items()
        }
        trap_ids = {trap.id for trap in self.traps.values()}
        self.step_traps = {
            key: frozenset(names(entry.get("requiresTrapClears", []),
                                 f"step {key} requiresTrapClears", trap_ids))
            for key, entry in self.step_annotations.items()
        }
        self.jams = {}
        for key, row in records(raw.get("jams", []), "local jams").items():
            loc, limit = row.get("room"), row.get("strikeLimit")
            recovery = row.get("recoverRoom", loc)
            need(loc in self.rooms and recovery in self.rooms and type(limit) is int and 1 <= limit <= 6,
                 f"jam {key}: room and usable strike limit required")
            blocked = frozenset(names(row.get("blocks", []), key + " blocked steps", self.steps))
            need(blocked and all(self.steps[step].room == loc for step in blocked),
                 f"jam {key}: blocked local steps required")
            windows = []
            for name, window in records(row.get("windows"), key + " windows").items():
                before = frozenset(names(window.get("after", []), name + " after", self.steps))
                until = frozenset(names(window.get("until", []), name + " until", self.steps))
                need(before and until and before.isdisjoint(until),
                     f"jam {key}/{name}: independent start and end needed")
                windows.append((before, until))
            need(windows, f"jam {key}: no valid failure window")
            holds = row.get("holdRoom", False)
            need(type(holds) is bool and (not holds or recovery == loc),
                 f"jam {key}: a held room needs recovery inside it")
            self.jams[key] = Jam(key, loc, recovery, limit, tuple(windows), blocked, holds)
        self.initial = State(self.start, frozenset(),
                             tuple(sorted((key, item["room"]) for key, item in self.items.items())),
                             frozenset())
        self.search_cache = {}
        self.layout_cache = {}
        self.limit = 100_000

    def parse_edges(self, rows, label):
        edges = []
        for identity, room in records(rows, label).items():
            first, second = room.get("from"), room.get("to")
            need(first in self.rooms and second in self.rooms and first != second,
                 f"edge {identity}: distinct valid rooms required")
            item = room.get("item")
            need(item is None or item in self.items, f"edge {identity}: unknown unlock item")
            consume = room.get("consumeItem", False)
            need(type(consume) is bool and (not consume or item is not None),
                 f"edge {identity}: consumeItem requires an unlock item")
            edges.append(Edge(identity, first, second,
                              names(room.get("requires", []), f"edge {identity} requires", self.by_puzzle),
                              room.get("oneWay") is True,
                              seconds(room.get("seconds", 3), f"edge {identity} seconds", 0.01), item, consume,
                              names(room.get("closesWhen", []), f"edge {identity} closesWhen", self.by_puzzle),
                              names(room.get("requiresSteps", []), f"edge {identity} requiresSteps", self.steps),
                              names(room.get("disabledSteps", []), f"edge {identity} disabledSteps", self.steps),
                              names(room.get("clearSteps", []), f"edge {identity} clearSteps", self.steps),
                              names(room.get("requiresTraversed", []), f"edge {identity} requiresTraversed", self.edge_ids)))
        return tuple(edges)

    def solved(self, state, puzzle):
        return self.by_puzzle[puzzle] <= state.done

    def win(self, state):
        return state.room == self.exit and all(self.solved(state, p) for p in self.required)

    def layout(self, applied):
        if applied in self.layout_cache:
            return self.layout_cache[applied]
        removed = set()
        gone = set()
        edges = list(self.edges)
        for key in sorted(applied):
            shift = self.shifts[key]
            gone.update(shift.rooms)
            removed.update(shift.remove)
            edges.extend(shift.add)
        graph = {room: [] for room in self.rooms if room not in gone}
        for edge in edges:
            if edge.id in removed or edge.first not in graph or edge.second not in graph:
                continue
            graph[edge.first].append((edge.second, edge))
            if not edge.one_way:
                graph[edge.second].append((edge.first, edge))
        self.layout_cache[applied] = graph
        return graph

    def admissible_actions(self, state, *, drops=False):
        graph = self.layout(state.applied)
        if state.room not in graph:
            return []
        actions = []
        trap = self.traps.get(state.room)
        ground = dict(state.ground)
        carried = set(self.items) - set(ground) - state.consumed
        faults = dict(state.faults)
        held = any(jam.holds_room and jam.room == state.room and faults.get(key) == jam.limit
                   for key, jam in self.jams.items())
        for dest, edge in graph[state.room]:
            if held or (trap and dest != trap.safe_exit):
                continue
            if (not state.traversed.issuperset(edge.requires_traversed)
                    or not state.done.issuperset(edge.requires_steps) or not state.done.isdisjoint(edge.disabled_steps)
                    or any(not self.solved(state, p) for p in edge.requires)):
                continue
            if any(self.solved(state, p) for p in edge.closes_when):
                continue
            opened, consumed = state.opened, state.consumed
            if edge.item and edge.id not in opened:
                if edge.item not in carried:
                    continue
                opened = opened | {edge.id}
                if edge.consume:
                    consumed = consumed | {edge.item}
            cleared = state.cleared_traps | {trap.id} if trap else state.cleared_traps
            used = state.traversed | {edge.id} if edge.id in self.tracked_traversals else state.traversed
            actions.append(Action("travel", dest, replace(state, room=dest, opened=opened, consumed=consumed,
                                                          cleared_traps=cleared, done=state.done.difference(edge.clear_steps),
                                                          traversed=used),
                                  edge.seconds + (trap.required if trap else 0)))
        blocked = set()
        for key, jam in self.jams.items():
            count = faults.get(key, 0)
            if count == jam.limit:
                blocked.update(jam.blocks)
                if state.room == jam.recovery:
                    actions.append(Action("recover", key, replace(state, faults=tuple(
                        (name, n) for name, n in state.faults if name != key)), 0))
            elif state.room == jam.room and any(before <= state.done and not until.intersection(state.done)
                                               for before, until in jam.windows):
                updated = {**faults, key: count + 1}
                actions.append(Action("wrong-commit", key, replace(
                    state, faults=tuple(sorted(updated.items()))), 0))
        for id_, step in self.steps.items():
            if (id_ not in blocked and id_ not in state.done and step.room == state.room and step.requires <= state.done
                    and self.step_opening[id_] <= state.opened
                    and self.step_traps[id_] <= state.cleared_traps
                    and all(self.solved(state, p) for p in self.puzzle_prerequisites[self.step_puzzles[id_]])
                    and (step.item is None or step.item in carried)):
                actions.append(Action("step", id_, replace(state, done=state.done | {id_}), step.seconds))
        for key in sorted(self.items):
            here = ground.get(key)
            if (here == state.room and len(carried) < 6
                    and all(self.solved(state, p) for p in self.item_requirements[key])):
                updated = tuple((item, room) for item, room in state.ground if item != key)
                actions.append(Action("pick", key, replace(state, ground=updated), 2))
            if drops and key in carried:
                updated = tuple(sorted((*state.ground, (key, state.room))))
                actions.append(Action("drop", key, replace(state, ground=updated), 1))
        return actions

    def shortest(self, start):
        """Exact reachable win search in a fixed graph; optional shifts never rescue a bad state."""
        if start in self.search_cache:
            return self.search_cache[start]
        seen = {start: None}
        queue = deque([start])
        while queue:
            state = queue.popleft()
            if self.win(state):
                result = []
                while seen[state]:
                    state, action = seen[state]
                    result.append(action)
                answer = tuple(reversed(result))
                self.search_cache[start] = answer
                return answer
            # Initially use monotone pickup and evidence. Dropping is only needed
            # once six slots are occupied, where every carried item can be freed.
            actions = self.admissible_actions(state, drops=len(self.items) - len(state.ground) - len(state.consumed) >= 6)
            for action in actions:
                if action.state not in seen:
                    seen[action.state] = (state, action)
                    queue.append(action.state)
            need(len(seen) <= self.limit, f"Act {self.id}: state search limit exceeded; result unknown")
        self.search_cache[start] = None
        return None

    def try_shift(self, state, shift):
        if (shift.id in state.applied or state.room in shift.rooms or self.exit in shift.rooms
                or any(room in shift.rooms and item in self.critical for item, room in state.ground)
                or any(not self.solved(state, p) for p in shift.requires)):
            return None
        changed = replace(state, applied=state.applied | {shift.id})
        return changed if self.shortest(changed) is not None else None

    def audit_reachable_states(self):
        """Enumerate all modeled actions, then prove reverse-reachability of a win."""
        parents = {self.initial: []}
        discovered = {self.initial: None}
        agenda = deque([self.initial])
        winners = []
        denied = Counter()
        jammed = Counter()
        while agenda:
            state = agenda.popleft()
            for key, count in state.faults:
                if count == self.jams[key].limit:
                    jammed[key] += 1
            if self.win(state):
                winners.append(state)
                continue
            actions = self.admissible_actions(state, drops=True)
            for shift in self.shifts.values():
                if shift.id in state.applied or any(not self.solved(state, p) for p in shift.requires):
                    continue
                changed = self.try_shift(state, shift)
                if changed is None:
                    denied[shift.id] += 1
                else:
                    actions.append(Action("shift", shift.id, changed, 0))
            for action in actions:
                new = action.state
                if new not in parents:
                    parents[new] = []
                    discovered[new] = (state, f"{action.kind} {action.name}")
                    agenda.append(new)
                parents[new].append(state)
            need(len(parents) <= self.limit,
                 f"Act {self.id}: exhaustive action limit exceeded; result unknown")
        recoverable = set(winners)
        queue = deque(winners)
        while queue:
            for prior in parents[queue.popleft()]:
                if prior not in recoverable:
                    recoverable.add(prior)
                    queue.append(prior)
        unacceptable = set(parents) - recoverable
        traceback = []
        if unacceptable:
            # Shortest counterexample is more useful than a long seed trace.
            target = next(state for state in discovered if state in unacceptable)
            while discovered[target]:
                target, action = discovered[target]
                traceback.append(action)
            traceback.reverse()
        return {"states": len(parents), "recoverableStates": len(recoverable),
                "deadStates": len(unacceptable), "counterexample": traceback,
                "guardVetoesByShift": dict(denied), "jammedStates": dict(jammed)}

    def simulate(self, seed, mode):
        rng = random.Random(seed)
        pardon = 0 if seed % 3 == 0 else rng.randint(1, 100)
        state = self.initial
        time = 0.0
        tallies = Counter()
        considered = set()
        drop_chance = .22 if mode == "cautious" else .12
        route = self.shortest(state)
        if route is None:
            return Run(False, time, tallies, pardon, "starting graph has no valid path")
        # Each cycle ordinarily spends one action on a shortest path. Additional
        # detours/drop attempts are bounded and never grant puzzle completion.
        for _ in range(max(100, len(route) * 12 + len(self.shifts) * 5)):
            if self.win(state):
                return Run(True, time, tallies, pardon)
            candidates = [s for s in self.shifts.values()
                          if s.id not in considered and all(self.solved(state, p) for p in s.requires)]
            if candidates and (rng.random() < .33 or len(route) <= 2):
                shift = rng.choice(candidates)
                considered.add(shift.id)
                tallies["shiftAttempts"] += 1
                moved = self.try_shift(state, shift)
                if moved is not None:
                    tallies["shiftAccepted"] += 1
                    state = moved
                    route = self.shortest(state)
                else:
                    tallies["shiftVetoed"] += 1
            carried = set(self.items) - set(dict(state.ground)) - state.consumed
            if carried and rng.random() < drop_chance:
                options = [a for a in self.admissible_actions(state, drops=True) if a.kind == "drop"]
                if options:
                    accident = rng.choice(options)
                    tallies["accidentalDrops"] += 1
                    if self.shortest(accident.state) is None:
                        return Run(False, time, tallies, pardon,
                                   f"dropping {accident.name} in {state.room} strands progression")
                    state = accident.state
                    time += accident.seconds
                    route = self.shortest(state)
            if not route:
                return Run(False, time, tallies, pardon, "progression route lost")
            action = route[0]
            # Seeded timing variance for model estimates, not emulated human speed.
            min_factor, max_factor = ((.92, 1.27) if mode == "cautious" else (.78, 1.03))
            base = action.seconds
            trap = self.traps.get(state.room) if action.kind == "travel" else None
            if trap:
                budget = trap.zero if pardon == 0 else trap.normal
                if trap.required > budget:
                    return Run(False, time, tallies, pardon, f"trap {trap.id} timer cannot be met")
                tallies["trapEscapes"] += 1
                if pardon == 0:
                    tallies["zeroPardonTrapEscapes"] += 1
                base -= trap.required
                time += trap.required
            time += base * rng.uniform(min_factor, max_factor)
            tallies[action.kind + "Actions"] += 1
            state = action.state
            route = route[1:]
        return Run(False, time, tallies, pardon, "bounded playthrough action budget exceeded")


@dataclass
class Run:
    won: bool
    seconds: float
    counts: Counter
    pardon: int
    error: str | None = None


def percentile(values, share):
    values = sorted(values)
    if not values:
        return None
    return round(values[round((len(values) - 1) * share)] / 60, 3)


def audit(raw, seeds=1000, allow_incomplete=False, seed_start=0):
    need(isinstance(raw, dict) and isinstance(raw.get("acts"), list),
         "Campaign data must contain an acts array")
    need(seeds > 0 and seed_start >= 0, "A positive seed count and non-negative seed are required")
    need(all(isinstance(spec, dict) for spec in raw["acts"]), "acts array contains a non-object")
    acts = [Act(spec) for spec in raw["acts"]]
    ids = {a.id for a in acts}
    need(len(ids) == len(acts), "Duplicate Act ID")
    need(acts, "No playable data is present")
    missing = sorted(set(range(1, 7)) - ids)
    reports = []
    blockers = []
    if missing:
        blockers.append("Missing modeled acts: " + ", ".join(map(str, missing)))
    for act in sorted(acts, key=lambda a: a.id):
        graph_audit = act.audit_reachable_states()
        rows = []
        act_tallies = Counter()
        errors = []
        if act.timing_mode == "structural-only":
            blockers.append(f"Act {act.id} is a structural slice without a timing estimate")
        for mode in (() if act.timing_mode == "structural-only" else ("cautious", "speedrunner")):
            times = []
            zero_pardon_runs = 0
            for number in range(seed_start, seed_start + seeds):
                run = act.simulate(number, mode)
                act_tallies.update(run.counts)
                zero_pardon_runs += run.pardon == 0
                if run.won:
                    times.append(run.seconds)
                else:
                    if len(errors) < 12:
                        errors.append({"mode": mode, "seed": number, "reason": run.error})
            rows.append({"mode": mode, "passed": len(times), "failed": seeds-len(times),
                         "zeroPardonRuns": zero_pardon_runs, "minutesMin": percentile(times, 0),
                         "minutesP50": percentile(times, .5), "minutesP95": percentile(times, .95),
                         "minutesMax": percentile(times, 1)})
        if graph_audit["deadStates"]:
            blockers.append(f"Act {act.id} contains reachable unrecoverable modeled states")
        if any(r["failed"] for r in rows):
            blockers.append(f"Act {act.id} has unsuccessful model playthroughs")
        if not act.shifts:
            blockers.append(f"Act {act.id} does not model dynamic room shifts")
        if not act.traps:
            blockers.append(f"Act {act.id} does not model any trap encounters")
        under_target = [r["mode"] for r in rows if r["minutesP50"] is not None and r["minutesP50"] < 30]
        if under_target:
            blockers.append(f"Act {act.id} model median is below 30 minutes: {', '.join(under_target)}")
        reports.append({"act": act.id, "title": act.title, "timingMode": act.timing_mode, "trialModes": rows, "counts": dict(act_tallies),
                        "puzzles": len(act.by_puzzle), "requiredPuzzles": len(act.required),
                        "traps": len(act.traps), "shifts": len(act.shifts), "failureExamples": errors,
                        "graphAudit": graph_audit})
    blockers += ["No browser evidence or human first-play timings are read by this simulator"]
    model_failed = (any(r["failed"] for a in reports for r in a["trialModes"])
                    or any(a["graphAudit"]["deadStates"] for a in reports))
    puzzle_count = sum(report["puzzles"] for report in reports)
    core_count = sum(report["requiredPuzzles"] for report in reports)
    if core_count < 300 or puzzle_count - core_count < 100:
        blockers.append(f"Modeled puzzles: {core_count} required and {puzzle_count-core_count} optional; requested 300 and 100")
    return {
        "audit": "scoped-model" if allow_incomplete else "release-request",
        "coverage": raw.get("coverage", "unspecified model scope"),
        "releaseReady": False,
        "modelPassed": not model_failed,
        "seedStart": seed_start,
        "seedsPerModePerAct": seeds,
        "timingScope": "Only authored slices have action estimates with seeded variance. Structural slices deliberately have no timings. Neither is human playtime.",
        "safetyScope": "Exhaustive finite modeled states plus sampled routes; not a proof about the game runtime.",
        "missingActs": missing,
        "modeledPuzzleCounts": {"required": core_count, "optional": puzzle_count-core_count},
        "productionRuntimeTrials": 0,
        "acts": reports,
        "releaseBlockers": blockers,
    }


def read_live_rules(runner, expected, seeds, seed_start, *, singleton=False):
    """Validate the subprocess evidence envelope, not runtime coverage."""
    result = subprocess.run(
        ["node", runner, f"seeds={seeds}", f"seedStart={seed_start}"],
        cwd=ROOT, capture_output=True, text=True, timeout=60,
    )
    need(bool(result.stdout.strip()), f"{runner} did not produce evidence")
    decoded = json.loads(result.stdout)
    rows = [decoded] if singleton else decoded
    need(isinstance(rows, list) and len(rows) == len(expected), f"{runner}: unexpected rule modules")
    for record, module in zip(rows, expected):
        need(isinstance(record, dict) and record.get("implementation") == module
             and record.get("seeds") == seeds and record.get("seedStart") == seed_start
             and type(record.get("passed")) is int and type(record.get("failed")) is int
             and record["passed"] >= 0 and record["failed"] >= 0
             and record["passed"] + record["failed"] == seeds
             and record.get("browserTrials") == 0 and record.get("humanTrials") == 0,
             f"{runner}: evidence does not match the requested seed interval and scope")
    return rows, bool(result.returncode or any(row["failed"] for row in rows))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--seeds", type=int, default=1000, help="number of seeds per mode per Act")
    parser.add_argument("--seed-start", type=int, default=0)
    parser.add_argument("--allow-incomplete", action="store_true",
                        help="return success for a passing scoped model; never certify release")
    parser.add_argument("--with-live-service-chime", action="store_true",
                        help="also exercise the real JS Act I service chime rules; not a browser or campaign trial")
    parser.add_argument("--with-live-room-rules", action="store_true",
                        help="also exercise six live room rule modules, separately from the campaign model")
    parser.add_argument("--with-live-dream-rules", action="store_true",
                        help="also exercise Etta and Ward contact/progression models, not a browser playthrough")
    parser.add_argument("--with-live-act-five-rules", action="store_true",
                        help="also exercise Blind Landing, Returned Hem and Far Face rules; not a campaign run")
    parser.add_argument("--with-live-optional-rules", action="store_true",
                        help="check five named optional chapter graphs, save/return rules and bad actions; not time or play coverage")
    args = parser.parse_args(argv)
    try:
        raw = json.loads(args.data.read_text(encoding="utf-8"))
        report = audit(raw, args.seeds, args.allow_incomplete, args.seed_start)
        if args.with_live_service_chime or args.with_live_room_rules:
            expected = ["ServiceChime", "TetherCourt", "ApertureWard", "AbsentCaller", "PrintmakerSurvey", "UnderShelf"] if args.with_live_room_rules else ["ServiceChime"]
            runner = "scripts/qa/live-room-seeds.js" if args.with_live_room_rules else "scripts/qa/service-chime-seeds.js"
            live, failed = read_live_rules(runner, [f"src/engine/{name}.js" for name in expected],
                                           args.seeds, args.seed_start, singleton=not args.with_live_room_rules)
            report["liveRuleModules"] = live
            if failed:
                report["modelPassed"] = False
                report["releaseBlockers"].append("A live room rule check failed")
        if args.with_live_dream_rules:
            live, failed = read_live_rules("scripts/qa/live-dream-seeds.js",
                                           ["src/preview/etta-walk.js", "src/preview/hand-ward.js"],
                                           args.seeds, args.seed_start)
            report["liveDreamModules"] = live
            if failed:
                report["modelPassed"] = False
                report["releaseBlockers"].append("A live dream-rule check failed")
        if args.with_live_act_five_rules:
            live, failed = read_live_rules(
                "scripts/qa/live-act-five-seeds.js",
                [f"src/engine/{name}.js" for name in ("BlindLanding", "NellPassage", "LintelSurvey")],
                args.seeds, args.seed_start,
            )
            report["liveActFiveModules"] = live
            if failed:
                report["modelPassed"] = False
                report["releaseBlockers"].append("A live Act V rule check failed")
        if args.with_live_optional_rules:
            live, failed = read_live_rules(
                "scripts/qa/live-optional-seeds.js",
                [f"src/engine/{name}.js" for name in
                 ("HeldStool", "SoftLanding", "FootstepWitness", "ColdStroke", "MovingPoint")],
                args.seeds, args.seed_start,
            )
            report["liveOptionalRuleModules"] = live
            if failed:
                report["modelPassed"] = False
                report["releaseBlockers"].append("A live optional chapter rule check failed")
    except (ModelError, OSError, ValueError, TypeError, RecursionError, subprocess.TimeoutExpired) as exc:
        print(json.dumps({"modelPassed": False, "releaseReady": False, "error": str(exc)}, indent=2))
        return 2
    print(json.dumps(report, indent=2))
    return 0 if args.allow_incomplete and report["modelPassed"] else 1


if __name__ == "__main__":
    sys.exit(main())
