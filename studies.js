const lab = document.querySelector('.lab')
const controls = lab.querySelectorAll('button')
const output = lab.querySelector('.observation')
const options = {
 kitchen:[
 ['150.1','Gas leak','The classifier raised its warning a median of 138 seconds before the gas rule fired. The mean was higher because some trials had longer leads.'],
 ['42.8','Boil-over','In all 30 trials the classifier identified a developing boil-over before the rule fired. The rule checks temperature, its rate of change and gas concentration together.']
 ],
 ev:[
 [75,92,'Sport','With the higher gain, the simulated vehicle accelerated faster. Its charge fell further before recovering during braking.'],
 [92,100,'Eco','The lower gain produced a gentler speed response and a smaller drop in charge. The model caps the displayed charge at 100%.']
 ],
 waste:[
 ['well','Groundwater','Liquid passing through waste can carry contaminants into the soil. The question for a nearby well is whether that groundwater reaches a source people use.'],
 ['stream','Surface water','A discharge into a stream creates a different route. A study would need to establish where the water flows and how people or aquatic life come into contact with it.']
 ]
}
const drive = speedPlot(document.querySelector('.run'))
function display(i){
 const id=lab.dataset.study, [a,b,c,d]=options[id][i]
 controls.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 if(id==='kitchen'){
  lab.querySelectorAll('.trials').forEach((v,j)=>v.classList.toggle('quiet',i!==j))
  output.textContent=c
 }else if(id==='ev'){
  ;[a,b].forEach((n,j)=>{
   const row=lab.querySelectorAll('.barrow')[j]
   row.querySelector('.track i').style.width=n+'%'
   row.querySelector('.row span:last-child').textContent='≈ '+n+'%'
  })
  output.innerHTML='<strong>'+c+' recovered about '+(b-a)+' percentage points.</strong> '+d
  if(drive)drive(i)
 }else{
  lab.querySelector('.viz').dataset.channel=a
  output.innerHTML='<strong>'+b+'.</strong> '+c
 }
}
controls.forEach((btn,i)=>btn.addEventListener('click',()=>display(i)))
display(0)
const tolerance = document.querySelector('.tolerance')
if(tolerance){
 const levels=tolerance.querySelectorAll('button')
 levels.forEach((el,i)=>el.addEventListener('click',()=>{
  const score=[97.21,94.12,84.68,73.92][i]
  levels.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)))
  tolerance.querySelector('.big').textContent=score+'%'
  tolerance.querySelector('i').style.width=score+'%'
  tolerance.querySelector('.change').textContent=i?(97.21-score).toFixed(2)+' percentage points below the clean test.':'Baseline on simulated data.'
 }))
}

// Speed over the ten second run, traced from the plots in the paper.
function speedPlot(box){
 if(!box)return null
 const runs=[[[0,0],[1,0],[2,99],[3,196],[4,291],[5.15,400],[10,400]],[[0,0],[1,0],[2,25],[4,75],[6,124],[10,159.5]]]
 const totals=[2778,878],still=matchMedia('(prefers-reduced-motion: reduce)')
 const X=t=>52+t*52.6,Y=v=>218-v*.46,q=s=>box.querySelector(s)
 const line=run=>'M'+run.map(([t,v])=>X(t).toFixed(1)+' '+Y(v).toFixed(1)).join('L')
 q('.axes').innerHTML=[0,100,200,300,400].map(v=>`<path d="M52 ${Y(v)}H578"/><text x="42" y="${Y(v)+5}" text-anchor="end">${v}</text>`).join('')
  +[0,2,4,6,8,10].map(t=>`<text x="${X(t)}" y="244" text-anchor="middle">${t}${t===10?' s':''}</text>`).join('')
 let mode=0,handle=0,begun=0,seen=false
 const speed=(run,t)=>{const k=Math.max(1,run.findIndex(p=>p[0]>=t)),[a,b]=[run[k-1],run[k]];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])}
 function area(run,t){
  let sum=0
  for(let k=1;k<run.length;k++){
   const [a,b]=[run[k-1],run[k]];if(t<=a[0])break
   const end=Math.min(t,b[0]);sum+=(a[1]+speed(run,end))/2*(end-a[0])
  }
  return sum
 }
 function show(t){
  const run=runs[mode],v=speed(run,t)
  q('#sofar rect').setAttribute('width',X(t))
  q('.now').setAttribute('cx',X(t));q('.now').setAttribute('cy',Y(v))
  q('.v').textContent=Math.round(v)
  q('.d').textContent=Math.round(area(run,t)/area(run,10)*totals[mode]).toLocaleString('en')
  q('.s').textContent=t.toFixed(1)+' s'
 }
 function tick(now){
  const t=Math.min(10,(now-begun)/420);show(t)
  handle=t<10?requestAnimationFrame(tick):0
 }
 function play(){
  cancelAnimationFrame(handle)
  if(still.matches||!seen){show(10);return}
  begun=performance.now();handle=requestAnimationFrame(tick)
 }
 q('.replay').onclick=play
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){seen=true;play();o.disconnect()}},{threshold:.45}).observe(q('svg'))
 return i=>{
  mode=i;q('.trace').setAttribute('d',line(runs[i]));q('.other').setAttribute('d',line(runs[1-i]))
  q('.area').setAttribute('d',line(runs[i])+`V${Y(0)}H${X(0)}Z`);play()
 }
}
