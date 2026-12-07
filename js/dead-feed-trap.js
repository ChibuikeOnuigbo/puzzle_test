/* One bounded Pardon encounter, local to the fictional recorder. */
const DeadFeedTrap = (() => {
  const enabled = () => State.flag("deadFeedPressureRequired") === true;
  const assembled = () => State.flag("dead-feed-assembled") === true;
  const strikeKey = "dead-feed-strikes";
  const valueKey = "dead-feed-pardon";
  const strikes = () => Number(State.flag(strikeKey)) || 0;
  const latched = () => enabled() && strikes() >= 3;
  const getCut = () => (Number(State.get().counts?.code) || 0) % 2 ? "right" : "left";
  const reliefKey = "dead-feed-black-row";
  // These are positions of colored marks on a fictional strip, not wiring.
  const reliefRow = () => Math.abs(Number(State.get().counts?.code) || 0) % 3 + 1;
  function meter() {
    const stored = State.flag(valueKey);
    const p = new PardonMeter({ value: typeof stored === "number" ? stored : 100 });
    p.strikes.set("breaker", strikes());
    p.wrong = Number(State.flag("dead-feed-wrong-total")) || 0;
    p.visible = p.wrong >= 2;
    return p;
  }
  function recordWrong() {
    if (!enabled() || latched()) return;
    const p = meter();
    const result = p.record("wrongGuess", { id: "breaker" });
    State.setFlag(strikeKey, result.strikes);
    State.setFlag(valueKey, result.value);
    State.setFlag("dead-feed-wrong-total", p.wrong);
    if (result.guessesLocked) State.setFlag(reliefKey, reliefRow());
  }
  function finish() {
    if (!enabled()) return;
    const p = meter();
    if (p.record("firstSolve", { id: "breaker" }).applied) State.setFlag(valueKey, p.value);
  }
  function setup(section, refresh) {
    if (!enabled()) return;
    section.innerHTML = `<div data-feed-tools></div><div data-feed-pressure aria-live="polite"></div>`;
    const tools = section.querySelector("[data-feed-tools]");
    const pressure = section.querySelector("[data-feed-pressure]");
    const render = () => {
      const p = meter();
      pressure.textContent = !p.visible && !strikes() ? (assembled() ? "Three false throws and the echo catches." : "") : latched()
        ? `3 strikes. The echo has seized the lever. Pardon ${p.value}/100.`
        : `${strikes()}/3 strikes${p.visible ? " · Pardon " + p.value + "/100" : ""}.`;
      tools.replaceChildren();
      if (!assembled()) {
        tools.innerHTML = `<svg class="feed-echo" viewBox="0 0 320 90" role="img" aria-label="Open brass clamp beside a smoked slip with a ${getCut()} cut corner.">
          <rect width="320" height="90" fill="#27221b"/>
          <path d="M22 69h118V53H40V30h91V16H24Z" fill="#9a7846" stroke="#c5a370" stroke-width="2"/>
          <circle cx="29" cy="59" r="5" fill="#413528" stroke="#d3ad72"/>
          <path d="${getCut() === "left" ? "M190 53l17-22h85v38H190Z" : "M190 31h85l17 22v16H190Z"}" fill="#716b59" stroke="#a7a08a" stroke-width="2"/>
          <path d="M214 51h51m-56 9h66" stroke="#403a32" stroke-width="3" stroke-dasharray="4 6"/>
        </svg><p>Fit the smoked slip under the clamp. Leave its cut corner exposed.</p>
          <label>Slip cut corner<select name="feed-edge"><option value="">Choose a side</option><option value="left">Left</option><option value="right">Right</option></select></label>
          <button type="button" class="btn small" data-join-feed>Fit the slip under the clamp</button><p role="status"></p>`;
        tools.querySelector("[data-join-feed]").addEventListener("click", () => {
          if (tools.querySelector("select").value !== getCut()) {
            tools.querySelector("[role=status]").textContent = "The clamp covers the cut corner. Check the shape on the slip.";
            return;
          }
          State.setFlag("dead-feed-assembled");
          AudioM.woodCatch();
          render(); refresh();
        });
      } else if (latched()) {
        const row = Number(State.flag(reliefKey)) || reliefRow();
        tools.innerHTML = `<p>The slip can pull the echo out of the reader. Choose the row where the impression goes completely blank.</p>
          <svg viewBox="0 0 320 96" class="feed-echo" role="img" aria-label="Three rows of impressions. Row ${row} has no marks.">
            <rect width="320" height="96" fill="#33291f"/>
            ${[1,2,3].map(n => `<g transform="translate(8,${n*28-22})">
              <rect width="300" height="23" fill="#ac9368"/><text x="8" y="16" fill="#302419" font-size="14">${n}</text>
              ${n === row ? "" : '<path d="M30 12h250" stroke-width="5" stroke="#54392f" stroke-dasharray="11 7"/>'}</g>`).join("")}</svg>
          <label>Blank row<select name="feed-relief"><option value="">Choose a row</option><option>1</option><option>2</option><option>3</option></select></label>
          <button type="button" class="btn small" data-vent-feed>Pull the echo out</button><p role="status"></p>`;
        tools.querySelector("[data-vent-feed]").addEventListener("click", () => {
          if (Number(tools.querySelector("select").value) !== row) {
            tools.querySelector("[role=status]").textContent = "That row still holds an impression. Use the empty row.";
            return;
          }
          const p = meter();
          if (!p.allowEvidenceRetry("breaker")) return;
          State.setFlag(strikeKey, p.strikes.get("breaker"));
          AudioM.woodCatch();
          render(); refresh();
        });
      }
    };
    render();
    return render;
  }
  return { enabled, assembled, latched, getCut, recordWrong, finish, setup };
})();
