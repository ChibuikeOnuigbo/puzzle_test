/* Player-written field notes are separate from the red story notebook. */
"use strict";
const FieldNotebook = (() => {
  const key = "playerFieldNotes";
  const limit = 8000;
  const secondAt = 240000;
  const openingLine = "I’d better write down what I find. I brought a notebook and pen.";
  const followupLine = "I should jot down the dates and where I found them.";
  const reminders = () => Math.min(2, Math.max(0, Number(State.flag("fieldNotebookReminders")) || 0));
  function opening() {
    if (reminders() !== 0) return "";
    State.setFlag("fieldNotebookReminders", 1);
    return openingLine;
  }
  function afterInspect(room, id) {
    const isClue = id.startsWith("history-shelf") ||
      ({porch:["note","plate"], hallway:["photo","mirror"], study:["type","drawer","photos"],
        kitchen:["list","bread","kclock"], diningroom:["shelves","dtable"],
        conservatory:["gramophone"], gallery:["garland"], attic:["photo"]}[room] || []).includes(id);
    if (!isClue || reminders() !== 1 || State.get().room !== room || document.hidden) return;
    State.logTime();
    if (State.get().playMs < secondAt) return;
    // Don't take over the action or replace its dialogue. Wait until the
    // clue modal closes; staying in the room is required.
    const announce = () => {
      if (reminders() !== 1 || State.get().room !== room || document.hidden || Investigation.trapped()) return;
      State.setFlag("fieldNotebookReminders", 2);
      Dialogue.append(followupLine);
    };
    const panel = Popups.top();
    if (!panel) { announce(); return; }
    if (panel.fieldReminder) return;
    panel.fieldReminder = true;
    const previous = panel.opts.onClose;
    panel.opts.onClose = () => { previous?.(); if (!Popups.count()) announce(); };
  }
  function bind(section) {
    const input = section.querySelector("textarea");
    const status = section.querySelector("[data-field-notes-status]");
    const run = State.get();
    const original = State.flag(key);
    let last = typeof original === "string" ? original.slice(0, limit) : "";
    input.value = last;
    let timer = 0;
    function save() {
      clearTimeout(timer);
      if (State.get() !== run) return;
      const value = input.value.slice(0, limit);
      if (value === last) return;
      State.setFlag(key, value);
      last = value;
      status.textContent = "Saved.";
    }
    input.addEventListener("input", () => {
      status.textContent = "";
      clearTimeout(timer);
      timer = setTimeout(save, 200);
    });
    input.addEventListener("blur", save);
    window.addEventListener("pagehide", save);
    return () => { window.removeEventListener("pagehide", save); save(); };
  }
  return {opening, afterInspect, bind, limit};
})();
