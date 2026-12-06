/* Hand and runoff marks belong to the stationary wall, never the camera. */
"use strict";
const TideWallTraces=(()=>{
  const rust=[.39,.192,.132],dried=[.31,.116,.106],dark=[.23,.097,.092],
    wet=[.41,.157,.135],soft=[.28,.19,.17],gleam=[.49,.252,.186],plain=[.31,.285,.25];
  const anchors=[
    {x:.57,z:-2.216,y:1.09,sign:1,detail:"grip"},
    {x:6.32,z:2.216,y:1.28,sign:-1,detail:"run"},
  ];
  // Material heights and drips are measured above the floor slab. The
  // room wall normal determines which side of the jamb takes the paint.
  function build(q,out){
    for(const [i,a] of anchors.entries()){
      const f=(u,y,d=0)=>[a.x+a.sign*u,y,a.z+a.sign*d];
      const wall=(p,u,y)=>f(u,y,p+.001);
      const surf=(c,p,x,y,X,Y)=>out(c,wall(p,x,y),wall(p,X,y),wall(p,X,Y),wall(p,x,Y));
      const ribbon=(c,p,points,w)=>{
        for(let j=1;j<points.length;j++){
          const [x,y]=points[j-1],[X,Y]=points[j];
          const dz=Math.hypot(X-x,Y-y)||1,ox=-(Y-y)/dz,oy=(X-x)/dz;
          const a0=w*(.76+.19*Math.cos(j*.72)),a1=w*(.65+.21*Math.cos((j+1)*.72));
          out(c,wall(p,x+ox*a0,y+oy*a0),wall(p,X+ox*a1,Y+oy*a1),
            wall(p,X-ox*a1,Y-oy*a1),wall(p,x-ox*a0,y-oy*a0));
        }
      };
      function smear(c,p,x,y,rx,ry,rot=0,n=12){
        if(q==="low")n=Math.min(n,7);
        const a0=wall(p,x,y),ca=Math.cos(rot),sa=Math.sin(rot);
        const at=j=>{
          const t=(j%n)*Math.PI*2/n,w=.72+(((j%n)*421+61)%83)/209,
            u=rx*w*Math.cos(t),v=ry*w*Math.sin(t);
          return wall(p,x+u*ca-v*sa,y+u*sa+v*ca);
        };
        for(let j=0;j<n;j++){const b=at(j),d=at(j+1);out(c,a0,b,d,d);}
      }
      const y=a.y;
      if(a.detail==="grip"){
        // The body of a hand dragged down damp mortar: fragmented
        // edges, separate thumb heel, thinner overlapping fingers.
        smear(soft,0,.021,y-.07,.165,.127,.22);
        smear(dark,.001,-.017,y-.013,.092,.105,.29);
        smear(wet,.003,-.006,y+.01,.071,.083,.28);
        const fingers=[[-.105,.052,-.16,.163,.018],[-.065,.09,-.095,.226,.019],
          [-.012,.10,-.014,.224,.017],[.024,.064,.047,.178,.015],[.057,-.037,.142,.044,.025]];
        for(const [x,b,X,B,w] of fingers){
          ribbon(dried,.005,[[x,y+b],[.47*x+.53*X+.009,y+b+(B-b)*.72],[X,y+B]],w);
          smear(rust,.006,X,y+B,w,w*.86);
        }
        ribbon(dark,.003,[[-.067,y-.04],[-.045,y-.17],[-.027,y-.35],[-.033,y-.47]],.020);
        ribbon(dried,.006,[[.015,y-.057],[.030,y-.22],[.026,y-.29],[.046,y-.51],[.048,y-.61]],.013);
        ribbon(wet,.007,[[.052,y-.17],[.060,y-.33],[.056,y-.39]],.007);
      }else{
        // Runoff starts at the bottom of an iron strap. The outer stain
        // is faded, sharp new beads follow vertical gravity beneath it.
        // Broken iron rail: a chamfered return stands in front of the
        // old wet patch. Side and underside surfaces keep the hardware
        // legible when the player doesn't face it straight on.
        const l=-.42,r=.43,lo=y+.126,hi=y+.226;
        surf([.19,.16,.13],.001,l-.034,lo-.018,r+.037,hi);
        surf(plain,.023,l,lo,r,hi);
        out([.45,.405,.31],wall(0,l,hi+.032),wall(0,r,hi+.032),wall(.023,r,hi),wall(.023,l,hi));
        out([.18,.17,.14],wall(0,l,lo+.012),wall(.023,l,lo),wall(.023,r,lo),wall(0,r,lo+.012));
        for(const x of [l,r])out([.20,.18,.14],wall(0,x,lo+.012),wall(.023,x,lo),wall(.023,x,hi),wall(0,x,hi+.032));
        for(const x of [-.346,.356]){
          smear(dark,.024,x,lo+.052,.029,.027,0,8);
          smear([.48,.44,.34],.025,x-.002,lo+.055,.016,.016,0,8);
        }
        smear(soft,.003,-.126,y-.012,.33,.093,.19);
        smear(dark,.004,-.114,y+.085,.29,.061,.028);
        smear(dried,.005,.187,y+.087,.119,.025,-.11);
        smear(dark,.004,-.340,y+.041,.066,.053,-.5);
        for(let j=0;j<6;j++){
          const x=-.30+j*.104,sz=[.41,.75,.29,.87,.55,.40][j];
          ribbon(j%2?wet:dried,.006,[[x,y+.119],[x+.009,y+.018],[x-.018,y-sz*.42],
            [x-.005,y-sz*.78],[x-.017,y-sz]],.009+j%3*.005);
          smear(dried,.007,x-.017,y-sz,.018,.027);
        }
      }
      if(q!=="low"){
        const n=q==="high"?59:21;
        for(let j=0;j<n;j++){
          const x=((j*281+i*77)%131-64)*(i?.0062:.0040),Y=y-((j*61+7)%113)*.0063,
            r=.0025+((j*3)%5)*.0009;
          smear(j%7===0?rust:j%3===0?dried:soft,.008,x,Y,r*(1+j%2),r,q==="high"?.03:0,5);
        }
        for(const [x,Y,p] of i?[[.167,y-.59,.042],[-.298,y-.215,.028],[-.106,y+.061,.056]]:[[-.028,y-.071,.035],[.058,y-.37,.023],[-.019,y+.098,.020]]){
          ribbon(gleam,.009,[[x,Y],[x+.002,Y+p]],.0027);
        }
      }
      // A small pool catches the same drip directly below the wall.
      const floor=(u,v,h)=>[a.x+u,h,a.z+a.sign*v],center=floor(i?.03:.08,.085,.020);
      for(let j=0;j<14;j++){
        const at=n=>{
          const t=(n%14)*Math.PI/7,rr=.68+((n%14*11)%13)*.023;
          return floor(Math.cos(t)*(i?.41:.29)*rr,Math.max(.045,.125+Math.sin(t)*.136*rr),.020);
        };
        const B=at(j),C=at(j+1);out(j%3===0?dried:dark,center,B,C,C);
      }
      if(q==="high")for(let j=0;j<7;j++){
        const x=-.24+(j*31%60)*.009,z=.071+(j*17%34)*.0046,r=.009+j%3*.004;
        out(j%2?wet:gleam,floor(x,z,.024),floor(x+r,z,.024),floor(x+r,z+r*.4,.024),floor(x,z+r*.3,.024));
      }
    }
  }
  return {build,anchors};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TideWallTraces;
