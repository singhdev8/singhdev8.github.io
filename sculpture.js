// A knotted bundle of light. WebGL adds up the points at full frame rate; a 2D canvas is the fallback.
(()=>{
const canvas=document.querySelector('#sculpture'),control=document.querySelector('#motion')
const {sin,cos,PI,pow,sqrt}=Math, tau=PI*2
let seed=498
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const data=[]
function add(x,y,z,v){data.push(x,y,z,v)}
function at(t){return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.17*sin(3*t)]}
function unit([x,y,z]){const len=Math.hypot(x,y,z);return [x/len,y/len,z/len]}
function cross([x,y,z],[a,b,c]){return [y*c-z*b,z*a-x*c,x*b-y*a]}
const frames=[]
const steps=1760
for(let i=0;i<steps;i++){
 const t=i*tau/steps,p=at(t),q=at(t+.001),v=unit(q.map((n,j)=>n-p[j]))
 const b=unit(cross(v,[0,0,1])),n=cross(b,v)
 frames.push([t,p,b,n])
}
for(let j=0;j<128;j++){
 const theta=j*tau/128+.014*rand(),w=rand(),loose=j%11===0
 const r=loose?1+rand()*.42:.92+rand()*.08,bright=loose?.28:.32+pow(w,3)*1.25
 for(let i=0;i<steps;i++){
  const [t,p,b,n]=frames[i]
  const a=theta+t*2+.55*sin(t*3+.8)+.2*cos(5*t+theta)
  const width=r*(.82+.12*cos(t*3+.5)+.08*sin(t*5+theta))
  let u=width*cos(a),v=width*sin(a)
  const l=(.22+.78*pow(.5+.5*sin(theta*4+t*2),1.4))*bright
  const x=p[0]+u*b[0]+v*n[0],y=p[1]+u*b[1]+v*n[1],z=p[2]+u*b[2]+v*n[2]
  add(x,y,z,l*(rand()*.64+.68))
  if(rand()<.115){
   const g=pow(rand(),3)*.42+.01
   add(x+g*(rand()-.5),y+g*(rand()-.5),z+g*(rand()-.5),pow(rand(),3)*2.7)
  }
 }
}
for(let j=0;j<3600;j++){
 let [x,y,z]=at(tau*rand()),g=.2+rand()*2
 add(x+g*(rand()*2-1),y+g*(rand()*2-1),z+g*(rand()*2-1),pow(rand(),4)*1.9)
}
const pts=Float32Array.from(data)
data.length=0
const still=matchMedia('(prefers-reduced-motion: reduce)')
let size=0,playing=!still.matches,visible=false,handle=0,time=0,last=0,ax=0,ay=0,sx=0,sy=0,pointer=null
const angles=()=>[ax+.19+.19*sin(time*.33),ay-.23+.32*sin(time*.21),-.34+.045*time]

function webgl(){
 const probe=document.createElement('canvas').getContext('webgl2')
 if(!probe||!probe.getExtension('EXT_color_buffer_float'))return null
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'})
 if(!gl)return null
 gl.getExtension('EXT_color_buffer_float')
 function program(vs,fs){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);gl.attachShader(p,s)
  }
  gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)?p:null
 }
 let points,tone,cloud,empty,texture,target,u={}
 function build(){
  points=program(`layout(location=0) in vec4 p;uniform vec3 turn;uniform float size,gain;out float v;
   void main(){
    float a=cos(turn.x),b=sin(turn.x),c=cos(turn.y),d=sin(turn.y),e=cos(turn.z),f=sin(turn.z);
    float r=c*p.x+d*p.z,s=c*p.z-d*p.x,q=a*p.y-b*s,depth=b*p.y+a*s,fac=1.+depth*.27;
    v=p.w*fac*fac*gain;
    gl_Position=vec4(vec2(e*r-f*q,-(f*r+e*q))*2./8.94,0,1);gl_PointSize=2.;
   }`,`in float v;out vec4 o;void main(){vec2 d=1.-abs(gl_PointCoord-.5)*2.;o=vec4(v*max(d.x,0.)*max(d.y,0.),0,0,1);}`)
  tone=program(`void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);}`,
   `uniform sampler2D light;out vec4 o;void main(){
    float l=min(texelFetch(light,ivec2(gl_FragCoord.xy),0).r,25.6),a=1.-exp(-1.7*l);
    o=vec4(vec3(255.,53.+202.*(1.-exp(-.23*l)),8.+242.*(1.-exp(-.115*l)))/255.*a,a);
   }`)
  if(!points||!tone)return false
  cloud=gl.createVertexArray();gl.bindVertexArray(cloud)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,pts,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
  empty=gl.createVertexArray();target=gl.createFramebuffer()
  u={turn:gl.getUniformLocation(points,'turn'),gain:gl.getUniformLocation(points,'gain')}
  return true
 }
 if(!build())return null
 function resize(){
  if(texture)gl.deleteTexture(texture)
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,size,size)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
 }
 function render(){
  if(gl.isContextLost())return
  gl.viewport(0,0,size,size)
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  gl.useProgram(points);gl.uniform3f(u.turn,...angles());gl.uniform1f(u.gain,355*size/1010/160)
  gl.bindVertexArray(cloud);gl.drawArrays(gl.POINTS,0,pts.length/4)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(tone);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{texture=null;if(build()){resize();render()}})
 return {resize,render,pause:0}
}

