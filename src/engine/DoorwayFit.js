/* Stage-space checks for illustrated door frames on an explicitly authored wall. */
"use strict";
const DoorwayFit=(()=>{
 const STAGE={left:0,top:0,right:1280,bottom:720};
 function verify(frame,wall){
   const issues=[];
   const values=[frame?.x,frame?.y,frame?.width,frame?.height,wall?.left,wall?.right,wall?.top,wall?.floor];
   if(!values.every(Number.isFinite)||frame.width<=0||frame.height<=0||wall.left>=wall.right||wall.top>=wall.floor)return ["invalid-dimensions"];
   const pier=Math.max(24,Math.round(frame.width*.15)),rise=frame.height;
   if(frame.x-wall.left<pier||wall.right-frame.x-frame.width<pier)issues.push("corner-or-insufficient-wall");
   if(frame.y<wall.top+12)issues.push("insufficient-wall-above");
   if(Math.abs(frame.y+rise-wall.floor)>9)issues.push("floating-or-buried-sill");
   if(frame.width/rise<.43||frame.width/rise>.70)issues.push("unusable-frontal-proportion");
   if(frame.x<STAGE.left||frame.y<STAGE.top||frame.x+frame.width>STAGE.right||frame.y+rise>STAGE.bottom)issues.push("outside-stage");
   return issues;
 }
 return Object.freeze({verify});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DoorwayFit;
