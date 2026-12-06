"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const TablewareArt=require("../js/tableware-art");
let quality="high";
global.Settings={get:()=>quality};
test("Every rolled quantity fits with a visible gap in every tier",()=>{
 for(const tier of ["high","medium","low"]){
   quality=tier;
   for(let n=3;n<=6;n++){
     const layout=TablewareArt.appleLayout(n);
     assert.equal(layout.length,n);
     for(let i=1;i<n;i++)assert.ok(layout[i].x-layout[i-1].x>=layout[i].diameter+3);
     const art=TablewareArt.appleBowl(n);
     assert.equal((art.match(/data-count-item="apple"/g)||[]).length,n);
     assert.equal((art.match(/data-tableware-sprite=/g)||[]).length,tier==="low"?0:n);
   }
 }
});
test("Plate count and physical prop positions do not vary by quality",()=>{
 for(const tier of ["high","medium","low"]){
   quality=tier;
   for(const [i,x] of [430,560,690,820].entries()){
     assert.match(TablewareArt.plate(x,i),new RegExp('translate\\('+x+' 635.5\\)'));
   }
   const art=TablewareArt.pastryBasket();
   const sprites=[...art.matchAll(/href="([^"]+)"/g)];
   assert.equal(sprites.length,tier==="low"?0:3);
   for(const [,url] of sprites)assert.ok(fs.existsSync(url));
 }
});
test("Asset payload stays small and the high and medium packs are distinct",()=>{
 const files=fs.readdirSync("art/tableware").filter(f=>f.endsWith(".webp"));
 const newNames=["scored-loaf","glazed-roast","garden-greens","iced-cake"];
 const added=files.filter(f=>newNames.some(n=>f.startsWith(n+"-")));
 const old=files.filter(f=>!added.includes(f));
 assert.equal(old.length,10);
 assert.equal(added.length,8);
 const size=(pack,t)=>pack.filter(f=>f.endsWith(`-${t}.webp`)).reduce((n,f)=>n+fs.statSync("art/tableware/"+f).size,0);
 for(const [pack,budget] of [[old,32000],[added,38500]]){
   assert.ok(size(pack,"high")+size(pack,"medium")<budget);
   assert.ok(size(pack,"medium")<size(pack,"high")/2);
 }
});
test("Bread count and the supper service hold their silhouettes in all tiers",()=>{
 for(const tier of ["high","medium","low"]){
   quality=tier;
   for(let n=1;n<=3;n++){
     const board=TablewareArt.breadBoard(n);
     assert.equal((board.match(/data-count-item="loaf"/g)||[]).length,n);
     assert.equal((board.match(/data-tableware-sprite="scored-loaf"/g)||[]).length,tier==="low"?0:n);
   }
   assert.match(TablewareArt.roastDish(),/data-tableware="roast-dish"/);
   assert.match(TablewareArt.vegetableBowl(),/data-tableware="vegetable-bowl"/);
   for(const [svg,id] of [[TablewareArt.roastDish(),"glazed-roast"],[TablewareArt.vegetableBowl(),"garden-greens"],[TablewareArt.cakeUnderGlass(true),"iced-cake"]]){
     assert.equal(svg.includes(`data-tableware-sprite="${id}"`),tier!=="low");
     if(tier!=="low")assert.ok(fs.existsSync(`art/tableware/${id}-${tier}.webp`));
   }
 }
});
test("Milk container and covered cake maintain visual clue counts",()=>{
 for(const tier of ["high","medium","low"]){
  quality=tier;
  assert.match(TablewareArt.milkBottle(100,200,18),/data-count-item="milk"/);
  assert.equal((TablewareArt.cakeUnderGlass(true).match(/data-cake-candle/g)||[]).length,17);
  assert.equal((TablewareArt.cakeUnderGlass(false).match(/data-cake-candle/g)||[]).length,0);
  assert.match(TablewareArt.stewSurface(),/data-stew-surface/);
 }
});
