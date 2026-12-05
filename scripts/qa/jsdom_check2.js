const fs = require("fs"), path = require("path");
const { JSDOM } = require(path.join(__dirname, "..", "..", "node_modules", "jsdom"));
const root = path.join(__dirname, "..", "..");

let html = fs.readFileSync(path.join(root,"index.html"), "utf8");
const css = fs.readFileSync(path.join(root,"css/style.css"), "utf8");
html = html.replace("</head>", "<style>" + css.replace(/<\/style>/gi, "<\\/style>") + "</style></head>");
const boot = `<script>
window.matchMedia = window.matchMedia || (q => ({ matches:false, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} }));
window.HTMLCanvasElement.prototype.getContext = () => null;
// time-scaled clock: run every delay 20x faster so the flood timeline is testable
(function(){
  var o = window.setTimeout.bind(window), c = window.clearTimeout.bind(window);
  var active = false, current = 0, serial = 0, tasks = new Map();
  window.setTimeout = function(fn, d, ...args){
    if (!active) return o(fn, (d||0)/20, ...args);
    var id = --serial;
    tasks.set(id, {id, at: current+(Number(d)||0), fn, args});
    return id;
  };
  window.clearTimeout = function(id){ if(id<0)tasks.delete(id);else c(id); };
  window.__qaTimeline = {
    begin(){active=true;current=0;tasks.clear();},
    at(t){
      var count=0;
      for (;;) {
        var a=Array.from(tasks.values()).filter(x=>x.at<=t).sort((a,b)=>a.at-b.at||b.id-a.id)[0];
        if (!a) break;
        if (++count>10000) throw Error("Fixture timer did not settle");
        tasks.delete(a.id);current=a.at;a.fn(...a.args);
      }
      current=t;
    },
    end(){active=false;tasks.clear();}
  };
})();
</script>`;
const files = Array.from(html.matchAll(/<script src="((?:js|src\/engine)\/[^"]+)"><\/script>/g), match => match[1]);
for (const f of files) {
  const code = fs.readFileSync(path.join(root,f), "utf8").replace(/<\/script>/gi, "<\\/script>");
  html = html.replace(`<script src="${f}"></script>`, `<script>${code}</script>`);
}
html = html.replace("<body>", "<body>" + boot);
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "http://localhost/" });
const w = dom.window, wait = ms => new Promise(r=>setTimeout(r,ms)), ev = c => w.eval(c);

