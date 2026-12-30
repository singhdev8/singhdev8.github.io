const $=q=>document.querySelector(q)
const nav=$('nav'),menu=$('.menu')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 nav.classList.toggle('show',open)
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('show'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggleMenu(false);menu.focus()}})
const links=[...nav.querySelectorAll('a')]
function highlight(){
 let active=links.filter(l=>$(l.hash).getBoundingClientRect().top<innerHeight*.32).pop()||links[0]
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)active=links[links.length-1]
 links.forEach(l=>l===active?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'))
}
window.addEventListener('scroll',highlight,{passive:true})
window.addEventListener('resize',highlight)
let timer
$('#copyEmail').onclick=async()=>{
 const label=$('.email small')
 try{await navigator.clipboard.writeText($('.email a').textContent);label.textContent='Email copied'}
 catch{const range=document.createRange();range.selectNodeContents($('.email a'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);label.textContent='Address selected. Use your copy shortcut.'}
 clearTimeout(timer);timer=setTimeout(()=>label.textContent='',3500)
}

const courseFilter = $('#course-filter')
const courseButtons = courseFilter.querySelectorAll('button')
function showCourses(active) {
 for (const btn of courseButtons) {
   const selected = btn === active
   btn.setAttribute('aria-pressed', String(selected))
   document.getElementById(btn.getAttribute('aria-controls')).hidden = !selected
 }
 highlight()
}
for (const btn of courseButtons) btn.onclick=()=>showCourses(btn)
courseFilter.hidden=false
showCourses(courseButtons[0])

// Project previews play only while they are on screen.
const still=matchMedia('(prefers-reduced-motion: reduce)')
const clips=[...document.querySelectorAll('.preview video')]
const watch=new IntersectionObserver(entries=>{
 for(const {target:clip,isIntersecting} of entries){
  if(!isIntersecting||still.matches||viewer.open){clip.pause();continue}
  if(!clip.src)clip.src=clip.dataset.src
  clip.play().catch(()=>{})
 }
},{rootMargin:'120px 0px',threshold:.2})
const watchClips=()=>clips.forEach(clip=>{watch.unobserve(clip);watch.observe(clip)})
still.addEventListener('change',watchClips)

const viewer=$('#viewer'),stage=$('#viewer-content'),outside=$('#outside')
function openViewer(card,live){
 const demo=card.querySelector('.launch'),title=card.querySelector('h3').textContent
 $('#viewer-title').textContent=title
 outside.href=demo.href
 outside.textContent=live?'Open in new tab':'Launch demo'
 viewer.classList.toggle('view-app',live)
 if(live){
   const frame=document.createElement('iframe')
   frame.allow='camera; autoplay'
   frame.title=title
   frame.onload=()=>stage.classList.remove('loading')
   frame.src=demo.href
   stage.classList.add('loading')
   stage.style.setProperty('--poster',`url("${card.querySelector('video').poster}")`)
   stage.replaceChildren(frame)
 }else{
   const picture=card.querySelector('img').cloneNode(true)
   picture.loading='eager'
   stage.replaceChildren(picture)
 }
 clips.forEach(clip=>clip.pause())
 viewer.showModal()
}
document.querySelectorAll('.showcase').forEach(card=>{
 const embed=card.querySelector('[data-embed]')
 card.querySelector('.preview').onclick=()=>openViewer(card,!!embed)
 if(embed)embed.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  openViewer(card,true)
 }
})
$('#dismiss').onclick=()=>viewer.close()
viewer.addEventListener('close',()=>{stage.replaceChildren();stage.classList.remove('loading');watchClips()})
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
watchClips()
