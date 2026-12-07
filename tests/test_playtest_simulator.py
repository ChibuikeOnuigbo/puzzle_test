"""Tool regression only. These small graphs are not campaign playtest results."""
from copy import deepcopy
from dataclasses import replace
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from playtest_simulator import Act, DEFAULT_DATA, ModelError, audit, main, read_live_rules


def fixture():
    return {"acts": [{"id": 1, "start": "porch", "exit": "hall", "rooms": [
        {"id": place} for place in ("porch", "parlor", "hall", "recess", "crypt")
    ], "edges": [
        {"id": "arch", "from": "porch", "to": "parlor", "seconds": 6},
        {"id": "locked", "from": "parlor", "to": "hall", "requires": ["latch"]},
        {"id": "alcove", "from": "porch", "to": "recess"},
    ], "items": [{"id": "key", "room": "recess", "critical": True, "requires": ["latch"]}],
        "puzzles": [{"id": "latch", "steps": [
            {"id": "sigil", "room": "porch", "kind": "observe", "clue": "Check the heraldic moon.", "seconds": 15},
            {"id": "order", "room": "parlor", "kind": "compare", "clue": "Match moon to the third plate.", "requires": ["sigil"], "seconds": 15},
            {"id": "pin", "room": "parlor", "kind": "apply", "clue": "Set the pin under that plate.", "requires": ["order"], "seconds": 10},
        ]}],
        "shifts": [{"id": "erase-objective", "removeEdges": ["locked"]},
                   {"id": "erase-key", "deleteRooms": ["recess"]},
                   {"id": "connect-side-room", "addEdges": [{"id": "quiet", "from": "porch", "to": "crypt"}]}],
    }]}


