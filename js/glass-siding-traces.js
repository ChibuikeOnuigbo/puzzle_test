/* One disturbed rail. These coordinates belong to the solid partition and floor. */
"use strict";
const GlassSidingTraces=((O)=>{
  const ink={crust:[.236,.119,.105],brown:[.302,.155,.128],wet:[.373,.094,.086],
    dark:[.171,.075,.072],shine:[.493,.224,.163],cloth:[.28,.34,.293],
    lint:[.486,.47,.36],iron:[.259,.226,.195],brass:[.477,.389,.269]};
  const mark=e=>O.V(-e.side*.189,1.12,.225);
  const label="Lift the torn cloth at the old drag mark";
  const note=filed=>filed?"The tear fits Nell’s pin. Someone was holding on.":"Someone held on. The stone took the cloth first.";
  function build(e,q,lifted,out){
    const side=e.side,center=mark(e),n=q==="low"?8:14;
    const at=(u,y,depth=.004)=>[(-.14-depth)*side,y,center.z+u];
    const ground=(u,v,y=.022)=>[(-.14-v)*side,y,center.z+u];
    function fan(color,site,rx,ry,plane,depth,N=n,seed=0){
      const [x,y]=site,c=plane(x,y,depth);
      const corner=j=>{
        const k=j%N,a=k/N*Math.PI*2,r=.70+(k*41+seed*23)%37/100;
        return plane(x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),depth);
      };
      for(let j=0;j<N;j++){const a=corner(j),b=corner(j+1);out(color,c,a,b,b);}
    }
    function streak(color,chain,w,layer){
      for(let i=1;i<chain.length;i++){
        const [u,y]=chain[i-1],[v,Y]=chain[i],L=Math.hypot(v-u,Y-y)||1;
        const k=w*(.55+(i*17)%29/55),h=w*(.37+((i+1)*17)%29/55);
        const ox=(Y-y)/L,oy=-(v-u)/L;
        out(color,at(u+ox*k,y+oy*k,layer),at(v+ox*h,Y+oy*h,layer),
          at(v-ox*h,Y-oy*h,layer),at(u-ox*k,y-oy*k,layer));
      }
    }
    // Older bruised stone remains even when the cloth is pulled back.
    fan(ink.brown,[-.035,1.092],.274,.16,at,.003,n,1);
    fan(ink.crust,[.042,1.016],.247,.117,at,.004,n,4);
    fan(ink.dark,[-.064,1.118],.131,.092,at,.008,n,2);
    if(q!=="low"){
      const chips=[[-.207,1.144,.051,.019],[-.230,1.117,.044,.012],
        [-.156,1.188,.047,.011],[.064,1.183,.098,.019],[.167,1.159,.058,.018],
        [.232,1.122,.046,.009],[.209,1.089,.057,.021],[.134,1.050,.064,.008]];
      chips.forEach(([u,y,rx,ry],i)=>fan(i%3?ink.crust:ink.brown,[u,y],rx,ry,at,.006,8,i));
      const scraped=[[.104,1.148,.205,1.161],[-.266,1.115,-.151,1.137],[.15,1.091,.247,1.113]];
      for(const [u,y,v,Y] of scraped)streak(ink.brown,[[u,y],[.52*(u+v),y-.009],[v,Y]],.007,.007);
    }
    const drips=[[-.18,1.037,.57],[-.109,1.09,.23],[-.044,1.036,.036],[.053,1.047,.111],[.121,.995,.58],[.194,.96,.74]];
    for(let i=0;i<drips.length;i++){
      const [x,y,end]=drips[i],s=(y-end);
      streak(i%2?ink.wet:ink.dark,[[x,y],[x-.017,y-s*.18],[x-.009,y-s*.45],
        [x-.022,y-s*.78],[x-.011,end]],.008+(i%3)*.005,.009+i*.0002);
      fan(ink.wet,[x-.013,end+.012],.012+(i%2)*.009,.021,at,.012,6,i);
    }
    fan(ink.dark,[-.034,.177],.115,.149,ground,.023,n,1);
    fan(ink.wet,[.023,.226],.084,.116,ground,.024,n,2);
    fan(ink.brown,[-.061,.069],.154,.051,ground,.023,n,3);
    // Dragged residue thins across the tile joints, rather than
    // ending in a perfect oval. Separate flakes catch the lamp.
    const dragged=[[-.092,.117,.072],[-.043,.224,.062],[.007,.332,.040],
      [.077,.426,.048],[.089,.521,.029],[.131,.596,.007]];
    for(let j=1;j<dragged.length;j++){
      const [u,d,w]=dragged[j-1],[v,D,W]=dragged[j],a=.027+j*.00015;
      out(j===1?ink.wet:ink.crust,ground(u-w,d,a),ground(v-W,D,a),
        ground(v+W,D,a),ground(u+w,d,a));
      if(q!=="low"&&j<4){
        out(ink.shine,ground(u-w*.46,d+.034,a+.0017),ground(v-W*.55,D-.022,a+.0017),
          ground(v-W*.40,D-.024,a+.0017),ground(u-w*.31,d+.035,a+.0017));
      }
    }
    // The old keeper bracket is bolted behind both cloth positions.
    const bar=(color,depth,x,y,X,Y)=>out(color,at(x,y,depth),at(X,y,depth),at(X,Y,depth),at(x,Y,depth));
    bar(ink.iron,.026,-.102,1.135,.118,1.183);
    bar(ink.brass,.031,-.098,1.171,.113,1.183);
    for(const k of [-.074,.090])fan(ink.dark,[k,1.153],.016,.015,at,.034,7);
    if(lifted){
      const c=q==="low"?ink.cloth:ink.lint;
      out(ink.dark,at(-.019,1.116,.039),at(.046,1.102,.047),at(.078,1.155,.059),at(-.011,1.175,.043));
      out(ink.brass,at(-.014,1.124,.047),at(.042,1.110,.053),at(.070,1.151,.065),at(-.007,1.161,.050));
      out(c,at(-.090,1.151,.038),at(.035,1.181,.044),at(.011,1.240,.052),at(-.097,1.212,.046));
    }else{
      out(ink.dark,at(-.112,1.171,.035),at(.051,1.180,.040),at(.088,1.015,.043),at(-.047,.972,.051));
      out(ink.cloth,at(-.100,1.168,.038),at(.041,1.176,.044),at(.074,1.031,.048),at(-.046,1.000,.060));
      out(ink.wet,at(-.046,1.027,.057),at(.062,1.036,.047),at(.076,1.013,.052),at(-.042,.977,.061));
    }
    if(q!=="low"){
      const d=q==="high"?57:18;
      for(let i=0;i<d;i++){
        const u=((i*43+17)%89-46)*.0049,y=.24+((i*37+7)%79)*.0101;
        const r=.0021+i%5*.00096;
        fan(i%5?ink.brown:ink.wet,[u,y],r*(.8+i%3*.35),r,at,.014+(i%3)*.0001,5,i);
      }
      for(const [x,a,b]of [[-.051,.095,.167],[.037,.39,.43],[-.202,.824,.858]])
        streak(ink.shine,[[x,a],[x+.003,b]],.003,.015);
      if(!lifted)for(let i=0;i<(q==="high"?13:5);i++){
        const x=-.076+i*.0086,y=1.085-i*.0038;
        streak(i%2?ink.lint:ink.crust,[[x,1.159],[x+.015,y]],.002,.065);
      }
      if(q==="high")for(let i=0;i<12;i++){
        const u=(i*19%31-17)*.0104,dist=.14+(i*17%37)*.008;
        fan(i%4?ink.wet:ink.shine,[u,dist],.004+i%3*.002,.009,ground,.026,6,i);
      }
    }
  }
  return {mark,build,label,note};
})(GlassOptics);