(async () => {
  await wait(300);
  const fail = []; const check = (n,c) => { console.log((c?"PASS":"FAIL")+"  "+n); if(!c) fail.push(n); };
  const q = sel => ev(`document.querySelector('${sel}') !== null`);

  // --- dialogue: no "press enter" text, next arrow present, Enter skips ---
  check("no 'press Enter' hint", ev(`document.getElementById('dialogue').textContent.includes('press')`) === false);
  check("next arrow present", q("#dialogue-key"));
  ev("Settings.set('reducedMotion', true)");
  ev("Game.newGame()"); await wait(120);
  // --- generated forest on the porch ---
  check("porch: forest bg + far fog + near layer", q("#v_forest-far") && q("#v_forest-fog") && q("#v_forest-near"));
  check("porch: 14 generated trees", ev("document.querySelectorAll('#v_forest-trees > g').length") === 14);
  check("porch: reduced motion yields static trees", ev("document.querySelectorAll('#v_forest-trees animateTransform').length") === 0);
  ev("Settings.set('reducedMotion', false); Rooms.render()");
  check("porch: tree crown groups are pivotable", ev("document.querySelectorAll('#v_forest-trees animateTransform').length") >= 28);
  ev("Settings.set('reducedMotion', true); Rooms.render()");
  check("porch: roof shingles inside clip", ev("document.querySelectorAll('#v_roof [clip-path] line').length >= 20"));
  check("porch: three crisp cast-shadow bands", ev("document.querySelectorAll('#v_eaveshadow path').length === 3 && !document.querySelector('#v_eaveshadow [filter]')"));
  ev("Dialogue.say(['one','two','three'])");
  check("first line shows", ev("document.getElementById('dialogue-text').textContent") === "one");
  ev("window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
  check("Enter skips to line two", ev("document.getElementById('dialogue-text').textContent") === "two");
  ev("window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
  check("Enter skips to line three", ev("document.getElementById('dialogue-text').textContent") === "three");
  ev("window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
  check("Enter closes on last line", ev("document.getElementById('dialogue').classList.contains('hidden')"));

  // Room feedback never builds a stack; checkpoints live in the notebook.
  ev("Dialogue.clear(); RoomFeedback.show('Battery low'); RoomFeedback.show('[Footsteps]', true)");
  check("ambient subtitles do not replace active feedback", ev("document.querySelector('#room-feedback').textContent === 'Battery low'"));
  ev("RoomFeedback.show('Battery empty')");
  check("latest action replaces the previous notice", ev("document.querySelectorAll('#room-feedback').length === 1 && document.querySelector('#room-feedback').textContent === 'Battery empty'"));
  ev("RoomFeedback.clear(); State.setCheckpoint('A saved detail')");
  check("checkpoint saves without a room banner", ev("State.notesList().at(-1).note === 'A saved detail' && !document.querySelector('#room-feedback').textContent"));

  // --- edge doors removed, hotspots + arrows intact ---
  ev("State.setRoom('kitchen'); Rooms.render()"); await wait(60);
  check("kitchen: no edge door visuals", ev("document.querySelectorAll('#v_ddoor,#v_back').length") === 0);
  check("kitchen: nav hotspots remain", q(".hotspot[data-hs=godining]") && q(".hotspot[data-hs=goback]"));
  check("kitchen: both arrows visible", ev("document.getElementById('nav-left').hidden===false && document.getElementById('nav-right').hidden===false"));
  ev("State.setRoom('hallway'); Rooms.render()"); await wait(60);
  check("hallway: kitchen doorway re-added, front door removed", ev("!!document.querySelector('#v_kdoor') && document.querySelectorAll('#v_fdoor').length===0"));
  check("hallway: kitchen doorway shows objects through the opening", ev("document.querySelectorAll('#v_kdoor [clip-path]').length >= 1 && document.querySelectorAll('#v_kdoor rect').length >= 8"));
  check("hallway: gokitchen hotspot targets the doorway", q(".hotspot[data-hs=gokitchen][data-target=v_kdoor]"));
  check("hallway: way-out hotspot still present (nav keeps exit)", q(".hotspot[data-hs=leave]"));
  check("hallway lamp defaults off", ev("State.flag('hallLampOn') !== true"));
  check("hallway: mirror shadow small and strong", ev(`(() => { const s = document.querySelector('#v_mirror ellipse'); return s && parseFloat(s.getAttribute('rx')) <= 40 && parseFloat(s.getAttribute('opacity')) >= 0.4; })()`));
  check("hallway: lit mirror is clearer (lit glass gradient)", ev(`(() => { State.setFlag('hallLampOn', true); Rooms.render(); return document.querySelector('#v_mirror').innerHTML.includes('mirrorglass-lit'); })()`));
  ev("State.setFlag('hallLampOn', false); Rooms.render()");
  ev("State.setRoom('diningroom'); Rooms.render()"); await wait(60);
  check("dining: no edge door visual", ev("document.querySelectorAll('#v_dback').length") === 0);
  check("dining: feast and empty fifth setting", q("#v_feast") && q("#v_dtable") && q("#v_smallchair"));
  check("dining: retired props and hotspots are absent", !q("#v_spoilt, #v_garbage, [data-hs=spoilt], [data-hs=garbage]"));
  check("dining: no oval window glow", ev("document.querySelectorAll('#v_dwin ellipse').length") === 0);
  ev("State.setRoom('study'); Rooms.render()"); await wait(60);
  check("study: no edge door visual, hotspot remains", ev("document.querySelectorAll('#v_sback').length===0 && !!document.querySelector('.hotspot[data-hs=sback]')"));

  // --- kitchen tap flood timeline (advance fixture time deterministically): slow drips, slow-then-fast
  // spread, draining sink with a hold-then-sink delay, silent evaporation ---
  ev("State.setRoom('kitchen'); State.setFlag('tapOn',false); Rooms.render()");
  ev("window.__qaTimeline.begin(); RoomActions.kitchen.tap(); window.__qaTimeline.at(800)");
  check("tap on: full stream", ev("document.querySelector('#v_tap').innerHTML.includes('dasharray')"));
  ev("window.__qaTimeline.at(26100)");
  check("26s: sink overflows", ev("State.flag('tapOverflow')===true"));
  check("overflow: slow falling drops rendered", ev("document.querySelectorAll('#v_tap animate[attributeName=cy]').length>=3"));
  check("overflow: drips ease in as they fall", ev("document.querySelector('#v_tap').innerHTML.includes('keySplines')"));
  ev("window.__qaTimeline.at(52100)");
  check("52s: house turned tap off", ev("State.flag('tapHouseOff')===true && State.flag('tapOn')===false"));
  check("52s: floor water slow first", ev("State.flag('wetFloor')===true && State.flag('tapFloodFast')===false"));
  ev("Rooms.render()");
  check("52s: no tap stream after off", ev("document.querySelector('#v_tap').innerHTML.includes('dasharray')") === false);
  check("52s: slow ripple on floor", ev("document.querySelectorAll('#v_puddle ellipse').length===1"));
  ev("window.__qaTimeline.at(62100)");
  check("62s: spread turns fast", ev("State.flag('tapFloodFast')===true"));
  ev("Rooms.render()");
  check("62s: fast ripples on floor", ev("document.querySelectorAll('#v_puddle ellipse').length>=2"));
  ev("window.__qaTimeline.at(72100)");
  check("72s: spread settles", ev("State.flag('tapFloodFast')===false"));
  ev("window.__qaTimeline.at(84100)");
  check("84s: sink draining, drips still falling", ev("State.flag('tapDrained')===true && State.flag('tapOverflow')===true"));
  ev("Rooms.render()");
  check("84s: final drips rendered while draining", ev("document.querySelectorAll('#v_tap animate[attributeName=cy]').length>=2"));
  check("84s: basin holds then sinks", ev("document.querySelector('#v_tap').innerHTML.includes('0;0.35;1')"));
  ev("window.__qaTimeline.at(90100)");
  check("90s: drips stopped", ev("State.flag('tapOverflow')===false"));
  ev("Rooms.render()");
  check("90s: drips gone, water stays", ev("document.querySelectorAll('#v_tap animate[attributeName=cy]').length===0 && State.flag('wetFloor')===true"));
  ev("window.__qaTimeline.at(150100)");
  check("150s: evaporated, moisture left", ev("State.flag('wetFloor')===false && State.flag('tapMoist')===true"));
  ev("Rooms.render()");
  check("moisture patch rendered", q("#v_moist"));
  ev("window.__qaTimeline.at(165100)");
  check("165s: moisture gone", ev("State.flag('tapMoist')===false"));
  ev("Rooms.render()");
  check("no moisture after", ev("document.querySelectorAll('#v_moist').length===0"));

  // --- stove auto-off ---
  ev("State.setFlag('stoveOn',false); RoomActions.kitchen.stove()");
  check("stove on", ev("State.flag('stoveOn')===true"));
  ev("window.__qaTimeline.at(205200)");
  check("40s: house put stove out", ev("State.flag('stoveOn')===false && State.flag('stoveHouseOff')===true"));
  ev("window.__qaTimeline.end()");

  // Old saves can still carry the retired cleanup flags.
  ev("State.setFlag('diningTidied',true); State.setFlag('diningCatchup',true); Rooms.goto('diningroom', null)"); await wait(40);
  check("dining: old cleanup flags do not hide the table", q("#v_feast") && q("#v_dtable"));
  check("dining: old cleanup flags do not play obsolete dialogue", !ev("document.querySelector('#dialogue-text').textContent.includes('rubbish bags')"));

  // --- conservatory: new room + persistent flies + manual torch ---
  ev("State.setRoom('conservatory'); Rooms.render()"); await wait(60);
  check("conservatory: gramophone secret hotspot", ev("!!document.querySelector('#v_gramophone') && !!document.querySelector('.hotspot[data-hs=gramophone]')"));
  check("conservatory: back arrow works", ev("document.getElementById('nav-left').hidden === false && document.getElementById('nav-left').dataset.hs === 'cback'"));
  check("conservatory: fog applied and thinned", ev("Fog._count()") >= 40 && ev("document.querySelector('#fog-root') !== null"));
  ev("Settings.set('reducedMotion', false)");   // flies rest under reduced motion
  ev("State.setRoom('diningroom'); Rooms.render()"); await wait(80);
  const fliesN = ev("document.querySelectorAll('#fx-flies .fx-fly').length");
  check("dining: a modest fly population", fliesN >= 27 && fliesN <= 49);
  ev("State.setFlag('hallLampOn', !State.flag('hallLampOn')); Rooms.render()"); await wait(40);
  check("dining: flies persist through a re-render", ev("document.querySelectorAll('#fx-flies .fx-fly').length") === fliesN);
  ev("State.addItem('torch'); State.setFlag('torchOn', false); State.setRoom('attic'); Rooms.render()"); await wait(40);
  check("attic: torch never automatic", ev("document.querySelector('#scene-holder #layer-front rect').getAttribute('mask') === null"));
  ev("Game.useSelected()");
  check("attic: E switches the torch on", ev("State.flag('torchOn') === true"));
  ev("State.setFlag('torchOn', false); State.setRoom('hallway'); State.setFlag('hasBag', true); State.addItem('shard'); State.stowItem('shard')");
  check("inventory: six positions, only occupied slots on screen", ev("State.quickList().length === 6 && document.querySelectorAll('#pocket-bar .pocket').length === State.quickList().filter(Boolean).length"));
  check("inventory: no top-left or top-right icon clutter", ev("document.getElementById('hud-right') === null && document.getElementById('inventory') === null"));

  // --- no oval light glows remain anywhere ---
  const ROOMS_ALL = ev("Object.keys(ROOM_CONFIG)");
  ev(`(${JSON.stringify(ROOMS_ALL)}).forEach(r => { State.setRoom(r); Rooms.render(); })`);
  const ovals = ev(`(${JSON.stringify(ROOMS_ALL)}).reduce((n,r)=>{ State.setRoom(r); Rooms.render(); return n + document.querySelectorAll('#scene-holder ellipse[fill="url(#lampglow)"], #scene-holder ellipse[fill="url(#coldglow)"]').length; }, 0)`);
  check("no oval glow ellipses in any room", ovals === 0);

  console.log(fail.length ? "FAILURES: " + fail.join(" | ") : "ALL CHECKS PASSED");
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error("ERR", e && e.stack || e); process.exit(1); });