class ModelTests(unittest.TestCase):
    def test_headless_scoped_runs_are_never_release_ready(self):
        result = audit(fixture(), seeds=100, allow_incomplete=True)
        self.assertTrue(result["modelPassed"])
        self.assertFalse(result["releaseReady"])
        self.assertEqual(result["productionRuntimeTrials"], 0)
        self.assertEqual(result["missingActs"], [2, 3, 4, 5, 6])
        self.assertEqual(result["acts"][0]["graphAudit"]["deadStates"], 0)
        self.assertEqual(result["acts"][0]["trialModes"][0]["passed"], 100)
        self.assertIn("model median", " ".join(result["releaseBlockers"]))

    def test_structural_acts_never_report_placeholder_times(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        result = audit(raw, seeds=1, allow_incomplete=True)
        self.assertTrue(result["modelPassed"])
        self.assertFalse(result["releaseReady"])
        self.assertEqual(result["missingActs"], [])
        last = result["acts"][-1]
        self.assertEqual(last["act"], 6)
        self.assertEqual(last["trialModes"], [])
        self.assertEqual(last["graphAudit"]["deadStates"], 0)
        self.assertTrue(any("Act 6 is a structural slice" in blocker for blocker in result["releaseBlockers"]))
        for act_id, jam in ((2,"clouded-lens"),(3,"unbalanced-cradle"),(4,"punch-pins"),(4,"transfer-weight"),(4,"watched-crossing"),(5,"hem-hook"),(5,"lintel-frame")):
            act = next(report for report in result["acts"] if report["act"] == act_id)
            self.assertEqual(act["timingMode"], "structural-only")
            self.assertEqual(act["trialModes"], [])
            graph = act["graphAudit"]
            self.assertEqual(graph["deadStates"], 0)
            self.assertGreater(graph["jammedStates"][jam], 0)

    def test_act_five_keeps_branches_independent_and_recovers_both_jams(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(next(row for row in raw["acts"] if row["id"] == 5))
        route = model.shortest(model.initial)
        def move(state, kind, name):
            return next(a.state for a in model.admissible_actions(state) if (a.kind, a.name) == (kind, name))
        filed = next(a.state for a in route if a.name == "mended-tab/keep")
        landing = move(filed, "travel", "blindlanding")
        open_edges = {a.name for a in model.admissible_actions(landing) if a.kind == "travel"}
        self.assertTrue({"quietward", "blindrecessleft", "nellstair", "lintelthreshold"} <= open_edges)
        self.assertNotIn("blindrecessright", open_edges)
        for step, target, shelter, jam, commit in (
            ("returned-hem/mount", "nellstair", "nellcover", "hem-hook", "returned-hem/fold"),
            ("far-face/lure", "lintelbay", "lintelrecess", "lintel-frame", "far-face/seat"),
        ):
            start = next(a.state for a in route if a.name == step)
            trigger = move(start, "travel", target)
            held = trigger
            for i in range(3):
                held = move(held, "wrong-commit", jam)
                self.assertEqual(dict(held.faults)[jam], i + 1)
            self.assertFalse(any(a.name == commit for a in model.admissible_actions(held)))
            notes = held.done
            retreated = move(held, "travel", shelter)
            self.assertEqual(dict(retreated.faults)[jam], 3)
            free = move(retreated, "recover", jam)
            self.assertEqual(free.done, notes)
            self.assertIsNotNone(model.shortest(free))

    def test_act_five_detects_removing_the_real_sill_after_fold(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        act = next(row for row in raw["acts"] if row["id"] == 5)
        bad = deepcopy(act)
        for edge in bad["edges"]:
            if edge["id"] == "ward-original":
                edge["disabledSteps"] = ["returned-hem/fold"]
        report = Act(bad).audit_reachable_states()
        self.assertGreater(report["deadStates"], 0)

    def test_public_receipt_allows_gate_notes_before_camera_and_keeps_return_open(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(next(row for row in raw["acts"] if row["id"] == 6))
        def move(state, kind, name):
            return next(a.state for a in model.admissible_actions(state) if (a.kind, a.name) == (kind, name))
        state = model.initial
        # The new report evidence is required, not a lock on the ordinary
        # returns. Verify that going outside and coming back still works.
        for room in ("hallway", "porch", "hallway", "basement", "quietthroat"):
            state = move(state, "travel", room)
        for step in ("plan", "axle"):
            state = move(state, "step", "quiet-circuit-brake/" + step)
        state = move(state, "travel", "quietbend")
        self.assertNotIn("quietpress", {a.name for a in model.admissible_actions(state)})
        for step in ("weight", "lever"):
            state = move(state, "step", "quiet-circuit-brake/" + step)
        for step in ("rattle", "detour"):
            state = move(state, "step", "quiet-circuit-testimony/" + step)
        state = move(state, "travel", "quietpress")
        state = move(state, "step", "quiet-circuit-testimony/tag")
        state = move(state, "travel", "quietbend")
        state = move(state, "step", "quiet-circuit-testimony/seat")
        for room in ("quietthroat", "basement", "hallway", "porch"):
            state = move(state, "travel", room)
        for step in ("west", "east", "stops"):
            state = move(state, "step", "second-delivery/" + step)
        names = {a.name for a in model.admissible_actions(state)}
        self.assertNotIn("second-delivery/correct", names)
        self.assertNotIn("street-carrier/receipt", names)
        for room in ("hallway", "basement"):
            state = move(state, "travel", room)
        for step in ("first", "middle"):
            state = move(state, "step", "second-delivery/" + step)
        self.assertNotIn("second-delivery/flag", {a.name for a in model.admissible_actions(state)})
        for step in ("last", "compare", "flag"):
            state = move(state, "step", "second-delivery/" + step)
        answer = model.shortest(state)
        self.assertIsNotNone(answer)
        self.assertEqual(answer[-1].name, "street-carrier/receipt")
        self.assertTrue(model.win(answer[-1].state))

    def test_the_clouded_lens_survives_a_return_trip_without_losing_evidence(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(next(row for row in raw["acts"] if row["id"] == 2))
        route = model.shortest(model.initial)
        def move(state, kind, name):
            return next(a.state for a in model.admissible_actions(state) if a.kind == kind and a.name == name)
        for trigger in ("shadow", "read"):
            start = next(a.state for a in route if a.name == "painted-witness/" + trigger)
            caught = start
            for n in range(3):
                caught = move(caught, "wrong-commit", "clouded-lens")
                self.assertEqual(dict(caught.faults)["clouded-lens"], n + 1)
            notes = caught.done
            self.assertFalse(any(a.kind == "step" and a.name.startswith("painted-witness/")
                                 for a in model.admissible_actions(caught)))
            gallery = move(caught, "travel", "gallery")
            returned = move(gallery, "travel", "frontbedroom")
            self.assertEqual(returned.faults, caught.faults)
            cleared = move(returned, "recover", "clouded-lens")
            self.assertEqual(cleared.done, notes)
            self.assertFalse(cleared.faults)
            self.assertIsNotNone(model.shortest(cleared))

    def test_act_three_refuge_jam_recovers_in_the_other_room_and_keeps_dispatch_reachable(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        fragment = next(row for row in raw["acts"] if row["id"] == 3)
        model = Act(fragment)
        baseline = model.shortest(model.initial)
        self.assertIsNotNone(baseline)
        loaded = next(a.state for a in baseline if a.name == "empty-hammocks/seat")
        blocked = next(a.state for a in model.admissible_actions(loaded)
                       if a.kind == "wrong-commit" and a.name == "unbalanced-cradle")
        self.assertEqual(blocked.room, "refugewalk")
        self.assertFalse(any(a.kind == "recover" or a.name == "empty-hammocks/test"
                             for a in model.admissible_actions(blocked)))
        safe = next(a.state for a in model.admissible_actions(blocked)
                    if a.kind == "travel" and a.name == "refugeloft")
        clean = next(a.state for a in model.admissible_actions(safe)
                     if a.kind == "recover" and a.name == "unbalanced-cradle")
        self.assertEqual(clean.done, blocked.done)
        self.assertEqual(clean.ground, blocked.ground)
        self.assertEqual(clean.faults, ())
        self.assertIsNotNone(model.shortest(clean))
        broken = deepcopy(fragment)
        broken["jams"][0]["recoverRoom"] = "nowhere"
        with self.assertRaisesRegex(ModelError, "room and usable strike limit"):
            Act(broken)

    def test_act_four_watcher_hold_requires_cover_before_leaving(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        fragment = next(row for row in raw["acts"] if row["id"] == 4)
        model = Act(fragment)
        route = model.shortest(model.initial)
        for trigger in ("felt", "turn"):
            state = next(a.state for a in route if a.name == "watch-gallery/" + trigger)
            for _ in range(3):
                state = next(a.state for a in model.admissible_actions(state)
                             if a.kind == "wrong-commit" and a.name == "watched-crossing")
            self.assertFalse(any(a.kind == "travel" for a in model.admissible_actions(state)))
            covered = next(a.state for a in model.admissible_actions(state)
                           if a.kind == "recover" and a.name == "watched-crossing")
            self.assertEqual(covered.room, "officegallery")
            self.assertEqual(covered.done, state.done)
            self.assertFalse(covered.faults)
            self.assertIsNotNone(model.shortest(covered))
        broken = deepcopy(fragment)
        next(jam for jam in broken["jams"] if jam["id"] == "watched-crossing")["recoverRoom"] = "handoff"
        with self.assertRaisesRegex(ModelError, "held room needs recovery"):
            Act(broken)

    def test_act_five_rules_check_a_shifted_seed_interval_and_both_returns(self):
        expected = [f"src/engine/{name}.js" for name in ("BlindLanding", "NellPassage", "LintelSurvey")]
        rows, failed = read_live_rules("scripts/qa/live-act-five-seeds.js", expected, 16, 2032)
        self.assertFalse(failed)
        self.assertEqual([r["passed"] for r in rows], [16, 16, 16])
        self.assertEqual(rows[1]["tallies"], {"timedReturns": 8, "leverReturns": 8})

    def test_a_local_jam_cannot_block_other_rooms_or_have_no_trigger(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = deepcopy(next(row for row in raw["acts"] if row["id"] == 2))
        model["jams"][0]["blocks"].append("reference-replay/file")
        with self.assertRaisesRegex(ModelError, "blocked local steps"):
            Act(model)
        model["jams"][0]["blocks"].pop()
        model["jams"][0]["windows"] = []
        with self.assertRaisesRegex(ModelError, "no valid failure window"):
            Act(model)

    def test_restoring_the_witness_changes_the_west_door_but_preserves_the_exit(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(next(row for row in raw["acts"] if row["id"] == 2))
        stamp = next(a.state for a in model.shortest(model.initial) if a.name == "painted-witness/stamp")
        exits = [a for a in model.admissible_actions(stamp) if a.kind == "travel"]
        self.assertEqual([a.name for a in exits], ["landing"])
        gallery = replace(exits[0].state, room="gallery")
        routes = {a.name for a in model.admissible_actions(gallery) if a.kind == "travel"}
        self.assertIn("westbedroom", routes)
        self.assertNotIn("frontbedroom", routes)

    def test_earned_item_and_protected_critical_drop(self):
        model = Act(fixture()["acts"][0])
        state = next(a.state for a in model.admissible_actions(model.initial) if a.name == "recess")
        self.assertFalse(any(a.kind == "pick" for a in model.admissible_actions(state)))
        route = model.shortest(model.initial)
        after = route[-2].state
        after = next(a.state for a in model.admissible_actions(after) if a.name == "porch")
        after = next(a.state for a in model.admissible_actions(after) if a.name == "recess")
        key = next(a.state for a in model.admissible_actions(after) if a.kind == "pick")
        dropped = next(a.state for a in model.admissible_actions(key, drops=True) if a.kind == "drop")
        back = next(a.state for a in model.admissible_actions(dropped) if a.name == "porch")
        self.assertIsNone(model.try_shift(back, model.shifts["erase-key"]))
        self.assertIsNotNone(model.shortest(back))

    def test_keyed_edge_requires_item_then_stays_unlocked(self):
        data = fixture()
        data["acts"][0]["edges"][1]["item"] = "key"
        model = Act(data["acts"][0])
        path = model.shortest(model.initial)
        self.assertTrue(any(a.kind == "pick" and a.name == "key" for a in path))
        unlocked = path[-1].state
        self.assertIn("locked", unlocked.opened)
        dropped = next(a.state for a in model.admissible_actions(unlocked, drops=True) if a.kind == "drop")
        self.assertTrue(any(a.name == "parlor" for a in model.admissible_actions(dropped)))

    def test_key_consumption_does_not_duplicate_or_relock(self):
        data = fixture()
        data["acts"][0]["edges"][1].update(item="key", consumeItem=True)
        model = Act(data["acts"][0])
        unlocked = model.shortest(model.initial)[-1].state
        self.assertIn("key", unlocked.consumed)
        options = model.admissible_actions(unlocked, drops=True)
        self.assertTrue(any(a.name == "parlor" for a in options))
        self.assertFalse(any(a.kind == "drop" and a.name == "key" for a in options))

    def test_fresh_route_models_current_key_sources_and_first_use(self):
        raw=json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model=Act(raw["acts"][0])
        self.assertTrue({"porch-lamp-key","kitchen-lockbox","red-notebook"} <= model.required)
        self.assertTrue({"washhouse-receipt","inventory-field-file"}.isdisjoint(model.required))
        route=model.shortest(model.initial)
        self.assertIsNotNone(route)
        names=[a.name for a in route]
        for logic in ("porch-lamp-key/release","kitchen-lockbox/open","red-notebook/clasp"):
            self.assertIn(logic,names)
        self.assertFalse(any(n.startswith(("washhouse-receipt/","inventory-field-file/")) for n in names))
        opened=next(action.state for action in route if action.name=="kitchen-lockbox/open")
        self.assertIn("study-key", dict(opened.ground))
        def perform(state, kind, place):
            return next(a.state for a in model.admissible_actions(state) if a.kind==kind and a.name==place)
        pantry=perform(opened,"travel","stockpantry")
        before=perform(pantry,"step","washhouse-receipt/pantry")
        wash=perform(before,"travel","stockwash")
        aligned=perform(wash,"step","washhouse-receipt/orient")
        filed=perform(aligned,"step","washhouse-receipt/feed")
        self.assertEqual(opened.ground,filed.ground)
        self.assertEqual(opened.opened,filed.opened)
        back=perform(perform(filed,"travel","stockpantry"),"travel","kitchen")
        self.assertIsNotNone(model.shortest(back))
        self.assertIsNotNone(perform(back,"travel","stockpantry"))
        for key,from_,to,door in [("house-key","porch","hallway","front-door"),
                                  ("study-key","landing","study","study-door"),
                                  ("iron-key","hallway","basement","iron-hatch")]:
            at=replace(model.initial,room=from_)
            no_key=model.admissible_actions(at)
            self.assertFalse(any(a.kind=="travel" and a.name==to for a in no_key))
            holding=replace(at,ground=tuple((n,r) for n,r in at.ground if n!=key))
            first=next(a.state for a in model.admissible_actions(holding) if a.kind=="travel" and a.name==to)
            self.assertIn(key,first.consumed)
            self.assertIn(door,first.opened)
            self.assertFalse(first.done)
            self.assertTrue(any(a.kind=="travel" and a.name==from_ for a in model.admissible_actions(first)))

    def test_current_service_receipt_needs_crossing_but_not_the_regular_stair(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(raw["acts"][0])
        route = model.shortest(model.initial)
        prep = next(a.state for a in route if a.name == "service-sight-card/fit")
        ordinary_linen = next(a.state for a in model.admissible_actions(prep)
                              if a.kind == "travel" and a.name == "linenroom")
        self.assertFalse(any(a.name == "service-sight-card/receipt"
                             for a in model.admissible_actions(ordinary_linen)))
        self.assertNotIn("service-chime", ordinary_linen.cleared_traps)
        challenge = next(a.state for a in model.admissible_actions(prep)
                         if a.name == "service-threshold")
        genuine_linen = next(a.state for a in model.admissible_actions(challenge) if a.name == "linenroom")
        self.assertIn("service-chime", genuine_linen.cleared_traps)
        self.assertTrue(any(a.name == "service-sight-card/receipt"
                            for a in model.admissible_actions(genuine_linen)))
        for mode in ("cautious", "speedrunner"):
            at_zero = model.simulate(0, mode)
            self.assertTrue(at_zero.won)
            self.assertEqual(at_zero.counts["zeroPardonTrapEscapes"], 1)

    def test_bad_cross_puzzle_or_trap_prerequisites_are_rejected(self):
        data = fixture()["acts"][0]
        data["puzzles"][0]["requiresPuzzles"] = ["latch"]
        with self.assertRaisesRegex(ModelError, "cyclic puzzle prerequisites"):
            Act(data)
        del data["puzzles"][0]["requiresPuzzles"]
        data["puzzles"][0]["steps"][0]["requiresTrapClears"] = ["phantom"]
        with self.assertRaisesRegex(ModelError, "unknown IDs phantom"):
            Act(data)

    def test_receiver_needs_original_and_power_not_extra_keys(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(raw["acts"][0])
        path = model.shortest(model.initial)
        after = next(a.state for a in path if a.name == "gate-negative/file")
        self.assertEqual(after.room, "basement")
        for record in ("dispatch-cage", "dead-feed"):
            with self.subTest(record=record):
                missing = replace(after, done=after.done - model.by_puzzle[record])
                self.assertFalse(model.win(missing))
                pre_gate = replace(missing, done=missing.done - model.by_puzzle["gate-negative"])
                self.assertFalse(any(a.name == "gate-negative/carrier"
                                     for a in model.admissible_actions(pre_gate)))
        first_basement = next(a.state for a in path if a.kind == "travel" and a.name == "basement")
        self.assertIn("iron-hatch", first_basement.opened)
        self.assertFalse(model.solved(first_basement, "dead-feed"))
        self.assertFalse(model.solved(first_basement, "gate-negative"))

    def test_sluice_wrong_crossing_preserves_assembly_and_requires_real_street_return(self):
        raw = json.loads(DEFAULT_DATA.read_text(encoding="utf-8"))
        model = Act(raw["acts"][0])
        path = model.shortest(model.initial)
        fitted = next(a.state for a in path if a.name == "street-drain/fit")
        def move(s, place):
            return next(a.state for a in model.admissible_actions(s) if a.kind == "travel" and a.name == place)
        original_bend = move(fitted,"sluice-bend")
        self.assertFalse(any(a.name=="sluice-grille" for a in model.admissible_actions(original_bend)))
        recovered = move(move(original_bend,"sluice-recess"),"sluice-bend")
        self.assertIn("street-drain/fit",recovered.done)
        self.assertIsNotNone(model.shortest(recovered))
        grille = next(a.state for a in path if a.name=="sluice-grille" and "street-drain/lure" in a.state.done)
        failed_climb = move(move(grille,"sluice-recess"),"sluice-bend")
        self.assertNotIn("street-drain/lure",failed_climb.done)
        finished = next(a.state for a in path if a.name=="street-drain/finish")
        self.assertFalse(any(a.name=="basement" for a in model.admissible_actions(finished)))
        street = move(finished,"porch")
        self.assertIn("sluice-ladder",street.traversed)
        self.assertTrue(model.win(move(move(street,"sluice-grille"),"basement")))

    def test_shift_guard_and_sampled_paths(self):
        model = Act(fixture()["acts"][0])
        self.assertIsNone(model.try_shift(model.initial, model.shifts["erase-objective"]))
        self.assertIsNotNone(model.try_shift(model.initial, model.shifts["connect-side-room"]))
        result = audit(fixture(), seeds=100, allow_incomplete=True)["acts"][0]
        self.assertGreater(result["counts"]["shiftVetoed"], 0)
        self.assertGreater(result["counts"]["shiftAccepted"], 0)

    def test_detects_non_shortest_one_way_softlock(self):
        data = fixture()
        data["acts"][0]["edges"].append({"id": "bad-arch", "from": "porch", "to": "crypt", "oneWay": True})
        # Remove the optional reversible escape from the test setup.
        data["acts"][0]["shifts"].pop()
        result = audit(data, seeds=10, allow_incomplete=True)
        self.assertFalse(result["modelPassed"])
        self.assertGreater(result["acts"][0]["graphAudit"]["deadStates"], 0)
        self.assertEqual(result["acts"][0]["graphAudit"]["counterexample"], ["travel crypt"])

    def test_rejects_disconnected_steps_and_missing_clues(self):
        data = fixture()
        rows = data["acts"][0]["puzzles"][0]["steps"]
        rows[2]["requires"] = []
        with self.assertRaisesRegex(ModelError, "connected chain"):
            audit(data, 1, True)
        rows[2]["requires"] = ["order"]
        rows[1]["clue"] = ""
        with self.assertRaisesRegex(ModelError, "missing diegetic"):
            audit(data, 1, True)

    def test_three_steps_must_do_distinct_linked_work(self):
        data = fixture()
        data["acts"][0]["puzzles"][0]["steps"][1]["kind"] = "observe"
        with self.assertRaisesRegex(ModelError, "deduction"):
            audit(data, 1, True)

    def test_zero_pardon_tells_and_escape_budget(self):
        data = fixture()
        data["acts"][0]["traps"] = [{"id": "knock", "room": "parlor", "safeExit": "hall",
                                    "timerSeconds": 90, "zeroPardonSeconds": 20,
                                    "solveSeconds": 4, "unlatchSeconds": 2, "escapeSeconds": 4, "hideSeconds": 3,
                                    "voidTells": [{"channel": "shadow", "description": "The jamb casts no shadow.", "deterministic": True},
                                                  {"channel": "draft", "description": "The latch has no draft.", "deterministic": True}]}]
        result = audit(data, seeds=12, allow_incomplete=True)
        self.assertGreater(result["acts"][0]["counts"]["zeroPardonTrapEscapes"], 0)
        changed = deepcopy(data)
        changed["acts"][0]["traps"][0]["voidTells"][1]["channel"] = "reflection"
        with self.assertRaisesRegex(ModelError, "two independently"):
            audit(changed, 1, True)
        data["acts"][0]["traps"][0]["zeroPardonSeconds"] = 14
        with self.assertRaisesRegex(ModelError, "0% Pardon"):
            audit(data, 1, True)

    def test_live_room_cli_keeps_exact_counts_and_scope(self):
        from contextlib import redirect_stdout
        from io import StringIO
        out = StringIO()
        with redirect_stdout(out):
            status = main(["--seeds", "7", "--seed-start", "391", "--allow-incomplete", "--with-live-room-rules"])
        self.assertEqual(status, 0)
        report = json.loads(out.getvalue())
        self.assertFalse(report["releaseReady"])
        self.assertEqual(report["productionRuntimeTrials"], 0)
        self.assertEqual(len(report["liveRuleModules"]), 6)
        printmaker, shelf = report["liveRuleModules"][-2:]
        self.assertEqual(printmaker["droppedOriginalVetoes"], 7)
        self.assertEqual(shelf["implementation"], "src/engine/UnderShelf.js")
        self.assertGreaterEqual(shelf["flinches"], 7)
        self.assertGreaterEqual(shelf["ordinaryReturns"], 7)
        self.assertGreater(shelf["statesChecked"], 7)
        for scope in report["liveRuleModules"]:
            self.assertEqual((scope["seeds"], scope["seedStart"], scope["passed"], scope["failed"]), (7, 391, 7, 0))
            self.assertEqual((scope["browserTrials"], scope["humanTrials"]), (0, 0))

    def test_dream_cli_keeps_two_scoped_modules_and_never_claims_runtime_trials(self):
        from contextlib import redirect_stdout
        from io import StringIO
        out = StringIO()
        with redirect_stdout(out):
            status = main(["--seeds","13","--seed-start","73","--allow-incomplete","--with-live-dream-rules"])
        self.assertEqual(status,0)
        report = json.loads(out.getvalue())
        self.assertEqual(report["productionRuntimeTrials"],0)
        self.assertFalse(report["releaseReady"])
        modules = report["liveDreamModules"]
        self.assertEqual([m["implementation"] for m in modules],
                         ["src/preview/etta-walk.js","src/preview/hand-ward.js"])
        for m in modules:
            self.assertEqual((m["seeds"],m["seedStart"],m["passed"],m["failed"]),(13,73,13,0))
            self.assertEqual((m["browserTrials"],m["humanTrials"]),(0,0))

    def test_optional_rule_seed_reports_are_scoped(self):
        from contextlib import redirect_stdout
        from io import StringIO
        out = StringIO()
        with redirect_stdout(out):
            status = main(["--seeds", "23", "--seed-start", "267", "--allow-incomplete",
                           "--with-live-optional-rules"])
        self.assertEqual(status, 0)
        r = json.loads(out.getvalue())
        self.assertFalse(r["releaseReady"])
        self.assertEqual(r["productionRuntimeTrials"], 0)
        rows = r["liveOptionalRuleModules"]
        self.assertEqual([x["implementation"].split("/")[-1] for x in rows],
                         ["HeldStool.js", "SoftLanding.js", "FootstepWitness.js", "ColdStroke.js", "MovingPoint.js"])
        for m in rows:
            self.assertEqual((m["seeds"], m["seedStart"], m["passed"], m["failed"]), (23, 267, 23, 0))
            self.assertGreater(m["stateVisits"], 23)
            self.assertGreaterEqual(m["minimumActions"], 3)
            self.assertTrue(m["failureKinds"])
            self.assertEqual((m["browserTrials"], m["humanTrials"]), (0, 0))

    def test_cli_status(self):
        from contextlib import redirect_stdout
        from io import StringIO
        with TemporaryDirectory() as td:
            path = Path(td) / "campaign.json"
            path.write_text(json.dumps(fixture()), encoding="utf-8")
            with redirect_stdout(StringIO()):
                self.assertEqual(main(["--data", str(path), "--seeds", "2"]), 1)
                self.assertEqual(main(["--data", str(path), "--seeds", "2", "--allow-incomplete"]), 0)


if __name__ == "__main__":
    unittest.main()
