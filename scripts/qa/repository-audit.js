"use strict";

// Audit checked-in content without loading an app, executing uploads, or
// following external URLs. Browser behavior is tested by the other harnesses.
const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const {JSDOM}=require("jsdom");
const sharp=require("sharp");
const root=path.resolve(__dirname,"../..");
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
const files=git("ls-files","-z").split("\0").filter(Boolean);
const errors=[], counts={}, checked={scripts:0,structured:0,html:0,raster:0,media:0,svg:0,localRefs:0,totalBytes:0};
const tracked=new Set(files);
const unresolved=new Set(), largest=[];
const ext=name=>path.extname(name).toLowerCase();
const fail=(file,message)=>errors.push({file,issue:message});
function reference(file,value){
  if(!value||/^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)||/[{}]/.test(value))return;
  const raw=value.split(/[?#]/)[0];
  if(!raw)return;
  let decoded;
  try{decoded=decodeURIComponent(raw);}catch{fail(file,"Malformed local URL");return;}
  const dest=path.posix.normalize(decoded[0]==="/"?decoded.slice(1):path.posix.join(path.posix.dirname(file),decoded));
  const candidates=[dest,path.posix.join(dest,"index.html")];
  checked.localRefs++;
  if(!candidates.some(x=>tracked.has(x)))unresolved.add(file+" → "+dest);
}
const issue=e=>String(e.stderr||e.message).split("\n").find(l=>/(Error|SyntaxError|parse error|invalid)/i.test(l))?.trim()||"Validation failed";
async function main(){
  const python=process.env.HOUSE17_PYTHON||"python3";
  for(const [command,flag] of [[python,"--version"],["ffprobe","-version"]]){
    try{execFileSync(command,[flag],{stdio:"ignore"});}
    catch{throw Error("Repository audit requires "+command+" on PATH.");}
  }
  for(const file of files){
    const type=ext(file)||"(no extension)";
    counts[type]=(counts[type]||0)+1;
    try{
      const full=path.join(root,file);
      const stat=fs.lstatSync(full);
      if(!stat.isFile()){fail(file,"Not a regular tracked file");continue;}
      checked.totalBytes+=stat.size;largest.push({path:file,bytes:stat.size});
      const b=fs.readFileSync(full);
      if([".js",".mjs",".cjs"].includes(type)){
        execFileSync(process.execPath,["--check",full],{stdio:["ignore","pipe","pipe"]});checked.scripts++;
        if(file==="game_walk/playlist.js"){
          const payload=/^const HOUSE17_VIDEO = ([\s\S]+);\s*$/.exec(b.toString("utf8"));
          if(!payload)fail(file,"Walkthrough playlist is not a data object");
          else for(const clip of JSON.parse(payload[1]).clips){
            if(!/^[\w.-]+[.]mp4$/.test(clip.filename||""))fail(file,"Invalid local clip filename");
            else reference(file,"videos/"+clip.filename);
          }
        }
      }else if(type===".py"){
        // AST parse does not run generators or create bytecode.
        execFileSync(python,["-c","import ast,sys,tokenize; p=sys.argv[1]; ast.parse(tokenize.open(p).read(),filename=p)",full],
          {stdio:["ignore","pipe","pipe"]});checked.scripts++;
      }else if(type===".json"){
        JSON.parse(b.toString("utf8"));checked.structured++;
      }else if(type===".jsonl"){
        for(const [i,line] of b.toString("utf8").split(/\r?\n/).entries()){
          if(!line.trim())continue;
          try{JSON.parse(line);}catch{fail(file,"Invalid JSON on line "+(i+1));}
        }
        checked.structured++;
      }else if(type===".html"){
        const {window}=new JSDOM(b.toString("utf8"));
        // No runScripts/resources: untrusted historical uploads stay inert.
        for(const e of window.document.querySelectorAll("script[src],link[href],img[src],video[src],audio[src],source[src],track[src],iframe[src],a[href],video[poster],object[data]"))
          for(const attr of ["src","href","poster","data"])reference(file,e.getAttribute(attr));
        window.close();checked.html++;
      }else if(type===".css"){
        for(const [,v] of b.toString("utf8").matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi))reference(file,v.trim());
      }else if([".png",".jpg",".jpeg",".webp",".gif"].includes(type)){
        const m=await sharp(b).metadata();
        if(!m.width||!m.height)fail(file,"No valid image dimensions");
        else await sharp(b).resize(16,16,{fit:"inside"}).toBuffer();
        if(type.slice(1).replace(/^jpg$/,"jpeg")!==m.format)fail(file,"Image encoding disagrees with extension");
        checked.raster++;
      }else if(type===".svg"){
        const {window}=new JSDOM(b.toString("utf8"),{contentType:"image/svg+xml"});
        if(window.document.documentElement.localName!=="svg")fail(file,"Expected SVG root");
        window.close();checked.svg++;
      }else if([".mp4",".webm",".ogg",".wav"].includes(type)){
        const raw=execFileSync("ffprobe",["-v","error","-show_entries","format=format_name,duration:stream=codec_type","-of","json",full],
          {encoding:"utf8",stdio:["ignore","pipe","pipe"]});
        const probe=JSON.parse(raw);
        if(!probe.streams?.length||!(Number(probe.format?.duration)>0))fail(file,"Media has no measurable duration or stream");
        if(type===".mp4"&&(!probe.streams?.some(s=>s.codec_type==="video")||!probe.format.format_name.includes("mp4")))fail(file,"Expected MP4 video");
        checked.media++;
      }
    }catch(e){fail(file,issue(e));}
  }
  for(const broken of [...unresolved].sort())fail(broken,"Local HTML/CSS reference does not resolve to a tracked path");
  const summary={commit:git("rev-parse","HEAD"),tree:git("rev-parse","HEAD^{tree}"),workingTreeChanged:!!git("diff","HEAD","--name-only"),tracked:files.length,counts,checked,largest:largest.sort((a,b)=>b.bytes-a.bytes).slice(0,10),errors};
  if(process.env.HOUSE17_AUDIT_OUTPUT)fs.writeFileSync(process.env.HOUSE17_AUDIT_OUTPUT,JSON.stringify(summary,null,2)+"\n");
  console.log(JSON.stringify(summary,null,2));
  if(errors.length)process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
