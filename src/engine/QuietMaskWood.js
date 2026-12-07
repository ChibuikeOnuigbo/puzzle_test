/* CC0 Fine Grained Wood — Rob Tuytel / Poly Haven; compact derived luma,
 * not the full raster. UVs stay on one real workbench top. */
"use strict";
const QuietMaskWood=(()=>{
 const rows=Object.freeze(["zpfkuzzuua55aafkpkfapzzkkafzuafua0005pufk",
 "zpafzzu5aa505a05aa5fpzk0005akfp5055aa5kkp",
 "zpkkzzzkakfaffaff55afaafkkupzzzkapfffaaak",
 "kfk00kpkkf55ffffa55aa5ffafpppuupkka000pkk",
 "pupfaa50fkpaapa55a5ffaakf055fpuppfa00fkff",
 "faafuzpakuuzzzufffaaakpfkf05puzzpf5fkppza",
 "5505kzzpkkpzzpfkkfka55faakaaakppuppuuzzzu",
 "kka00fkfpffkuk5fppp00aakuaakafkff0050kukp",
 "upffkkauupzzzukupk555kkpzfappuk0afpfaakkz",
 "zuzpkffaakpa0akka05kp05ppppzpa5ffuzzzzzpf",
 "zupupzzzzzzzppk0aapkf5fppppupf0afuzzzuffa",
 "kuzkafpkuzkppuf5afk00auzu5afkk55afkpkf555",
 "f5a55005zu0005fffaf000kzffp00apppzzzuuafz",
 "5afuzpappkfa5500af555apf0fp5005pzuzzpa00a",
 "fafuzuaukaafkf00fk5f50fafpffffakppka500au",
 "kfkafpzukkaf00af500a0000000000aa000fk00ap",
 "0fuppfakkfakuukpa00k5005fk0a000uk55puaa0k"]);
 const clamp=n=>Math.max(0,Math.min(1,n));
 function grain(u,v){
  const U=clamp(u)*(rows[0].length-1),V=clamp(v)*(rows.length-1);
  const x=Math.floor(U),y=Math.floor(V),X=Math.min(x+1,rows[0].length-1),Y=Math.min(y+1,rows.length-1);
  const w=U-x,h=V-y,val=(a,b)=>parseInt(rows[b][a],36)/35;
  return ((1-w)*val(x,y)+w*val(X,y))*(1-h)+((1-w)*val(x,Y)+w*val(X,Y))*h;
 }
 function surface(b,q,base,emit){
  if(q==="low")return 0;
  const n=q==="high"?24:14,k=q==="high"?12:8,Y=b.height+.0023;
  const grid=[];
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/k,x=b.x0+(b.x1-b.x0)*u,z=b.z0+(b.z1-b.z0)*v;
   const shade=.83+grain(u,v)*.34+.035*(1-v),ink=base.map(n=>n*shade);
   grid.push({p:{x,y:Y,z},ink});
  }
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
   const m=j*(n+1)+i,quad=[grid[m],grid[m+1],grid[m+n+2],grid[m+n+1]];
   emit(quad.map(p=>p.p),quad.map(p=>p.ink));
  }
  return n*k;
 }
 return Object.freeze({grain,surface});
})();
if(typeof module==="object"&&module.exports)module.exports=QuietMaskWood;
