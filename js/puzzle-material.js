/* Original painted puzzle materials keep readable SVG hit targets separate. */
const PuzzleMaterial=(()=>{
  const cache=new WeakMap();
  function inlay(asset,x,y,w,h,quality=Settings.get("quality")) {
    const level=quality==="low"?"low":"high", tier=asset[level];
    if(!cache.has(tier)){
      const paths=tier.palette.map(()=>"");
      tier.rows.forEach((row,i)=>{
        for(let start=0;start<row.length;){
          let end=start+1;
          while(end<row.length&&row[end]===row[start])end++;
          paths[parseInt(row[start],32)]+=`M${start} ${i}h${end-start}v1H${start}Z`;
          start=end;
        }
      });
      cache.set(tier,paths.map((d,i)=>d?`<path d="${d}" fill="${tier.palette[i]}"/>`:"").join(""));
    }
    return `<g transform="translate(${x} ${y}) scale(${w/tier.rows[0].length} ${h/tier.rows.length})" data-puzzle-material="${level}" shape-rendering="crispEdges" aria-hidden="true" pointer-events="none">${cache.get(tier)}</g>`;
  }
  return {inlay};
})();
