/* Draft network for the service yard, false warm room and warming recess.
 * Geometry is authored in the scene. Pressure numbers are game units, not
 * a simulation of real-world forced ventilation or safety. */
"use strict";
const WarmCopy=(()=>{
  const key="warmCopy";
  const hall="warmvestibule", yard="warmyard", room="warmroom", niche="warmrecess", home="vault";
  const nodes=[hall,yard,room,niche];
  const knobs=["shut","slat","open"], plate=["wall","middle","rail"];
  const blank={intake:"shut",screen:"middle",relief:false,witness:null};
  const methods=["yard","inside"];
  const select=(arr,v,f)=>arr.includes(v)?v:f;
  const cycle=(arr,v)=>arr[(arr.indexOf(v)+1)%arr.length];
  function normalize(raw){
    return {intake:select(knobs,raw?.intake,blank.intake),screen:select(plate,raw?.screen,blank.screen),
      relief:raw?.relief===true,witness:select(methods,raw?.witness,null)};
  }
  const arrangement=seed=>(Math.abs(Math.trunc(Number(seed)||0))%2===0?"wall":"rail");
  // Smoke can enter the wrong relief when the screen is standing across the
  // shared floor channel. Broad openings aren't always an effective draft:
  // the full-open intake mostly exits through the return above the yard.
  function draft(raw,seed){
    const s=normalize(raw);
    const wind=s.intake==="slat"?2:s.intake==="open"?1:0;
    const aligned=s.screen===arrangement(seed);
    const side=s.relief&&aligned?2:s.relief?0.5:0;
    const pressure=wind+side;
    return {wind,side,pressure,backwash:s.relief&&!aligned,cleared:pressure>=2,
      preferred:wind===2?"yard":side===2?"inside":null};
  }
  function owns(id){return nodes.includes(id);}
  function linked(a,b,isAvailable,raw,seed){
    if(a===b||(!owns(a)&&!owns(b)))return false;
    if(!isAvailable)return false;
    const has=(x,y)=>(a===x&&b===y)||(a===y&&b===x);
    if(has(home,hall)||has(hall,yard)||has(hall,room)||has(yard,room))return true;
    // Clearing is necessary only on entry. An occupied recess always has
    // an exit even if loaded from a save with a previously closed relief.
    if(a===niche&&b===room)return true;
    return a===room&&b===niche&&draft(raw,seed).cleared;
  }
  function step(raw,seed,from,verb){
    const s=normalize(raw);
    if(from===yard&&verb==="intake"){s.intake=cycle(knobs,s.intake);return s;}
    if(from===room&&verb==="screen"){s.screen=cycle(plate,s.screen);return s;}
    if(from===room&&verb==="relief"){s.relief=!s.relief;return s;}
    if(from===niche&&verb==="witness"&&s.witness===null){
      const d=draft(s,seed);
      if(d.cleared)s.witness=d.preferred;
    }
    return s;
  }
  return {key,hall,yard,room,niche,home,owns,linked,normalize,arrangement,draft,step};
})();
if(typeof module!=="undefined")module.exports=WarmCopy;
