/* Draft for an acoustic investigation. Audible beating and the moving
 * ribbon use the same bounded envelope. No action requires a wait. */
"use strict";
const TwoTines=(()=>{
 const key="two-tines-v1";
 const lengths=Object.freeze([38,41,44,47,50,53,56,59]);
 const spring=Object.freeze([168.31,219.73,288.61]);
 const which=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 const wrap=(a,b)=>((a%b)+b)%b;
 const frequency=(m,slot)=>which(m,spring.length)&&which(slot,lengths.length)
   ?spring[m]*(48/lengths[slot])**2:null;
 const equals=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<.06;
 function edition(seed){
  const n=Math.abs(Math.trunc(Number(seed)||0))%96;
  const material=n%3,slot=Math.floor(n/3)%8,phase=Math.floor(n/24)%4;
  return {material,slot,phase,reference:frequency(material,slot),
    // The crease points when the reference tongue leads the loose spring.
    stripe:phase%2===1?"high":"low"};
 }
 function fresh(){
  return {seen:0,material:null,slot:0,phase:0,joined:false,filed:false,checked:false};
 }
 function measure(e,s,t=0){
  const f=frequency(s.material,s.slot);
  if(f===null)return null;
  const beats=Math.abs(f-e.reference);
  const envelope=(1+Math.cos(2*Math.PI*beats*Math.max(0,Number(t)||0)+(s.phase-e.phase)*Math.PI/2))*.5;
  return {beats,envelope,pitch:Math.abs(f-e.reference)<.06,phase:s.phase===e.phase,
    // Static visualization shows a single dark stripe only when both
    // sources agree; it does not require someone to listen or wait.
    picture:beats<.06?(s.phase===e.phase?0:1):Math.max(2,Math.min(8,Math.ceil(beats/11)))};
 }
 function tone(e,s,{rate=24000,seconds=.82}={}){
  const f=frequency(s.material,s.slot);
  if(f===null||!Number.isFinite(e.reference))return null;
  const hz=Math.min(48000,Math.max(8000,Math.trunc(Number(rate)||24000)));
  const duration=Math.min(1.3,Math.max(.10,Number(seconds)||.82));
  const n=Math.floor(hz*duration),data=new Float32Array(n);
  const phase=(s.phase-e.phase)*Math.PI/2;
  for(let i=0;i<n;i++){
   const t=i/hz,ramp=Math.min(1,t/.026,(duration-t)/.088)*Math.exp(-2.3*t);
   data[i]=.12*ramp*(Math.sin(2*Math.PI*e.reference*t)+Math.sin(2*Math.PI*f*t+phase))*.5;
  }
  return {data,rate:hz};
 }
 function restore(e,v){
  const s=fresh();if(!v||typeof v!=="object")return s;
  s.seen=which(v.seen,4)?v.seen:0;
  s.material=which(v.material,spring.length)?v.material:null;
  s.slot=which(v.slot,lengths.length)?v.slot:0;
  s.phase=which(v.phase,4)?v.phase:0;
  const q=measure(e,s);
  s.checked=!!q&&v.checked===true;
  s.joined=s.checked&&v.joined===true&&s.seen===3&&q.pitch&&q.phase;
  s.filed=s.joined&&v.filed===true;return s;
 }
 function act(e,s,id,n){
  if(id==="observe"&&which(n,2)){s.seen|=1<<n;return "observed";}
  if(s.filed)return "filed";
  if(id==="take"){if(!s.joined)return "not-yet";s.filed=true;return "filed";}
  if(id==="strike"){
   const q=measure(e,s);if(!q)return "empty";
   s.checked=true;s.joined=s.seen===3&&q.pitch&&q.phase;
   return s.joined?"single":q.pitch?q.phase?"unwitnessed":"phase":"beating";
  }
  if(id==="material"&&which(n,spring.length))s.material=n;
  else if(id==="slide"&&which(n,lengths.length))s.slot=n;
  else if(id==="turn"){s.phase=wrap(s.phase+(n===-1?-1:1),4);}
  else return "unchanged";
  s.checked=s.joined=false;return "adjusted";
 }
 return Object.freeze({key,lengths,spring,edition,fresh,restore,frequency,measure,tone,equals,act});
})();
if(typeof module==="object"&&module.exports)module.exports=TwoTines;
