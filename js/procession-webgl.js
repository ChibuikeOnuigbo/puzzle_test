"use strict";
// Optional perspective renderer. The clue geometry and visible-room decisions
// stay in ProcessionGeometry, not in a second game state or an iframe.
const ProcessionWebGL=(()=>{
  function open(canvas,geometry){
    let gl;
    try{gl=canvas.getContext("webgl",{alpha:true,antialias:false,preserveDrawingBuffer:true});}
    catch{return null;}
    if(!gl)return null;
    let p,v,f,position,color,sig=null;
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
        varying highp vec3 w; varying vec3 base;
        void main(){
          vec3 d=aPoint-eye; float n=dot(d,forward);
          gl_Position=vec4(dot(d,right)*(750./640.),dot(d,up)*(750./360.)+n*(26./360.),n*1.034-.80,n);
          w=aPoint; base=aColor;
        }`);
      f=shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        varying highp vec3 w; varying vec3 base;
        float hash(vec2 q){return fract(sin(dot(q,vec2(45.23,76.19)))*4315.73);}
        void main(){
          vec2 grain=floor((w.xz+vec2(w.y*1.25,w.y*.5))*29.);
          float n=hash(grain)*.14-.04;
          float wash=clamp(1.14-length(w-vec3(-3.,3.,-3.))*.041,.56,1.);
          gl_FragColor=vec4(base*(wash+n),1.);
        }`);
      p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error("Program unavailable");
      position=gl.createBuffer();color=gl.createBuffer();
      gl.useProgram(p);
      for(const [key,value] of Object.entries(geometry.camera))gl.uniform3fv(gl.getUniformLocation(p,key),value);
      gl.enable(gl.DEPTH_TEST);
    }catch{close();return null;}
    function draw(state){
      if(!p||gl.isContextLost())return false;
      const next=[state.shifted,state.loadedSide,state.tension,canvas.width,canvas.height].join(":");
      if(next===sig)return true;
      const mesh=geometry.triangles(state), count=mesh.points.length/3;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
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
