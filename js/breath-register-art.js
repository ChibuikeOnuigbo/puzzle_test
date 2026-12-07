/* Prototype: a pressure wave stays on the ceramic chart after the dust settles. */
"use strict";
const BreathSignal=(()=>{
  const glyph=Object.freeze({
    hook:"M0 22q22-42 41-15 1 21-19 18-14-1-8-16",
    notch:"M0 23h12V4h20v19h13",
    ring:"M0 20h9a14 14 0 1 1 20 0H44",
    split:"M0 22h16l23-21M16 22l23 20",
  });
  const trace=Object.freeze({
    still:"M14 33H183",
    beats:"M14 33H37l9-20 12 38 15-19h111",
    together:"M14 33H37l11-18 9 35 17-18H184",
    after:"M14 33H79l10-20 16 38 11-19h68",
    none:"M14 33H183",
  });
  function frame(signal) {
    if(!signal||!Object.hasOwn(glyph,signal.rebound)||!["still","beats"].includes(signal.feeder)||
        !["together","after","none"].includes(signal.tether))return "";
    const {rebound,feeder,tether}=signal;
    const read="Feeder "+(feeder==="still"?"stays still":"beats")+
      "; the near tether "+(tether==="after"?"moves after the pulse":tether==="together"?"moves with the pulse":"stays still")+
      "; rebound leaves a "+rebound+".";
    return '<svg viewBox="0 0 240 152" role="img" aria-label="'+read+'"><title>'+read+'</title>'+
      '<defs><linearGradient id="breath-ceramic" x2="0" y2="1"><stop stop-color="#6e695e"/><stop offset=".5" stop-color="#666050"/><stop offset="1" stop-color="#494034"/></linearGradient></defs>'+
      '<path d="M13 7h214l5 8v124l-5 7H13l-5-7V15Z" fill="url(#breath-ceramic)" stroke="#332724" stroke-width="4"/>'+
      '<path d="M24 23h192v50H24Z M24 77h192v51H24Z" fill="#342d2e" stroke="#8e7760" stroke-width="2"/>'+
      '<path d="M69 29v39m0 15v39" stroke="#786752" stroke-width="2" stroke-dasharray="4 3"/>'+
      '<g transform="translate(23 15)" fill="none" stroke="#d3bb96" stroke-width="2.4"><path data-feeder-trace d="'+trace[feeder]+'"/></g>'+
      '<g transform="translate(23 68)" fill="none" stroke="#e6c6a2" stroke-width="2.4"><path data-tether-trace d="'+trace[tether]+'"/></g>'+
      '<g data-rebound="'+rebound+'" transform="translate(168 79) scale(.76)" fill="none" stroke="#d4b396" stroke-width="2.4"><path d="'+glyph[rebound]+'"/></g>'+
      '<path d="M17 24v104m206-104v104" stroke="#bca67f" stroke-width="1.2" opacity=".57"/>'+
      '</svg>';
  }
  return {frame,glyph};
})();
if(typeof module!=="undefined")module.exports=BreathSignal;
