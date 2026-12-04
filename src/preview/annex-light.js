/* Ash Annex: world-lit dust and a near-camera flashlight model. */
"use strict";

const AnnexLight = (() => {
  // Local camera coordinates (right, up, forward). The shader uses this same
  // origin for illuminated surfaces and dust, not a second screen-space cone.
  const origin=Object.freeze([.16,-.142,.44]);
  const ringSegments=10;
  const HALF=.008;
  // Portrait framing shifts the physical emitter and the view model together.
  const gripShift=aspect=>origin[0]*(Math.min(1,aspect/.82)-1);

  function model() {
    const batches={body:[],brass:[],rim:[],glass:[]};
    const shells=[
      {z:.235,r:.035,material:"body"},{z:.253,r:.040,material:"body"},
      {z:.334,r:.040,material:"body"},{z:.352,r:.042,material:"brass"},
      {z:.386,r:.064,material:"brass"},{z:.400,r:.065,material:"rim"},
      {z:.409,r:.065,material:"brass"},{z:.414,r:.065,material:"brass"},
      {z:origin[2]-.012,r:.061,material:"rim"},{z:origin[2],r:.056,material:"brass"},
      {z:origin[2],r:.042,material:"glass"},
    ];
    const point=(shell,i)=>{
      const a=(i+.5)*Math.PI*2/ringSegments;
      return [origin[0]+Math.cos(a)*shell.r,origin[1]+Math.sin(a)*shell.r,shell.z];
    };
    for(let shell=0;shell<shells.length-1;shell++) {
      const a=shells[shell],b=shells[shell+1];
      for(let i=0;i<ringSegments;i++) {
        const shade=.64+.36*Math.sin((i+.5)*Math.PI*2/ringSegments);
        batches[a.material].push({p:[point(a,i),point(a,i+1),point(b,i+1),point(b,i)],shade});
      }
    }
    for(const [shell,material] of [[shells[0],"body"],[shells.at(-1),"glass"]]) {
      for(let i=0;i<ringSegments;i++) {
        const c=[origin[0],origin[1],shell.z];
        batches[material].push({p:[point(shell,i),point(shell,i+1),c,c],shade:.82});
      }
    }
    return batches;
  }

  // World-space cells. Neighbors keep their seeds as the camera crosses from
  // one cell to the next, so turning or taking a step does not reroll the dust.
  function dust(eye,t) {
    const candidates=[];
    const homeX=Math.floor(eye.x/2),homeZ=Math.floor(eye.z/2);
    const unit=n=>((n%8192+8192)%8192)/8192;
    for(let x=homeX-3;x<=homeX+3;x++)for(let z=homeZ-3;z<=homeZ+3;z++){
      for(let j=1;j<=5;j++){
        const k=Math.imul(x+117,1299709)^Math.imul(z+123,224737)^Math.imul(j,37813);
        const spin=j*.72+unit(k)*6.28;
        candidates.push({
          x:2*(x+unit(k^k>>>8))+.13*Math.sin(t*.46+spin),
          y:.24+2.54*unit(Math.imul(k,7393))+.09*Math.sin(t*.68+spin),
          z:2*(z+unit(Math.imul(k,7919)))+.14*Math.cos(t*.35+spin),
          half:HALF+unit(Math.imul(k,71))*.006
        });
      }
    }
    return candidates;
  }
  return {origin,gripShift,model,dust};
})();
