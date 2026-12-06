/* Native keeper paint. Original pixels, limited joint motion and no pose teleport. */
"use strict";
const HemKeeperPixel=(()=>{
 const cache=new Map();
 function render(id,tier){
   const {look,side,step,settle,phase,direction}=HemKeeperFrames.pose(id);
   const key=tier+":"+direction+"/"+phase;
   if(cache.has(key))return cache.get(key);
   const c=document.createElement("canvas"),high=tier==="high";
   c.width=high?64:56;c.height=high?112:100;
   const p=c.getContext("2d");
   p.setTransform(c.width/64,0,0,c.height/112,0,0);
   const round=Math.round,front=look>=.34,back=look<-.32,profile=!front&&!back;
   const cx=32,bias=round(side*4),head=cx+bias,narrow=Math.abs(look),
     half=round(9+8*narrow),pos=settle+Math.abs(step)*2;
   const trace=verts=>{
     p.beginPath();verts.forEach(([x,y],i)=>i?p.lineTo(round(x),round(y)):p.moveTo(round(x),round(y)));p.closePath();
   };
   const ink=(fill,verts)=>{p.fillStyle=fill;trace(verts);p.fill();};
   const px=(color,x,y,w=1,h=1)=>{p.fillStyle=color;p.fillRect(round(x),round(y),w,h);};
   const line=(color,a,b,w=1)=>{p.beginPath();p.moveTo(round(a[0]),round(a[1]));p.lineTo(round(b[0]),round(b[1]));p.lineWidth=w;p.strokeStyle=color;p.stroke();};
   const chalk=p.createLinearGradient(head-12,10,head+12,38);
   chalk.addColorStop(0,"#5c534c");chalk.addColorStop(.35,"#968776");chalk.addColorStop(.6,"#a99b83");chalk.addColorStop(1,"#675d55");
   const coat=p.createLinearGradient(cx-half,32,cx+half,67);
   coat.addColorStop(0,"#30313b");coat.addColorStop(.28,"#4f5058");coat.addColorStop(.63,"#4c4d54");coat.addColorStop(1,"#2e2f39");
   const near=side>=0?1:-1,arms=(sign,far)=>{
     const bend=sign*step,shoulder=[cx+sign*(half-4),35+pos],elbow=[cx+sign*(half+2)+round(side*bend*2),52+bend*3+pos];
     const hand=[cx+sign*(half+5)+round(side*bend*4),69+bend*4+pos];
     const tone=far?"#35343c":"#45444b";
     line("#25252d",shoulder,elbow,10);line(tone,shoulder,elbow,7);
     line("#282530",elbow,hand,8);line(tone,elbow,hand,5);
     ink(far?"#514541":"#756454",[[hand[0]-3,hand[1]-2],[hand[0]+3,hand[1]-1],
         [hand[0]+2,hand[1]+9],[hand[0]-2,hand[1]+11],[hand[0]-4,hand[1]+6]]);
     if(!far&&!back){
       px("#5e322c",hand[0]-2,hand[1]+2,3,3);px("#915f4a",hand[0]-1,hand[1]+7,1,2);
       const cuff=[hand[0]-sign*1.3,hand[1]-5];
       line(high?"#99816b":"#695c51",[cuff[0]-2,cuff[1]+2],[cuff[0]+2,cuff[1]-1],1);
       if(high){px("#552f36",hand[0]+1,hand[1]+3,1,4);px("#a46c5b",hand[0]-1,hand[1]+1);}
     }
   };
   function boot(sign,far){
     const stride=sign*step,foot=cx+sign*(5+narrow*2)+round(side*stride*5),
          lift=stride>0?5:0,hip=cx+sign*6,knee=hip+round(side*stride*2);
     const hue=far?"#30303a":"#403f47";
     ink("#272831",[[hip-4,68],[hip+4,68],[knee+4,88],[foot+5,103-lift],
        [foot+7+round(side*4),107-lift],[foot-6,109-lift],[knee-5,94],[hip-5,82]]);
     ink(hue,[[hip-3,71],[hip+3,68],[knee+3,88],[foot+3,103-lift],[foot-3,102-lift],[knee-3,94]]);
     if(high)line("#59545a",[knee-2,90],[foot-3,102-lift],1);
     line(far?"#3e3a42":"#57505a",[foot-4,105-lift],[foot+4+round(side*3),106-lift],1);
   }
   boot(-near,true);boot(near,false);
   arms(-near,true);
   const cloth=[[cx-half,37+pos],[cx-9,29+pos],[cx+10,29+pos],[cx+half,37+pos],
     [cx+half-3,59],[cx+half+bias*.5,79+step],[cx+8+step,85],[cx+4,83],
     [cx+1,90],[cx-4,86],[cx-10,89],[cx-half-2,85-step],[cx-half+3,60]];
   ink("#28252e",cloth.map(([x,y])=>[x+(x<cx?-1:1),y+(y>70?1:-1)]));
   ink(coat,cloth);
   p.save();trace(cloth);p.clip();
   const seam=cx+bias+(back?0:-1);
   line("#71686a",[seam-5,43],[seam-3-step,83],2);
   line("#302b37",[seam+3,38],[seam+3+step,83],2);
   line("#3a333d",[cx-half+5,45],[cx-half+1,76-step],3);
   if(!back){
     ink("#4a3136",[[seam-6,47],[seam,43],[seam+5,53],[seam+8,66],[seam+3,72],[seam-3,62]]);
     line("#653c3b",[seam+3,51],[seam+5,67],2);
     line("#8a5446",[seam+1,50],[seam+3,55],1);
     px("#612f30",seam+1,69,2,4);
   }else{
     line("#6a5857",[seam-3,43],[seam-1,80],2);
     for(let i=0;i<6;i++)line("#817468",[seam-5,52+i*4],[seam+2,50+i*4],1);
   }
   if(high)for(let i=0;i<76;i++)px(i%4?"#30293666":"#ab9b7c5a",14+(i*47%36),38+(i*59%54));
   p.restore();
   arms(near,false);
   const y=pos+2,sideShift=round(side*4);
   ink("#352d34",[[head-8,13+y],[head-4,7+y],[head+6,7+y],[head+11,13+y],
      [head+12,26+y],[head+5,38+y],[head-6,34+y],[head-12,25+y]]);
   if(front||profile){
     const face=profile?[[head-sideShift,12+y],[head+sideShift+4,15+y],[head+sideShift+7,19+y],
       [head+sideShift+3,23+y],[head+sideShift+3,29+y],[head+1,34+y],[head-sideShift,31+y]]:
       [[head-8,15+y],[head-3,11+y],[head+6,12+y],[head+9,15+y],[head+8,24+y],
        [head+3,32+y],[head-4,31+y],[head-7,26+y]];
     ink(chalk,face);
     p.save();trace(face);p.clip();
     // Uneven porcelain chipped away around the rim and not across the eyes.
     ink("#49413d",[[head-11,18+y],[head-7,13+y],[head-5,14+y],[head-8,19+y],[head-8,23+y]]);
     ink("#d6bca0",[[head+1,12+y],[head+5,12+y],[head+6,16+y],[head+4,15+y],[head+2,17+y]]);
     line("#6e554a",[head+6,16+y],[head+5,23+y],1.2);
     if(high){
       for(let i=0;i<20;i++)px(i%4?"#79625277":"#e4c9a577",head-7+(i*13)%16,14+y+(i*23)%16);
       line("#593a3b",[head-7,21+y],[head-4,26+y],1);
       line("#684841",[head-4,26+y],[head-5,30+y],1);
       px("#e4c6a4",head-4,24+y,1,2);
     }
     p.restore();
     if(front){
       line("#3a3031",[head-7,18+y],[head-1,20+y],2.5);
       line("#342a2e",[head+2,20+y],[head+7,18+y],2.4);
       px("#917e68",head-4,19+y);px("#ad9a7c",head+5,19+y);
     }else px("#352c32",head+sideShift,18+y,4,2);
     const mouth=head+(profile?sideShift+2:1),my=26+y;
     ink("#44272a",[[mouth-3,my],[mouth+4,my-1],[mouth+3,my+4],[mouth-1,my+5]]);
     line("#803c35",[mouth+2,my+2],[mouth+3+round(side*2),my+10],2);
     px("#ba7770",mouth+2,my+3,1,2);
     // The hanging bead is part of the step frame. It holds exactly
     // still with the face when the player's beam arrests the keeper.
     const dropY=my+11+[1,3,0,4][phase],dropX=mouth+3+round(side*2);
     px("#793532",dropX,dropY,2,2);
     line("#663238",[mouth-2,my+3],[mouth-2+round(side),my+9],1.6);
     px("#966454",mouth-2+round(side),my+7);
     // The secondary bead lands on the coat, not in front of the silhouette.
     const tailX=Math.max(seam-5,Math.min(seam+5,dropX-1)),tailY=my+15+[0,2,1,3][phase];
     px("#683235",tailX,tailY,2,3);
     if(high){px("#a16a57",tailX,tailY,1,1);px("#573039",tailX-2,tailY+4,1,1);}
     if(high){
       line("#634940",[head-4,12+y],[head-5,19+y],1);
       line("#684644",[head+5,24+y],[mouth+3,my+9],1);
       px("#c2aa8d",head-2,13+y,2,2);px("#9c6552",dropX,dropY);
       px("#593138",dropX-1,dropY+2,1);
     }
   }else{
     line("#6c635e",[head-5,11+y],[head-2,29+y],1.5);
     for(let i=0;i<5;i++)px("#82736a",head-4+(i%2)*2,15+y+i*3,4,1);
   }
   px("#896e55",head-6,34+y,12,3);px("#443941",head-4,36+y,8,2);
   cache.set(key,c);return c;
 }
 return Object.freeze({render});
})();
