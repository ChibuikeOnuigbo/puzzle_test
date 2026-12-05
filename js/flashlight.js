/* The flashlight's cell loses charge while its switch is on during active play. */
const Flashlight = (() => {
  const capacity = 20 * 60 * 1000;
  const installed = 8 * 60 * 1000;
  const lowCharge = 2 * 60 * 1000;
  const flickerPeriod = 5800;
  let warnedCell = null;

  function savedCell() {
    const data = State.flag("flashlightCell");
    if (data && Number.isFinite(data.remaining) && data.remaining >= 0 && data.remaining <= capacity &&
        Number.isFinite(data.at) && data.at >= 0 && data.at <= State.get().playMs) return data;
  }

  const cell = () => savedCell() || { remaining: installed, at: State.get().playMs };

  function reading() {
    const { remaining: saved, at } = cell();
    const powered = State.hasItem("torch") && State.flag("torchOn") === true;
    const remaining = Math.max(0, saved - (powered ? State.get().playMs - at : 0));
    const on = powered && remaining > 0;
    return { remaining, fraction: remaining / capacity, on,
      status: !remaining ? "empty" : !on ? "off" : remaining <= lowCharge ? "low" : "steady" };
  }

  function label(info = reading()) {
    if (info.status === "empty") return "Battery empty";
    const percent = Math.ceil(info.fraction * 100);
    return `${info.on ? info.status === "low" ? "Low" : "On" : "Off"} · ${percent}%`;
  }

  function strength(info = reading()) {
    if (!info.on) return 0;
    const base = .42 + .58 * Math.min(1, info.remaining / lowCharge);
    if (info.status !== "low" || Settings.get("reducedMotion") ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return base;
    // A low incandescent beam sags briefly between longer intervals of steady light.
    const interval = Math.floor(info.remaining / flickerPeriod);
    const start = 850 + (interval * 617) % 3080;
    const span = 390 + (interval * 41) % 160;
    const progress = (info.remaining % flickerPeriod - start) / span;
    const dip = progress > 0 && progress < 1 ? Math.sin(progress * Math.PI) : 0;
    return base * (1 - dip * .48);
  }

  function keep(remaining, on) {
    State.get().flags.flashlightCell = { remaining, at: State.get().playMs };
    State.setFlag("torchOn", on);
    warnedCell = null;
  }

  function refresh() {
    Rooms.render();
    Game.refreshHUD();
  }

  function toggle() {
    if (!State.hasItem("torch")) return false;
    State.logTime();
    const info = reading();
    if (info.status === "empty") {
      AudioM.click();
      const message = State.hasItem("battery") ? "Flashlight empty · use the spare batteries"
        : State.flag("flashlightSpareTaken") ? "Flashlight battery empty" : "Flashlight empty · spare batteries in the upstairs closet";
      toast(message);
      return false;
    }
    keep(info.remaining, !info.on);
    AudioM.click();
    const low = reading().status === "low";
    if (low) warnedCell = savedCell();
    if (low) toast("Flashlight battery low");
    refresh();
    return true;
  }

  function reload() {
    if (!State.hasItem("battery")) return false;
    if (!State.hasItem("torch")) {
      toast("Take the flashlight before fitting the spare batteries");
      return false;
    }
    State.logTime();
    const info = reading();
    if (info.remaining === capacity) {
      toast("The flashlight already has a fresh set of batteries");
      return false;
    }
    // Both changes reach the same save, including a battery stowed in an old satchel.
    State.get().flags.flashlightCell = { remaining: capacity, at: State.get().playMs };
    State.get().flags.torchOn = info.on;
    warnedCell = null;
    State.removeItem("battery");
    AudioM.woodCatch();
    toast("Fresh batteries fitted");
    refresh();
    return true;
  }

  function stow({ redraw = true } = {}) {
    if (State.flag("torchOn") !== true) return;
    State.logTime();
    keep(reading().remaining, false);
    if (redraw) refresh();
  }

  function paint(info = reading()) {
    const beam = document.querySelector("#scene-holder #torch-hole");
    if (beam) {
      const output = strength(info);
      beam.setAttribute("opacity", output.toFixed(3));
      const parent = beam.closest("[data-player-lamp]");
      parent?.querySelector("#torch-shaft")?.setAttribute("opacity",output.toFixed(3));
      parent?.querySelector("#torch-housing ellipse:last-of-type")?.setAttribute("opacity",Math.max(.32,output).toFixed(3));
      beam.setAttribute("r", Math.round(beam.dataset.radius * (.72 + .28 * output)));
    }
    const text = label(info);
    document.querySelectorAll("[data-flashlight-reading]").forEach(node => {
      if (node.textContent !== text) node.textContent = text;
    });
  }

  setInterval(() => {
    const hud = document.getElementById("hud");
    if (document.hidden || !hud || hud.classList.contains("hidden") ||
        !State.hasItem("torch") || State.flag("torchOn") !== true) return;
    if (!savedCell()) keep(installed, true); // upgrade a save with the old switch left on
    State.logTime();
    const info = reading();
    if (info.status === "empty") {
      keep(0, false);
      AudioM.flicker();
      toast("The flashlight battery is empty");
      refresh();
      return;
    }
    const current = savedCell();
    if (info.status === "low" && warnedCell !== current) {
      warnedCell = current;
      AudioM.flicker();
      toast("Flashlight battery low");
    }
    paint(info);
  }, 125);

  return { reading, label, strength, paint, toggle, reload, stow };
})();
