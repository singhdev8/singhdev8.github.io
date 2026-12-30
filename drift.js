// Slow light over the research photos: gas rising, air over a car, water downstream.
(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)')
const FIELD='j5CIfHd/fVFtlpudnZyXk5OSjZGMio2Mh4mSlYiJjY2RNUFhcnd6fX11dXx6cVtre4B+fX57cXFxc3V3dHN2d4yQiYJ/g4OAipGYn52blpOSkY6Oi4qMioaIi46LioqIi1d1dHJ0dnp9fHyCgXx0bXV8fn59eHF0dnh4eXd2eXmJkJePhIKBgoqSlZmSj5CSjo6NjY6OjIyIhYSJkJKMhYOBfXZyc3V7foKChYmPh25udXl3cGdrc3h6eXl5eHt7lZudkIB7e3t+iI6LioWIi4mLi4yQko6KhIF/gpShmIaBf3x5dnd6fX1/gICBhoBzcHJxZV1eZmxzdnd5fX9+e5qblod7en6AgYaJh4eIiYaHiouMkJKPiXt8fX2DkYd3eH2AgoF+eHJyeX1/fXx6dnN0bVxZX2ZrbnJ1eH2Bf3yQk5R/eoKHiIiJh4WEhIaHhYOHiIuLh4F1dXp5cFhWYW95foB8eHFkYmhic3h6enRycmddXmpzcW1udXh9gX9/hoSEfnt9gIWIh4GCg355eXt8fH2BhISAenV3dWdIRU9mcnRyb2ldTU1aXmxydndzdXNtamxzeHd0dHh5gIN8f4KBhIeGhYKEhoV/e3ZzcnR3e35/goWIiYaBfnpwX1JVaXB1dHFqYlpeYWRqbG1bZnBydXV0eICDgn9/gIKAeXmCgoeMjIiEg4F/eHNvbW5ydXqAg4KDh4qIg398dm5ra21zd3h1bW9va2ZhXWJiOUdtdHt5eX+EhoSChIaEgXx7gIOJkI+Ig4KBfXh0cGxqbnR5f4KBgIF9dXJ3fHt3cWttc3JqaW1wcG9lUUVKgjKTk5aTj42LiIaHhoeIhoWDgnp5fYiMh4OBfXh2dHJubHB3eXp4eHhzamVmcXh2cGtoa2tnZGZqam59gUGImJl+mZKUlZaamZGJi46Pjo6LiYd2cXJ3fX52b2ppbHJ5fH17e3t3c3R2dXN1d3h2cnBxdHFqaGptZWVshZmdnJaZm5aVmJeTOjSRjYyMjo+WkY6Lc3BydHJtZ2VkZml0fYGBfXx5dXNydnl+g4J9eXZ4fHx1bmxtamBhZ2dKNpiXmJaSlppzSjw7jI2Mi4qOmJeRjXRydXVxbGppa2lpcnt/gHhxbmprbXF0e4GDgH56eHt8dG1ramllZGdiVVSUQ1KblJWWkHNFjZmTkJGPkZyfmJF0c3RuaGlsb29oZm52c2VbXmBaXWJjYXF7fHp4cGtvdXBpYmNpaWlpZmBia007mpSQk5iZmJucnZaWlpefZZ6ZdHJpXVplbXFwamZpa2ZaVFROQE5hY19rdGVeZGRkaGxlVE9hb2xsb3Bta2dhf5iak5acnJWYn1ybmJOWnZ2cl3BsZGFhaG1xb2ttb29qY1xXTEJSaHBzd3hvaGhkXls/OTo0QmxwdXd3c29rZ3ucTC+aoaGYlJyel5STl5SWmpRraGZma25xcGtobHByb2ljYF5cYnJ7enl5dmxeWE1BnjA4Mj9fbXR1dXNxcXaImpySoYafmZKTlpWUl5eDRZGOaGVnbHR3d3FrZGVscXJwbWpfWWBxeXh2d3VqXFlNPkBDSENFTV1lZnp6fYqQk5WanZ6dnJaQjo+QkpOTkY+Ni21scnl9fXt1bWJeaHB4fXx0aVxgc3Vzdnh2cGlla19gXFpfS0NKRoGZk5GUmp2ZmJqalpOSkI6OjY6NjYyMjIt2dnl7fn9+eXNwdnt4foKAfHZwdXp6d3l8fHp4dXJuamdsbV5RTEOalZCQlEYyMZ6blpKQkJGSlpaTj4yLi4yLdXZ5ent8fHp4fIWEgICBgH99e3t8fHx8fX5+fXl2dHBwcW9oWUA6mZKQkZI8Ojadmk6KkJGRk5uhnpyXkI2MjHNyb2xvcnR1dnmChoR8eHh5eHp8e3h1cnN3e3t3dXBucHFxa05ioaGdlo9kTE6XmJqQdImVlJOZn58qL5mRkI9oYmFiaG9ydHZtcHtza2tucXR8e3RvamJmb29oaGdgZXByb2JenqKfmXd0WFmAmp2hnoVzkpyamJmcKS+clZGOXlpaXmJob29rZ3FqXmJjaGlve3JkYFpQU15bWV9ZQjuNjYZ5iJE/jnZkYltkk56io54zLTihnpeWmZyclpOPjV5bWVxfX2ZmZ2dlXFxiYmRgW2BeWFJNTFdiYl9eSzkyl5ycloJtYW1ubWhiZ5eenY8qjZuRoJ+XlZOVlZOSj41jYWFfYGVnZ2dmZWFfYGFhX1lRTVJMUV5pa2hkWEM2LZ+emIpzb25xcnBsVUaIQDAtmJqam5qfnJSRlJOTkpCPbGlmZGdpaWRgYWxpX1tcXVtTTEBKT15rbmxoYlRHNixqknRrbG1wdHRnUkZMdUkxj5iYmZuZm52Zl5mVlpSSkG9samppaWRXVWNsZl1XVldOSEpKUVhibGpjZmVcV1NJPmNlZW1tdoCAakY8V3R4k5ORl5iYlpaanpqViZCVk45xbmlmZGVaTFdsaWRfWlZWUU9WWVtdYmhlaG5sZWJnZWVrZ2Nrb3J9fnhfUmdqZ0mIlJubl5aUkpSZk4iYn5iIbWhiX1taVE1qcV5YWVhZX1tZXmBgYGNqbm9wbWdmaGptbWhiY2VjbHBmY19SRTxIY5aen5uZlZKVnJ2VL6KelmNgXVxYU1FUX2BUT09UW2FeWl1gYWRjaW9xbmdkZGdqbm5XSU9PVmFmYl9TOTU0PT+YmZqSmJKSl54tKimfnqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAABQ6UzV6miVVEh0nNE1k0/68cpT1///tAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMbVn+UeW9rurSsva642ue60Pr+3YBONAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAALhsAAAAQGGa4biIGCCswYaWCrf/r+P///2s8PSoCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQUAAAAAAAAAAADT0MC7sYdGFwcYIjMeEBc8vMey3fr//7hKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFMzsyaBgGQ4KZsnAwv/////+/////+Q/AAAAAAASAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJvECwAAAApqktI+AH7P7v////////9IDAAAUwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgzTAgAABiB60qW7HASr//////////9tX24tBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB5AWnRzYQkAAAAAAAAAkggXnrfq1LuWkTbO///////1yeKtiDoaHyYdGCcBAAAAAAAACQAAAAAAAAAAAAAtnZE+CgshPUdcZlArEA44uqKt///Wm6eYgsf//////+Gz//AFAAAAAAAAAAAABB8hKyEAAAAAHBkYDQsKE1OkrQ8AAAAAAAAAAAB22sGdsKzN5T8AAAGS/v////////9SN//zXgAAAAAAAAAAAAAAAAAAAAAAAAAABBs8U2Y+EAAAAAAAAAAAAAACpXUAAABQfwAAAACW/////////////4ozZ6GjBQAAAAAAAAAAAAAAAAAAAAAAAAAABRgAAAAAAAAAAAAACFWq4pNCSnB6NQAAADO73un//8G1///////7PyIARbkkAAAAAAAAAAAAAAAAAAAAAAAAIEUAIVY/IAkcQVmAmrS7vrWWUTxHXX97bXZ6csv//2EWQrbN///////lLB+wYQAAAAAAAAAAAAAAAAAAAAAART4rO2ILAAAAE2q4zNR9WF1tZnKJkZF5iJ+Poeb//3UII0uNnIiEt/////+rg0gAAAAAAAAAAAAAAAAAAAYyRgAABiYAAAAAAC6eWcyTAwseAAAAAAAAQYeZvP//3wwDQoCVk281ajv6/v///9d9PAAAAAAAAAAAAAAAAAAUUwAAAAAAAAAAAABiZh1VIQAcAAAAAAAAJIH1/////2lcjot6YiRKmSUAD51jcf/9zoFsAAAAAAAAAAAAAAAATBgAAAAAAAAAAAAp5AUAOzEXAAAAAAAYRqH6xP////+8sMGwfomUVAEAAAAfNAA7/7S6uCYAAAAAAAAAAAAMTQAAAAAAAAAAABh+xhIAHytlKyEtVXRnerLC6UOk/v////92JjMPAAAAAAAAAC8AAJv/vpKrXAQAAAAAAAAQKwAAAAAAAAAASr9aEwkHLUmmUAsWExAtERe3pp1vSqP///9oACQAAAAAAAAAAAAAIwAAcNH07cyBMgAAAAAAAAAAAAAAAAAFWOsAAjQRHR5ppQAAABhDQYLLolcXWVb/////ZwwtDgAAAAAAAAAAAAAIAAALTYy14+ilQwAAAAAAKUltbm18zf/lf7nnvp6tu2xagaHM6ryENBM7Wuj/////7j0pABYLAAAAAAAAAAAAAAAAAAABNjkiYLnLnlJ2ZkcwP4rAx52Xuf3////////////////////////////+qS8AIgAAAwkACQAAAAAAAAAAAAAAAA8HIgAAHUlyAAAADYvZqmNkYIuz4fn//////////////q9sUVaw+NxgAAAAABYhAAAAAAAAAAAAAAAAAAAAAAAACxkQAAAEGgAAJLCrhVJMXHiYu934////8/D///W5pSIAAACRzHcAAAAAAAAAFwYACAAAAAAAAAAAAAAAAAAAAAAATwAAAAAABqXNiRkcNj5oiKvb///0x6mltsCkoG8AAABXjxtqAAAAAAAAABIkFC8hAAAAAAAAAAAAAAAAAAAAAAhBBgAAA3Wl41kMFyVLZYHF//7/6M5/iZDPYpkvAAAhcQYAXiAAAAAAAAAKPy8RAAAAAAAAAAAAAAAAAAAAAAAAABM9NoCfumUAAx9Xd5rN9f////+4ZXeXXGJxDgk3RwcAAEA4AAAAAAsABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA6bilcACkBwh5TE2N3o//+yAG9FYRpxXDMYAAAAAAIdXBcAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQBsGKElxdYC+u7TP7P/5AABhUTU6kgwAAAAAAAAsKDhIDxkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB0eIk9qXlWRx9PLvej9VAAQVWEsqQAAAAAAAAAoXGiLQQsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFG1FlYU9soay+tbu9jgAAV11RogEAAAAAAiQ2YYlzBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGkJcWVRZjKKXpajMqEANSU9IpgcAAAAAJwAATYhdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='
const W=64,H=32,cells=Uint8Array.from(atob(FIELD),c=>c.charCodeAt(0))
const {sin,cos,PI,random,exp,hypot,min,max}=Math
const cell=(x,y)=>min(H-1,max(0,y*H|0))*W+min(W-1,max(0,x*W|0))
// Each scene gives a starting point and a velocity, in photo widths per second.
const scenes={
 kitchen:{count:80,tail:16,life:[3,6],
  start(){const a=random()*PI*2;return [.5+.27*cos(a),.36+.2*sin(a)]},
  flow(x,y,t,s){return [.012*sin(y*9+t*.5+s*6)+.006*sin(x*21-t*.3),-.05-.03*s]},
  shade:(x,y)=>min(1,max(0,y*2.6))},
 ev:{count:110,tail:26,life:[4,8],
  start(){return [random()*1.05-.12,.12+random()*.66]},
  flow(x,y,t,s){
   // Air lifts over the roof line and settles behind the car.
   const u=(x-.47)/.36,over=exp(-u*u)*exp(-Math.pow((y-.3)/.2,2))
   return [.11+.07*s+.07*over,.11*u*over+.004*sin(x*8+t*.4+s*9)]},
  shade(x,y){const inside=hypot((x-.48)/.4,(y-.56)/.24)<1;return inside?.12:1}},
 waste:{count:170,tail:22,life:[4,9],
  start(){for(let k=0;k<14;k++){const x=random(),y=random();if(cells[W*H+cell(x,y)]>random()*255)return [x,y]}return [random(),random()]},
  flow(x,y,t,s){const a=cells[cell(x,y)]/255*PI*2+.18*sin(t*.4+s*20),v=.035+.03*s;return [cos(a)*v,sin(a)*v]},
  shade:(x,y)=>.25+.75*cells[W*H+cell(x,y)]/255}
}
function scene(box){
 const kind=scenes[box.dataset.drift]
 if(!kind)return
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.setAttribute('aria-hidden','true');box.append(canvas)
 let w=0,h=0,visible=false,handle=0,last=0,t=random()*50
 const birth=p=>{
  const [x,y]=kind.start();p.x=x;p.y=y;p.s=random();p.age=0
  p.life=kind.life[0]+random()*(kind.life[1]-kind.life[0]);p.path=[]
  return p
 }
 const bits=Array.from({length:kind.count},()=>{const p=birth({});p.age=random()*p.life;return p})
 const bands=5
 function step(dt){
  t+=dt
  for(const p of bits){
   p.age+=dt
   if(p.age>p.life||p.x>1.08||p.x<-.15||p.y<-.05||p.y>1.05)birth(p)
   const [vx,vy]=kind.flow(p.x,p.y,t,p.s)
   p.path.push(p.x,p.y);if(p.path.length>kind.tail*2)p.path.splice(0,2)
   p.x+=vx*dt;p.y+=vy*dt*2.05
  }
 }
 function draw(){
  ctx.clearRect(0,0,w,h);ctx.lineCap='round'
  for(const p of bits){
   const n=p.path.length/2;if(n<3)continue
   const fade=sin(PI*min(1,p.age/p.life))*kind.shade(p.x,p.y)
   if(fade<.03)continue
   for(let b=0;b<bands;b++){
    const from=n*b/bands|0,to=min(n-1,n*(b+1)/bands|0);if(to<=from)continue
    ctx.beginPath();ctx.moveTo(p.path[from*2]*w,p.path[from*2+1]*h)
    for(let i=from+1;i<=to;i++)ctx.lineTo(p.path[i*2]*w,p.path[i*2+1]*h)
    ctx.strokeStyle=`rgba(255,${150+70*b/bands|0},${95+95*b/bands|0},${fade*(b+1)/bands*.62})`
    ctx.lineWidth=(.5+.7*p.s*(b+1)/bands)*w/560;ctx.stroke()
   }
  }
 }
 function tick(now){
  handle=0;if(!visible||still.matches)return
  step(min(.05,(now-last)/1000||.016));last=now;draw();handle=requestAnimationFrame(tick)
 }
 function run(){if(!handle&&visible&&!still.matches){last=performance.now();handle=requestAnimationFrame(tick)}}
 new ResizeObserver(()=>{
  const k=min(2,devicePixelRatio||1);w=canvas.width=max(1,canvas.clientWidth*k|0);h=canvas.height=max(1,canvas.clientHeight*k|0);draw()
 }).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(canvas)
 still.addEventListener('change',run)
 for(let i=0;i<90;i++)step(.033)
}
document.querySelectorAll('[data-drift]').forEach(scene)
})()
