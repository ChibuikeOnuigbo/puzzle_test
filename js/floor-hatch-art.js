/* Recessed openings share one floor-plane projection. All labels are fixed to steel. */
const FloorHatchArt=(()=>{
  const round=n=>Number(n.toFixed(2));
  const steel=["#121714","#504d3f","#77705b","#262b25"];
  const wood=["#18130f","#504130","#998362","#372b22"];
  // Engraving uses fixed-height stencil geometry, immune to mobile minimum font-size.
  const letters={
    A:"01110100011000111111100011000110001", C:"01111100001000010000100001000001111",
    E:"11111100001000011110100001000011111", F:"11111100001000011110100001000010000",
    I:"11111001000010000100001000010011111", L:"10000100001000010000100001000011111",
    N:"10001110011010110011100011000110001", R:"11110100011000111110101001001010001",
    P:"11110100011000111110100001000010000", Y:"10001100010101000100001000010000100",
    S:"01111100001000001110000010000111110", T:"11111001000010000100001000010000100",
    U:"10001100011000110001100011000101110", W:"10001100011000110101101011101110001"
  };
  function engraving(label,centre,y,height){
    const pitch=height/7, left=centre-label.length*3*pitch;
    const dots=[...label].flatMap((char,j)=>[...(letters[char]||"")].flatMap((on,i)=>{
      if(on!=="1")return [];
      const px=round(left+(j*6+i%5)*pitch),py=round(y-height/2+Math.floor(i/5)*pitch),u=round(pitch*.95);
      return [`M${px} ${py}h${u}v${u}h-${u}z`];
    })).join("");
    return `<path d="${dots}" fill="#171914" aria-hidden="true"/>`;
  }
  function draw({id,x,y,w,h,kind="stair",label="",rail=false,trim="steel",lock="",tone="neutral"}){
    const [dark,body,light,shade]=trim==="wood"?wood:tone==="iron"?["#191713","#584b39","#9b8869","#3b3428"]:steel;
    const high=Settings.get("quality")==="high",med=Settings.get("quality")!=="low";
    const grad="floor-hatch-"+id, bottom=y+h, centre=x+w/2;
    const hw=t=>w*(.285+.215*t);
    const side=(s,t,inset=0)=>round(centre+s*(hw(t)-inset));
    const row=t=>round(y+h*t);
    const quad=(top,base,pad)=>`M${side(-1,top,pad)} ${row(top)}H${side(1,top,pad)}L${side(1,base,pad)} ${row(base)}H${side(-1,base,pad)}Z`;
    const outer=quad(0,1,0), rim=quad(.036,.962,4), inner=quad(.105,.74,9);
    const face=`M${side(-1,.74,9)} ${row(.74)}H${side(1,.74,9)}L${side(1,.963,5)} ${row(.963)}H${side(-1,.963,5)}Z`;
    const rivet=(cx,cy,r=1.6)=>`<circle cx="${cx}" cy="${cy}" r="${r+1}" fill="${dark}"/><circle cx="${cx-.3}" cy="${cy-.4}" r="${r}" fill="${light}"/>`;
    const plateW=Math.min(w*.49,95), pl=centre-plateW/2, plateY=row(.855),plateH=Math.min(12, h*.16);
    const plate=label?`<g data-hatch-mounted="label" data-hatch-label="${label}">
      <rect x="${pl}" y="${plateY-plateH*.5}" width="${plateW}" height="${plateH}" rx="1.1" fill="#786646" stroke="#3a3225" stroke-width=".8"/>
      ${rivet(pl+4.5,plateY,1.05)}${rivet(pl+plateW-4.5,plateY,1.05)}
      ${engraving(label,centre,plateY,plateH*.69)}
    </g>`:"";
    const stairs=Array.from({length:6},(_,i)=>{
      const a=.19+.54*(i/6)**1.65,b=.19+.54*((i+1)/6)**1.65;
      const ramp=quad(a,b,16+(5-i)*1.4);
      return `<path d="${ramp}" fill="${["#141a15","#222720","#2a2e25","#333428","#403c30","#484235"][i]}"/>
        <path d="M${side(-1,a,16+(5-i)*1.4)} ${row(a)}H${side(1,a,16+(5-i)*1.4)}" fill="none" stroke="${light}" stroke-width="${round(.7+i*.23)}" opacity="${.26+i*.075}"/>`;
    }).join("");
    const grille=Array.from({length:7},(_,i)=>{
      const u=(i-3)/4.2;
      return `<path d="M${round(centre+hw(.12)*u)} ${row(.12)} ${round(centre+hw(.73)*u)} ${row(.73)}" stroke="${body}" stroke-width="4"/><path d="M${round(centre+hw(.12)*u-.75)} ${row(.12)} ${round(centre+hw(.73)*u-.75)} ${row(.73)}" stroke="${light}" stroke-width="1" opacity=".56"/>`;
    }).join("");
    const leaf=`<path d="${inner}" fill="url(#${grad}-rim)"/>
      ${[-.54,-.27,0,.27,.54].map((u,i)=>`<path d="M${round(centre+hw(.105)*u)} ${row(.105)}L${round(centre+hw(.74)*u)} ${row(.74)}" stroke="${i%2?dark:shade}" stroke-width="1.6"/>`).join("")}
      ${[-1,1].map(s=>`<path d="M${centre+s*w*.15-9} ${row(.106)}h18l2 6h-22Z" fill="#55564a" stroke="${dark}" stroke-width="1"/>`).join("")}
      <ellipse cx="${centre}" cy="${row(.65)+1.5}" rx="13" ry="5" fill="${dark}" opacity=".78"/>
      <ellipse cx="${centre}" cy="${row(.65)}" rx="11" ry="4.2" fill="none" stroke="#8b9182" stroke-width="2.6"/>
      <path d="M${centre-4} ${row(.60)}h8v3h-8Z" fill="#51564d"/>
      ${lock?`<g data-hatch-mounted="lock"><path d="M${centre-32} ${row(.34)}h18l2.5 11h-23Z" fill="#292921" stroke="${lock}" stroke-width="1.6"/><circle cx="${centre-23}" cy="${row(.34)+5}" r="1.8" fill="#101411"/></g>`:""}`;
    const rails=rail?[-1,1].map(s=>{
      const a=side(s,.03,1),b=side(s,.88,4);
      return `<path d="M${a} ${row(.03)}v-17L${b} ${row(.88)-20}v20" fill="none" stroke="#191c18" stroke-width="5.5" stroke-linejoin="round"/><path d="M${a+.6} ${row(.03)-17}L${b+.6} ${row(.88)-20}" fill="none" stroke="${light}" stroke-width="1.4" opacity=".86"/>`;
    }).join(""):"";
    return `<g id="v_${id}" data-floor-hatch="${kind}">
      <defs><linearGradient id="${grad}-rim" x2=".12" y2="1"><stop stop-color="${body}"/><stop offset=".4" stop-color="${shade}"/><stop offset="1" stop-color="${body}"/></linearGradient></defs>
      <path d="${outer}" fill="${dark}" stroke="${dark}" stroke-width="6" opacity=".73"/>
      <path d="${rim}" fill="url(#${grad}-rim)" stroke="${light}" stroke-opacity=".57" stroke-width="1.3"/>
      <path d="${inner}" fill="#090e0b" stroke="${dark}" stroke-width="2"/>
      ${kind==="stair"?stairs:kind==="grate"?grille:leaf}
      <path data-hatch-sill d="${face}" fill="${kind==="lid"?body:shade}" stroke="${dark}" stroke-width="1.1"/>
      <path d="M${side(-1,.963,5)} ${row(.963)}H${side(1,.963,5)}" stroke="${light}" stroke-width="1.1" opacity=".7"/>
      ${[-1,1].map(s=>rivet(side(s,.92,12),row(.92))+rivet(side(s,.075,6),row(.075),1.25)).join("")}
      ${med?`<path d="M${side(-1,.86,17)} ${row(.86)}l22 -.5m${round(w*.57)} 3l11 -.4" stroke="${light}" stroke-width=".75" opacity=".48"/>`:""}
      ${high?`<path d="M${side(-1,.10,5)} ${row(.10)}l6 4m-7 5l3 2" stroke="${light}" stroke-width=".9" opacity=".49"/>`:""}
      ${plate}${rails}
    </g>`;
  }
  return {draw};
})();
