/* Original brass rollers for the steel stock box. This is an input device:
   the existing clue, edition, reject and unlock rules stay with Puzzles. */
"use strict";
const StockWheels=(()=>{
 const wrap=value=>((value%10)+10)%10;
 const wheelValue=(start,dy,tick=17)=>wrap(start+Math.trunc(-dy/tick));
 function markup(n){
   return `<div class="stock-wheels" aria-label="Combination wheels">${Array.from({length:n},(_,i)=>
     `<div class="stock-wheel" data-stock-wheel="${i}" role="spinbutton" tabindex="0"
       aria-label="Wheel ${i+1}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">
       <span class="stock-wheel-before" aria-hidden="true">9</span><b aria-hidden="true">0</b>
       <span class="stock-wheel-after" aria-hidden="true">1</span>
     </div>`
   ).join("")}<button type="button" class="stock-latch" data-k="OK" aria-label="Try the combination"><span aria-hidden="true"></span></button></div>
   <details class="stock-type"><summary>Type code</summary></details>`;
 }
 function bind(panel,onChange){
   const wheels=[...panel.querySelectorAll("[data-stock-wheel]")];
   const render=entry=>wheels.forEach((el,i)=>{
     const value=Number(entry[i]||0);
     el.setAttribute("aria-valuenow",value);
     el.querySelector("b").textContent=String(value);
     el.querySelector(".stock-wheel-before").textContent=String(wrap(value-1));
     el.querySelector(".stock-wheel-after").textContent=String(wrap(value+1));
   });
   for(const [i,el] of wheels.entries()){
     let pointer;
     const digit=()=>+el.getAttribute("aria-valuenow");
     el.addEventListener("pointerdown",e=>{
       if(!e.isPrimary||e.button!==0)return;
       el.focus({preventScroll:true});
       pointer={id:e.pointerId,y:e.clientY,value:digit(),moved:false};
       el.setPointerCapture(e.pointerId);
     });
     el.addEventListener("pointermove",e=>{
       if(!pointer||pointer.id!==e.pointerId)return;
       if(Math.abs(e.clientY-pointer.y)<6&&!pointer.moved)return;
       pointer.moved=true;
       const value=wheelValue(pointer.value,e.clientY-pointer.y);
       if(value!==digit())onChange(i,value);
     });
     el.addEventListener("pointerup",e=>{
       if(!pointer||pointer.id!==e.pointerId)return;
       if(!pointer.moved)onChange(i,wrap(digit()+1));
       pointer=null;
     });
     const cancel=()=>{pointer=null;};
     el.addEventListener("pointercancel",cancel);el.addEventListener("lostpointercapture",cancel);
     el.addEventListener("keydown",e=>{
       const delta={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1};
       if(e.ctrlKey||e.altKey||e.metaKey||!(e.key in delta))return;
       e.preventDefault();e.stopPropagation();onChange(i,wrap(digit()+delta[e.key]));
     });
   }
   return render;
 }
 return {wrap,wheelValue,markup,bind};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StockWheels;