function flat(){
 const ctx=canvas.getContext('2d')
 let frame,light,out,scale
 const lut=new Uint32Array(4096)
 for(let i=0;i<lut.length;i++){
  const l=i/160,a=Math.min(255,Math.round(255*(1-Math.exp(-1.7*l))))
  const g=Math.round(53+202*(1-Math.exp(-.23*l))),b=Math.round(8+242*(1-Math.exp(-.115*l)))
  lut[i]=(a<<24)|(b<<16)|(g<<8)|255
 }
 function resize(){
  scale=size/8.94;frame=ctx.createImageData(size,size)
  light=new Float32Array(size*size);out=new Uint32Array(frame.data.buffer)
 }
 function render(){
  const [pitch,yaw,roll]=angles()
  const a=cos(pitch),b=sin(pitch),c=cos(yaw),d=sin(yaw)
  const m=scale*cos(roll),n=scale*sin(roll),h=size/2,s=size,k=355*size/1010
  light.fill(0)
  for(let j=0;j<pts.length;j+=4){
   const x=pts[j],y=pts[j+1],z=pts[j+2]
   const r=c*x+d*z,q=c*z-d*x,v=a*y-b*q,depth=b*y+a*q
   const px=h+(m*r-n*v),py=h+(n*r+m*v)
   if(px<1||px>=s-1||py<1||py>=s-1)continue
   const ix=px|0,iy=py|0,dx=px-ix,dy=py-iy,o=iy*s+ix
   const fac=1+depth*.27,val=pts[j+3]*fac*fac*k,left=val*(1-dx),right=val*dx
   light[o]+=left*(1-dy);light[o+1]+=right*(1-dy);light[o+s]+=left*dy;light[o+s+1]+=right*dy
  }
  for(let i=0;i<light.length;i++)out[i]=lut[Math.min(light[i]|0,4095)]
  ctx.putImageData(frame,0,0)
 }
 return {resize,render,pause:38}
}

const view=webgl()||flat()
function resize(){
 const want=Math.max(1,Math.min(1240,Math.round(canvas.clientWidth*Math.min(2,Math.max(1.65,devicePixelRatio||1)))))
 if(want!==size){size=canvas.width=canvas.height=want;view.resize()}
 view.render()
}
const coasting=()=>Math.abs(sx)+Math.abs(sy)>.002
function tick(now){
 handle=0
 if(!visible||pointer||!(playing||coasting()))return
 if(now-last>=view.pause){
  const dt=Math.min(.07,(now-last)/1000);last=now
  if(playing)time+=dt
  ax+=sx*dt;ay+=sy*dt;const slow=Math.exp(-2.6*dt);sx*=slow;sy*=slow
  view.render()
 }
 handle=requestAnimationFrame(tick)
}
function run(){if(!handle&&visible&&(playing||coasting())){last=performance.now();handle=requestAnimationFrame(tick)}}
function update(){
 control.setAttribute('aria-label',playing?'Pause rotation':'Play rotation')
 control.title=control.getAttribute('aria-label')
 control.querySelector('path').setAttribute('d',playing?'M8 6v12M16 6v12':'M7 5l11 7-11 7Z')
 run()
}
control.onclick=()=>{playing=!playing;if(!playing)sx=sy=0;update()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,e.timeStamp];sx=sy=0}
canvas.onpointermove=e=>{
 if(!pointer)return
 const dx=(e.clientX-pointer[0])*.009,dy=-(e.clientY-pointer[1])*.009,dt=Math.max(8,e.timeStamp-pointer[2])/1000
 ax+=dy;ay+=dx;sx=.6*sx+.4*dy/dt;sy=.6*sy+.4*dx/dt
 pointer=[e.clientX,e.clientY,e.timeStamp];view.render()
}
canvas.onlostpointercapture=e=>{
 if(!pointer)return
 const cap=v=>Math.max(-4,Math.min(4,v))
 if(still.matches||e.timeStamp-pointer[2]>90)sx=sy=0
 sx=cap(sx);sy=cap(sy);pointer=null;run()
}
canvas.onkeydown=e=>{
 if(e.key===' '){control.click();e.preventDefault();return}
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 ax+=e.key==='ArrowUp'?.16:e.key==='ArrowDown'?-.16:0
 ay+=e.key==='ArrowLeft'?-.16:e.key==='ArrowRight'?.16:0;view.render()
}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(canvas)
resize();update()
})()
