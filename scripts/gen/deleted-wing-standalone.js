/* Package the actual shipped preview as a portable, offline HTML file. */
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"../../src/preview");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
const output=process.argv[2];
if(!output)throw new Error("Usage: node scripts/gen/deleted-wing-standalone.js path/to/House-17-Deleted-Wing.html");
const scripts=[],names=[];
const order=["../../js/phone-play-tip.js","hud.js","../engine/HouseDirector.js","../engine/PardonMeter.js","../engine/EntityAI.js",
  "rehearsal.js","spatial.js","hunt.js","ash-return.js","listening-room.js","annex-creature.js","annex-light.js","scene.js"];
let html=read("index.html").replace(/<script src="([^"]+)" defer><\/script>/g,(_,name)=>{
  names.push(name);
  const code=read(name).replace(/<\/script/gi,"<\\/script");
  scripts.push(code.replaceAll('icons.svg#','#wing-icon-'));
  return "";
});
if(JSON.stringify(names)!==JSON.stringify(order))throw new Error("Preview scripts changed; verify their boot order.");
html=html.replace('<link rel="stylesheet" href="hud.css">','<style>'+read("hud.css")+'</style>')
  .replace('<body>','<body>\n'+read("icons.svg").replaceAll('<symbol id="','<symbol id="wing-icon-').replace("<svg ","<svg aria-hidden=\"true\" style=\"position:absolute;width:0;height:0;overflow:hidden\" "))
  .replaceAll('icons.svg#','#wing-icon-')
  .replace('</body>',scripts.map(s=>'<script>'+s.replace('const huntMode=trapTime.has("hunt");','const huntMode=!trapTime.has("vault");')+'</script>').join("\n")+"\n</body>");
fs.writeFileSync(output,html);
