/* Player-written field notes are separate from the red story notebook. */
"use strict";
const FieldNotebook = (() => {
  const key = "playerFieldNotes";
  const limit = 8000;
  const excerptsKey = "playerBookPassages";
  const maxExcerpts = 32;
  const redSentence = "If the house forgets, make it look again.";
  const excerpts = () => {
    const list = State.flag(excerptsKey);
    return Array.isArray(list) ? list.filter(item => item && typeof item.id === "string" &&
      typeof item.title === "string" && typeof item.text === "string").slice(0,maxExcerpts) : [];
  };
  function opening() {
    if (Number(State.flag("fieldNotebookReminders")) > 0) return "";
    State.setFlag("fieldNotebookReminders",1);
    return "I’ve got my notebook and pen.";
  }
  function paintPassageButton(button,kept) {
    button.textContent = kept ? "Passage saved" : "Add passage to notebook";
    button.setAttribute("aria-disabled",String(kept));
  }
  function syncPassageButtons() {
    const ids = new Set(excerpts().map(item=>item.id));
    for(const button of document.querySelectorAll("button[data-note-passage]"))
      paintPassageButton(button,ids.has(button.dataset.notePassage));
  }
  function excerptButton(id,title,lines) {
    const control = document.createElement("div");
    const button = document.createElement("button");
    const status = document.createElement("span");
    control.className = "passage-control";
    button.type = "button";
    button.className = "btn small";
    button.dataset.notePassage = id;
    status.setAttribute("role","status");
    const present = () => excerpts().some(item => item.id === id);
    const run = State.get();
    button.addEventListener("click",() => {
      if (State.get() !== run || present()) return;
      const saved = excerpts();
      if (saved.length >= maxExcerpts) {
        status.textContent = "Remove a saved passage to make room.";
        return;
      }
      State.setFlag(excerptsKey,[...saved,{id,title,text:lines.join("\n\n")}]);
      status.textContent = "Saved separately from your writing.";
      syncPassageButtons();
    });
    paintPassageButton(button,present());control.append(button,status);
    return control;
  }
  function paintExcerpts(section) {
    const wrapper = section.querySelector("[data-field-passages]");
    const list = wrapper.querySelector("ul");
    const summary = wrapper.querySelector("summary");
    const saved = excerpts();
    wrapper.hidden = !saved.length;
    summary.textContent = "Saved passages (" + saved.length + ")";
    list.replaceChildren(...saved.map(item => {
      const li=document.createElement("li"), book=document.createElement("h3");
      const text=document.createElement("blockquote"),remove=document.createElement("button");
      book.textContent=item.title;text.textContent=item.text;
      remove.type="button";remove.className="btn small";remove.textContent="Remove";
      remove.setAttribute("aria-label","Remove passage from "+item.title);
      remove.addEventListener("click",() => {
        State.setFlag(excerptsKey,excerpts().filter(other=>other.id!==item.id));
        paintExcerpts(section);
        syncPassageButtons();
        (wrapper.hidden?section.querySelector("textarea"):summary).focus({preventScroll:true});
      });
      li.append(book,text,remove);return li;
    }));
  }
  function bind(section) {
    const input = section.querySelector("textarea");
    const status = section.querySelector("[data-field-notes-status]");
    const run = State.get();
    const original = State.flag(key);
    let last = typeof original === "string" ? original.slice(0, limit) : "";
    input.value = last;
    paintExcerpts(section);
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
  return {opening, excerptButton, redSentence, bind, limit};
})();
