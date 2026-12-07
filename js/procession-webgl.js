"use strict";
// Optional perspective renderer. The clue geometry and visible-room decisions
// stay in ProcessionGeometry, not in a second game state or an iframe.
const ProcessionWebGL=(()=>{
  function open(canvas,geometry){
    let gl;
    const quality=typeof Settings!=="undefined"?Settings.get("quality"):"medium";
    try{gl=canvas.getContext("webgl",{alpha:true,antialias:quality!=="low",preserveDrawingBuffer:true});}
    catch{return null;}
    if(!gl)return null;
    const high=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0?"highp":"mediump";
    const trace=quality!=="low"&&typeof geometry.lightBlock==="function";
    let p,v,f,position,color,sig=null,shadeSlots=null;
    function shader(kind,text){
      const s=gl.createShader(kind);
      if(!s)throw Error("Shader unavailable");
      gl.shaderSource(s,text);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error("Shader compilation unavailable");}
      return s;
    }
    function close(){
      if(position)gl.deleteBuffer(position);
      if(color)gl.deleteBuffer(color);
      if(v)gl.deleteShader(v);
      if(f)gl.deleteShader(f);
      if(p)gl.deleteProgram(p);
      position=color=v=f=p=null;
    }
    try{
      v=shader(gl.VERTEX_SHADER,`
        attribute vec3 aPoint; attribute vec3 aColor;
        uniform vec3 eye; uniform vec3 right; uniform vec3 up; uniform vec3 forward;
        varying ${high} vec3 w; varying ${high} vec3 base;
        void main(){
          vec3 d=aPoint-eye; float n=dot(d,forward);
          gl_Position=vec4(dot(d,right)*(750./640.),dot(d,up)*(750./360.)+n*(26./360.),n*1.034-.80,n);
          w=aPoint; base=aColor;
        }`);
      f=shader(gl.FRAGMENT_SHADER,`
        precision ${high} float;
        varying ${high} vec3 w; varying ${high} vec3 base;
        ${trace?`uniform bool shadeOn;
        uniform vec3 boxLo,boxHi;
        float directShadow(vec3 light){
          if(!shadeOn)return 0.;
          vec3 d=w-light;
          bvec3 parallel=lessThan(abs(d),vec3(.001));
          if((parallel.x&&(light.x<boxLo.x||light.x>boxHi.x))||
             (parallel.y&&(light.y<boxLo.y||light.y>boxHi.y))||
             (parallel.z&&(light.z<boxLo.z||light.z>boxHi.z)))return 0.;
          vec3 inv=mix(vec3(-1.),vec3(1.),step(0.,d))/max(abs(d),vec3(.001));
          vec3 v0=(boxLo-light)*inv,v1=(boxHi-light)*inv,a=min(v0,v1),b=max(v0,v1);
          if(parallel.x){a.x=-2.;b.x=2.;}
          if(parallel.y){a.y=-2.;b.y=2.;}
          if(parallel.z){a.z=-2.;b.z=2.;}
          return step(max(.01,max(a.x,max(a.y,a.z))),min(.975,min(b.x,min(b.y,b.z))));
        }`:""}
        void main(){
          float n=.025*sin(w.x*2.8+w.y*.86)*sin(w.z*1.9)+.016*cos(w.z*3.5+w.x*.27);
          float shade=0.;
          ${trace?`vec3 light=vec3(-3.,3.,-3.),du=vec3(.045,.019,.026);
            shade=${quality==="high"?"directShadow(light)*.5+directShadow(light-du)*.25+directShadow(light+du)*.25":"directShadow(light)"};`:""}
          float wash=clamp(1.14-length(w-vec3(-3.,3.,-3.))*.041,.56,1.);
          gl_FragColor=vec4(base*(wash+n)*(1.-.32*shade),1.);
        }`);
      p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error("Program unavailable");
      position=gl.createBuffer();color=gl.createBuffer();
      gl.useProgram(p);
      if(trace)shadeSlots=["shadeOn","boxLo","boxHi"].map(n=>gl.getUniformLocation(p,n));
      for(const [key,value] of Object.entries(geometry.camera))gl.uniform3fv(gl.getUniformLocation(p,key),value);
      gl.enable(gl.DEPTH_TEST);
    }catch{close();return null;}
    function draw(state){
      if(!p||gl.isContextLost())return false;
      const next=[state.shifted,state.released,state.loadedSide,state.tension,canvas.width,canvas.height].join(":");
      if(next===sig)return true;
      const mesh=geometry.triangles(state), count=mesh.points.length/3;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      if(shadeSlots){
        const box=geometry.lightBlock(state);
        gl.uniform1i(shadeSlots[0],box?1:0);
        if(box){gl.uniform3fv(shadeSlots[1],box.lo);gl.uniform3fv(shadeSlots[2],box.hi);}
      }
      const init=(name,buffer,data)=>{
        const a=gl.getAttribLocation(p,name);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(a);
      };
      init("aPoint",position,mesh.points);init("aColor",color,mesh.colors);
      gl.drawArrays(gl.TRIANGLES,0,count);
      sig=next;return gl.getError()===gl.NO_ERROR;
    }
    return {draw,close};
  }
  return {open};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ProcessionWebGL;
