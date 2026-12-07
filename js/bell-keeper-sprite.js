/* Original wet-cloth and iron keeper for the Bell Exchange. */
"use strict";
const BellKeeperSprite=(()=>{
  const cells=new Map();
  function sprite(id){
    if(cells.has(id))return cells.get(id);
    const {look,side,step,phase}=BellKeeperFrames.pose(id),r=Math.round;
    const c=document.createElement("canvas");c.width=64;c.height=104;
    const p=c.getContext("2d"),front=look>.24,back=look<-.33,edge=Math.abs(look),cx=32;
    const bias=r(side*5),head=cx+bias,rib=r(12+edge*6),lean=r(step*1.5),set=phase===2?1:0;
    const line=(ink,a,b,width)=>{
      p.beginPath();p.moveTo(r(a[0]),r(a[1]));p.lineTo(r(b[0]),r(b[1]));p.strokeStyle=ink;p.lineWidth=width;p.stroke();
    };
    const poly=(ink,points)=>{
      p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(r(x),r(y)):p.moveTo(r(x),r(y)));
      p.closePath();p.fillStyle=ink;p.fill();
    };
    const px=(ink,x,y,w,h=1)=>{p.fillStyle=ink;p.fillRect(r(x),r(y),w,h);};
    const sweeps=p.createLinearGradient(11,28,53,83);
    sweeps.addColorStop(0,"#736253");sweeps.addColorStop(.47,"#52483e");sweeps.addColorStop(1,"#382f2a");
    function boot(sign){
      const stride=step*sign,base=cx+sign*(6+edge*2)+lean,lift=stride>0?4:0,foot=base+r(side*stride*6)+r(stride*2);
      poly("#221e1b",[[base-5,67],[base+5,67],[foot+4,88],[foot+7,100-lift],[foot+1,103-lift],[foot-7,102-lift],[foot-6,93-lift]]);
      poly(sign*side>.02?"#48443b":"#36372f",[[base-3,71],[base+3,71],[foot+2,89],[foot+5,99-lift],[foot-4,99-lift]]);
      line("#5b5142",[foot-4,98-lift],[foot+3,99-lift],1);
    }
    function sleeve(sign,far){
      const swing=step*sign,elbow=[cx+sign*(rib+2)+r(side*swing*3),51+set+swing*2],
        hand=[cx+sign*(rib+6)+r(side*swing*5),67+set+swing*5];
      const shoulder=[cx+sign*(rib-3)+lean,35+set];
      line("#2c241e",shoulder,elbow,11);line(far?"#4d4339":"#65503d",shoulder,elbow,7);
      line("#33291f",elbow,hand,9);line(far?"#4c4135":"#71583e",elbow,hand,5);
      poly(far?"#615143":"#896c51",[[hand[0]-3,hand[1]-1],[hand[0]+3,hand[1]],[hand[0]+3,hand[1]+7],[hand[0],hand[1]+9],[hand[0]-3,hand[1]+5]]);
      if(!far)px("#9b7053",hand[0]-2,hand[1]+4,2,2);
    }
    const near=side>=0?1:-1;
    boot(-near);boot(near);sleeve(-near,true);
    poly("#2a241e",[[cx-rib-2,34],[cx-10,26],[cx+11,27],[cx+rib+1,36],[cx+rib+2,67],[cx+rib-3,80],[cx+5,87],[cx+1,84],[cx-4,87],[cx-rib,78]]);
    poly(sweeps,[[cx-rib,35],[cx-9,29],[cx+9,29],[cx+rib,37],[cx+rib-1,70],[cx+rib-6,80],[cx+6,83],[cx+2,80],[cx-4,84],[cx-rib+2,76]]);
    const seam=cx+(back?-1:front?3:bias);
    line("#2f2b21",[seam,32],[seam+r(side*4),80],2);
    line("#9d8161",[cx-rib+4,37],[cx-rib+4+r(side*6),69],1);
    line("#554431",[cx-rib+2,73],[cx+rib-4,80],2);
    if(!back){
      const apron=cx+r(side*2);
      poly("#837756",[[apron-10,54],[apron+12,51],[apron+13,73],[apron+7,81],[apron-13,76]]);
      line("#a89b72",[apron-9,58],[apron+11,57],2);
      line("#554d37",[apron-8,72],[apron+6,75],1);
      px("#754038",apron+5,67,3,2);
    }
    sleeve(near,false);
    const collar=r(8+edge*4),cap=r(7+edge*4);
    poly("#392e27",[[head-collar,32],[head-cap-1,22],[head-cap-2,12],[head-4,8],[head+4,6],[head+cap+1,13],[head+cap,27],[head+5,35],[head-4,37]]);
    poly(back?"#544b3d":"#756348",[[head-cap+1,13],[head-4,9],[head+3,8],[head+cap-1,14],[head+cap,22],[head-3,23],[head-cap,20]]);
    line("#3c3026",[head-cap-1,18],[head+cap+2,19],2);
    if(!back){
      const cheek=head+r(side*2);
      poly(front?"#ba9a79":"#a08468",[[cheek-cap+2,20],[cheek+cap-2,21],[cheek+cap-3,29],[cheek+3,34],[cheek-3,34],[cheek-cap+1,27]]);
      px("#39302a",cheek-3,24,3,2);if(front)px("#4e3d31",cheek+4,24,3,2);
      line("#725744",[cheek-3,30],[cheek+4,31],1);
      px("#6c4033",cheek+1,32,2,3);
    }else{
      line("#6e6046",[head-6,23],[head+6,24],2);
      line("#41392f",[head,24],[head+1,33],2);
    }
    cells.set(id,c);return c;
  }
  return {sprite};
})();
