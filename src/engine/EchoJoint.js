/* A two-axis fictional hinge with a fixed alternate way home. */
"use strict";
const EchoJoint=(()=>{
const angles=[-.42,0,.42],raises=[-.22,0,.22];
const protectedEdges={
 landing:["bench","rubbing","return"],bench:["landing","rubbing","service","adjuster"],
 rubbing:["landing","bench"],service:["bench","return","adjuster"],return:["landing","service","lookout"],
 adjuster:["bench","service","joint"],joint:["adjuster","archive"],archive:["joint","lookout"],lookout:["archive","return"]
};
const mod=(x,n)=>((x%n)+n)%n;
function plate(n){
 const value=Number(n),k=Number.isFinite(value)?Math.trunc(value):0;
 const pivot=mod(k,3),rise=mod(Math.floor(k/3),3),turn=mod(Math.floor(k/9),2)===1;
 // The chalk leaf is read from its original departure-side hinge, not from
 // the side on which the player sees its reflection.
 const negative=turn?2-pivot:pivot;
 return {pivot,rise,turn,negative,wear:1+mod(rise+pivot,3),
   chain:[{x:0,y:1.21,z:0},{x:3.7*Math.cos(angles[pivot]),y:1.21+3.7*Math.sin(raises[rise]),z:3.7*Math.sin(angles[pivot])}]};
}
function path(s){
 const dim=(v,scale)=>Number.isFinite(v)?(Math.max(0,Math.min(2,v))-1)*scale:0;
 const turn=dim(s.pivot,.42),rise=dim(s.rise,.22);
 return [{x:0,y:1.21,z:0},{x:3.7*Math.cos(turn),y:1.21+3.7*Math.sin(rise),z:3.7*Math.sin(turn)}];
}
function gap(s,n){
 const point=path(s)[1],target=plate(n).chain[1];
 return Math.hypot(point.x-target.x,point.y-target.y,point.z-target.z);
}
const fresh=()=>({room:"landing",coupler:false,spacer:false,joined:false,rubbed:false,lip:false,pivot:1,rise:1,strikes:0,
 secured:false,proof:false,looked:false,workerInside:false,under:false});
function linked(s,r){
 return !!protectedEdges[s.room]?.includes(r)&&
    (!["joint","archive"].includes(r)||s.secured)&&
    (r!=="lookout"||s.proof)&&(s.room!=="lookout"||["archive","return"].includes(r));
}
function go(s,r){
 if(!linked(s,r))return false;
 s.room=r;s.under=false;return true;
}
const reply=Object.freeze({beats:Object.freeze([0,.19,.46]),delay:.60});
function observe(s){
 if(s.room==="rubbing"&&!s.rubbed){s.rubbed=true;return true;}
 if(s.room==="service"&&!s.lip){s.lip=true;return true;}
 return false;
}
function press(s,id,value,n){
 if(id==="coupler"&&s.room==="rubbing"){s.coupler=true;return "taken";}
 if(id==="spacer"&&s.room==="service"){s.spacer=true;return "taken";}
 if(id==="upper"&&s.room==="rubbing"){s.rubbed=true;return "read";}
 if(id==="lower"&&s.room==="service"){s.lip=true;return "read";}
 if(id==="join"&&s.room==="bench"&&s.coupler&&s.spacer){s.joined=true;return "joined";}
 if(id==="cover"&&s.room==="return"){s.under=true;s.strikes=0;return "recovered";}
 if(s.room==="adjuster"&&s.joined&&(id==="pivot"||id==="rise")&&Number.isInteger(value)&&value>=0&&value<3){
   if(s.secured||s.workerInside)return "occupied";
   s[id]=value;return "positioned";
 }
 if(id==="settle"&&s.room==="adjuster"&&!s.secured){
   if(!s.rubbed||!s.lip||!s.joined)return "unready";
   if(s.strikes>=3)return "jammed";
   if(gap(s,n)>.2){s.strikes++;return "sheared";}
   s.secured=true;return "bearing";
 }
 if(id==="file"&&s.room==="archive"&&s.secured){s.proof=true;return "filed";}
 if(id==="lookout"&&s.room==="lookout"&&s.proof){s.looked=true;return "kept";}
 return "ignored";
}
return {fresh,plate,path,gap,linked,go,ack:observe,reply,press};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=EchoJoint;
