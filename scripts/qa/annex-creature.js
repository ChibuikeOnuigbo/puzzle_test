"use strict";
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const sharp=require("sharp");
const {mkdirSync}=require("node:fs");
const base=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const shots=process.env.HOUSE17_CREATURE_SHOTS||"artifacts/annex-creature";
(async()=>{
  mkdirSync(shots,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,
    args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    const page=await browser.newPage({viewport:{width:1000,height:650},reducedMotion:"reduce"});
    const errors=[];page.on("pageerror",e=>{ errors.push(e.message); console.error(e.message); });
    await page.goto(base+"/src/preview/?hunt=1&qa=1");
    await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>2);
    const samples=await page.evaluate(()=>{
      const frame=(h,pose,n)=>AnnexCreature.makeFrame(h,pose,n).toDataURL();
      const art={
        angles:new Set(Array.from({length:8},(_,i)=>frame(i,"idle",0))).size,
        walk:new Set(Array.from({length:8},(_,i)=>frame(0,"walk",i))).size,
        run:new Set(Array.from({length:8},(_,i)=>frame(0,"run",i))).size,
        gait:frame(0,"walk",2)!==frame(0,"run",2)
      };
      const tracker={x:0,z:0,yaw:0,time:0,motion:"idle"};
      AnnexCreature.pose(tracker,{x:0,z:0,mode:"dormant"},1,true);art.idle=tracker.motion==="idle"&&tracker.frame===0;
      AnnexCreature.pose(tracker,{x:.03,z:0,mode:"search"},.03,true);art.search=tracker.motion==="walk"&&tracker.yaw===Math.PI/2;
      AnnexCreature.pose(tracker,{x:.08,z:0,mode:"pursuing"},.03,true);art.chase=tracker.motion==="run";
      const at=tracker.time;AnnexCreature.pose(tracker,{x:.08,z:0,mode:"pursuing"},0,true);art.pause=tracker.time===at&&tracker.motion==="run";
      return art;
    });
    assert.deepEqual(samples,{angles:8,walk:8,run:8,gait:true,idle:true,search:true,chase:true,pause:true});
    const grab=async(scene,name)=>{
      await page.evaluate(scene=>window.stageAnnexOcclusionForTest(scene),scene);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      return await page.locator("#scene").screenshot(name?{path:shots+"/"+name+".png"}:{});
    };
    const clear={eye:{x:.91,z:-2.9,y:1.25,yaw:0,pitch:0},target:{x:.91,z:-.15},face:Math.PI};
    await grab(clear,"annex-creature");
    const bar={eye:{x:-2.03,z:-3.40,y:1.25,yaw:0,pitch:0},target:{x:-2.03,z:-.65},face:Math.PI};
    const behind=await grab(bar,"annex-behind-slats");
    const empty=await grab({...bar,hide:true});
    const [{data:a,info},{data:b}]=await Promise.all([behind,empty].map(x=>sharp(x).removeAlpha().raw().toBuffer({resolveWithObject:true})));
    const changes=[];
    const left=Math.floor(info.width*.4),right=Math.ceil(info.width*.6);
    for(let x=left;x<right;x++){
      let changed=0;
      for(let y=Math.floor(info.height*.35);y<Math.floor(info.height*.55);y++){
        const k=(y*info.width+x)*info.channels;
        if(a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2])changed++;
      }
      changes.push(changed);
    }
    const visible=changes.map((n,i)=>n>4?i:-1).filter(i=>i>=0);
    assert.ok(visible.length>12,"Creature should be visible in the slat gaps");
    assert.ok(changes.slice(visible[0]+2,visible.at(-1)-1).some(n=>n===0),"A foreground slat must mask the creature, not blend through it");
    assert.equal(await page.evaluate(()=>getVaultPreviewState().error),0);
    assert.deepEqual(errors,[]);
    console.log("PASS 8 angles, distinct 8-pose walk/run, pause, actual depth-masked slat gaps, no WebGL or browser errors.");
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
