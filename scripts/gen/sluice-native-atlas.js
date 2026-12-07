"use strict";
/* Only authored geometry, no imported footage. Run from any directory. */
const fs=require("node:fs"),path=require("node:path"),{Resvg}=require("@resvg/resvg-js"),{sprite}=require("../../src/engine/SluiceRig");
const folder=path.join(__dirname,"../../assets/art/sluice-native"),check=process.argv.includes("--check");
for(const quality of ["high","low"]){
 const sheets=[];
 for(let turn=0;turn<8;turn++)for(let frame=0;frame<8;frame++){
  const rendered=sprite(frame*.75/8,turn,quality).replace(/^<svg[^>]*>/,"").replace("</svg>","");
  sheets.push('<g transform="translate('+frame*120+' '+turn*96+')">'+rendered+'</g>');
 }
 const png=new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="768">'+sheets.join("")+'</svg>').render().asPng();
 const file=path.join(folder,"sluice-native-"+quality+".png");
 if(check){
  if(!Buffer.from(png).equals(fs.readFileSync(file)))throw Error(quality+" atlas no longer matches its rig");
 }else {fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(file,png);}
}
console.log(check?"Verified both original 8 × 8 Sluice atlases.":"Rebuilt both original Sluice atlases.");
