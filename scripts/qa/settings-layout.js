"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const browserURL=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const captures=process.env.HOUSE17_SETTINGS_SHOTS;
const tabs=["Sound","Keys","Graphics","Motion","Game"];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [width,height,large,touch] of [[360,780,false,true],[320,640,true,true],[740,360,true,true],[1100,780,false,false]]){
      const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
      const p=await c.newPage();
      const errors=[];p.on("pageerror",e=>errors.push(e.message));
      const action=x=>touch?x.tap():x.press("Enter");
      await p.goto(browserURL);
      await p.locator("#loader").waitFor({state:"detached"});
      if(large)await p.evaluate(()=>document.documentElement.style.setProperty("--tx","1.35"));
      await action(p.locator("#btn-settings"));
      const dialog=p.getByRole("dialog",{name:"Settings",exact:true});
      const active=()=>dialog.locator(".spage.active");
      const go=name=>action(dialog.getByRole("tab",{name,exact:true}));
      for(const name of tabs) {
        await go(name);
        assert.equal(await dialog.getByRole("tab",{name,exact:true}).getAttribute("aria-selected"),"true");
        const layout=await dialog.evaluate(d=>{
          const body=d.querySelector(".popup-body");
          const active=d.querySelector(".spage.active");
          const frame=body.getBoundingClientRect();
          const controls=[...d.querySelectorAll(".settings-tabs button,.spage.active :is(button,input,label,.setting-label,output)")];
          return {
            viewport:d.getBoundingClientRect().width<=innerWidth,
            within:controls.every(e=>{
              const r=e.getBoundingClientRect();
              return r.left>=frame.left-.8&&r.right<=frame.right+.8&&e.scrollWidth<=e.clientWidth+1;
            }),
            overflow:body.scrollWidth>body.clientWidth+1||active.scrollWidth>active.clientWidth+1,
            minButton:controls.filter(e=>e.tagName==="BUTTON").every(e=>e.getBoundingClientRect().height>=43.8),
            hiddenCount:d.querySelectorAll(".spage[hidden]").length
          };
        });
        assert.deepEqual(layout,{viewport:true,within:true,overflow:false,minButton:true,hiddenCount:4},name+" at "+width+"px");
      }
      await go("Graphics");
      const fog=active().getByRole("slider",{name:"Fog density"});
      await fog.scrollIntoViewIfNeeded();
      const box=await fog.boundingBox();
      assert.ok(box.width>Math.min(width,464)*.73&&box.height>=43,"Wide slider, full touch target: "+JSON.stringify(box));
      const before=Number(await fog.inputValue());
      if(touch)await fog.tap({position:{x:Math.floor(box.width*.18),y:22}});
      else await fog.press("Home");
      assert.ok(Number(await fog.inputValue())<before);
      const percent=Math.round(Number(await fog.inputValue())*100)+"%";
      assert.equal(await fog.getAttribute("aria-valuetext"),percent);
      assert.equal(await active().locator("output").textContent(),percent);
      assert.equal(await fog.evaluate(e=>e.style.getPropertyValue("--range-fill")),percent);
      if(captures&&width!==740&&touch){
        mkdirSync(captures,{recursive:true});
        await dialog.locator(".popup-body").evaluate(e=>e.scrollTop=0);
        await p.screenshot({path:captures+"/settings-graphics-"+width+".png"});
        await go("Sound");
        await p.screenshot({path:captures+"/settings-sound-"+width+".png"});
      }
      await go("Motion");await action(active().getByRole("button",{name:"Customize…",exact:true}));
      const customize=p.getByRole("dialog",{name:"Customize motion",exact:true});
      const bounds=await customize.boundingBox();
      assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+.5);
      const toggle=customize.locator("[data-anim]").first();
      const was=await toggle.getAttribute("aria-pressed");await action(toggle);
      assert.notEqual(await toggle.getAttribute("aria-pressed"),was);
      await action(customize.getByRole("button",{name:"Close",exact:true}));
      await dialog.waitFor({state:"visible"});
      assert.deepEqual(errors,[]);
      console.log("PASS every settings tab, slider input, and motion sheet at "+width+"×"+height+(large?" with enlarged text":"")+".");
      await c.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
