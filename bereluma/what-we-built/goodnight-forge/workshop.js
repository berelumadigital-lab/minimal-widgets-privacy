// Little Moments from What We Built · Goodnight, Forge
;(() => {
 'use strict'
 // Interactive state is held only in memory. All timings are integer film frames.
function evening({clip,screen,heard,visitor,note}) {
 let phase='',last=-1,answered=false,first=-Infinity,awake=false
 function state(p){phase=p;screen(p)}
 function begin(p){
  last=-1
  state(p)
  clip(p)
 }
 function reset(){
  answered=false;awake=false;first=-Infinity;note(false);begin('work')
 }
 function toggle(){
  if(phase==='work'){begin('night');return true}
  if(phase==='rest'||phase==='open'||phase==='kept'){
   if(awake)return false
   awake=true;first=-Infinity;note(false);begin('wake');return true
  }
  return false
 }
 function tick(scene,f){
  if(scene!==phase || f<=last)return
  const prev=last;last=f
  heard(scene,prev,f)
 }
 function end(scene){
  if(scene!==phase)return
  if(scene==='night'){if(answered)begin('reply');else state('rest')}
  if(scene==='reply'){state('kept');note(true)}
  if(scene==='wake')reset()
 }
 function hint(){if(phase==='rest')state('open')}
 function canHear(){
  return !answered&&(['rest','open'].includes(phase)||(phase==='night'&&last>=385))
 }
 function hit(now){
  if(!canHear())return false
  if(now-first<110)return false
  if(now-first>3000){
   first=now;visitor(0);return true
  }
  answered=true;visitor(1);if(phase!=='night')begin('reply');return true
 }
 return {reset,toggle,tick,end,hint,hit,canHear,phase:()=>phase}
}

 const cues={"work": [], "night": [[0, "switch", 0.84, 0.48], [6, "iris", 0.51, 0], [21, "servo0", 0.53, 0], [49, "servo4", 0.57, -0.24], [72, "servo1", 0.42, -0.27], [86, "rack", 0.48, -0.2], [90, "servo2", 0.42, 0.31], [98, "servo4", 0.51, -0.36], [118, "rack", 0.83, -0.42], [120, "servo1", 0.52, 0.44], [136, "seat", 0.73, 0], [149, "servo0", 0.46, 0], [202, "servo4", 0.37, 0], [218, "iris", 0.43, 0], [225, "seat", 0.48, 0], [371, "tip0", 0.71, 0.31], [385, "tip1", 0.74, 0.31]], "reply": [[7, "iris", 0.36, 0], [9, "servo1", 0.29, 0], [48, "servo3", 0.27, 0], [69, "servo4", 0.2, 0], [90, "seat", 0.22, 0]], "wake": [[0, "release", 0.95, 0.44], [10, "servo0", 0.56, 0], [28, "servo4", 0.54, 0.35], [49, "servo4", 0.45, -0.25], [69, "rack", 0.56, -0.1]], "answer": [[0, "knock0", 0.52, -0.36], [14, "knock1", 0.55, -0.36]]}
 const $=id=>document.getElementById(id)
 const reduced=$('reduced'),captions=$('captions'),plain=$('type')
 const light=$('light'),lever=$('lever'),knock=$('knock'),status=$('status')
 const times={work:154,night:430,reply:110,wake:87}
 const films=Object.fromEntries([...document.querySelectorAll('#view video')].map(v=>[v.getAttribute('src').split('.')[0],v]))
 const ui={
  work:'Forge working on a brass gear between two lamps.',
  night:'Forge is putting his tools away in the moonlight.',
  rest:'Forge asleep. The brass tip has tapped the bench twice.',
  open:'Forge asleep. You can knock on the workbench twice.',
  reply:'Forge lifts his head and opens his blue eyes.',
  kept:'Forge asleep in the moonlight.',
  wake:'Forge raising his head as the light comes back on.'
 }
 const words={
  switch:'Lamp switch clicks',release:'The lamps click on',rack:'Metal settles on the bench',
  seat:'A small mechanical click',iris:'A soft shutter sound',
  tip0:'Tap',tip1:'Tap · tap',knock0:'Knock',knock1:'Knock · knock'
 }
 let film,scene,frame=0,serial=0,timer,help,expire,capTimeout,ringTimeout
 let muted=false,paused=document.hidden,stills=false,last=0,elapsed=0,stall=0
 let x=.31,y=.86,ac,output
 const sources=new Set(),samples=[]
 const routine=evening({clip,screen,heard,visitor,note})

 // The arm and both sounds share the film's native media clock.
 // Only the visitor's physical knocks require separate interactive audio.
 function unlock(){
  if(muted)return
  try {
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)()
    output=ac.createGain()
    output.connect(ac.destination)
    for(const [i,[,name]] of cues.answer.entries()){
     fetch(name+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))
      .then(b=>{samples[i]=b}).catch(()=>{})
    }
   }
   if(ac.state!=='running')ac.resume().catch(()=>{})
  } catch {}
 }
 function ring(bot){
  const el=$('ring')
  clearTimeout(ringTimeout)
  el.hidden=true
  el.style.left=100*(bot?.685:x)+'%'
  el.style.top=100*(bot?.855:y)+'%'
  el.style.color=bot?'#9ae6fa':'#ffcb91'
  void el.offsetWidth
  el.hidden=false
  ringTimeout=setTimeout(()=>{el.hidden=true},reduced.checked?180:535)
 }
 function caption(name){
  const tip=name.startsWith('tip')
  if(tip)ring(true)
  if(captions.checked||muted||stills){
   clearTimeout(capTimeout)
   $('capt').textContent=words[name]||'A quiet servo'
   $('capt').hidden=false
   capTimeout=setTimeout(()=>{$('capt').hidden=true},820)
   $('describe').textContent=$('capt').textContent
  } else if(tip) {
   $('describe').textContent=name==='tip0'?'A small brass tap.':'A second tap. You may knock twice in reply.'
  }
 }
 function visitor(i){
  const [,name,level,pan]=cues.answer[i]
  if(!muted&&samples[i]){
   const n=ac.createBufferSource(),gain=ac.createGain()
   n.buffer=samples[i];gain.gain.value=level;n.connect(gain)
   if(ac.createStereoPanner){
    const stereo=ac.createStereoPanner()
    stereo.pan.value=pan;gain.connect(stereo);stereo.connect(output)
   }else gain.connect(output)
   sources.add(n);n.onended=()=>sources.delete(n);n.start()
  }
  caption(name);ring(false)
  clearTimeout(expire)
  if(!i){
   status.textContent='One more?'
   expire=setTimeout(()=>{if(status.textContent==='One more?')status.textContent=''},3000)
  }else status.textContent=''
 }
 function heard(c,a,b){
  for(const [t,name] of cues[c])if(t>a&&t<=b)caption(name)
  if(c==='night'&&a<225&&b>=225)$('view').setAttribute('aria-label','Forge resting under the blue light from the window.')
  if(c==='night'&&a<385&&b>=385)document.body.classList.add('can-answer')
 }
 function screen(p){
  clearTimeout(help)
  const dark=p!=='work'&&p!=='wake'
  document.body.classList.toggle('dim',dark)
  document.body.classList.toggle('can-answer',p==='rest'||p==='open')
  $('view').setAttribute('aria-label',ui[p])
  $('describe').textContent=''
  if(!['open','rest'].includes(p))status.textContent=p==='work'?'It’s getting late.':''
  lever.title=$('lampText').textContent=dark?'Turn lights on':'Turn off the lights'
  lever.setAttribute('aria-pressed',String(!dark))
  lever.disabled=light.disabled=['night','reply','wake'].includes(p)
  knock.hidden=p!=='open'
  if(p==='rest')help=setTimeout(()=>routine.hint(),2650)
  if(p==='open')$('describe').textContent='You may answer with two knocks, or stay here quietly.'
 }
 function note(open){
  $('entry').hidden=!open
  if(open){
   $('describe').textContent=$('entry').innerText
   requestAnimationFrame(()=>{
    if(!$('entry').hidden)$('entry').scrollIntoView({behavior:reduced.checked?'auto':'smooth',block:'nearest'})
   })
  }
 }
 function stillFor(c,t){
  if(c==='work')return 'work'
  if(c==='night')return t<5?'work':t<47?'surprise':t<146?'put':t<211?'look':t>=360&&t<401?'tip':'sleep'
  if(c==='wake')return t<6?'sleep':'work'
  return t<10||t>78?'sleep':'response'
 }
 function render(){
  const live=!reduced.checked&&!stills&&film.readyState>=2&&!film.ended&&scene===routine.phase()
  film.classList.toggle('show',live)
  const image=$('still')
  if(!live){
   const key=stillFor(scene,frame)+'.webp'
   if(image.getAttribute('src')!==key)image.src=key
  }
  image.hidden=live
 }
 function fallback(){
  if(stills||scene!==routine.phase())return
  stills=true;elapsed=frame;last=performance.now()
  film.pause()
  $('foot').textContent='Still mode'
  render()
  if(scene!=='work')sync()
 }
 // Responsive captions and optional stills follow the movie. Slow callbacks
 // never determine when either of the two brass contacts is heard.
 function sync(){
  clearTimeout(timer)
  if(paused||scene!==routine.phase()||scene==='work')return
  const now=performance.now()
  if(stills)elapsed+=(now-last)*.03
  else elapsed=film.currentTime*30
  last=now
  const t=Math.floor(elapsed+.01),end=times[scene]
  if(!stills){
   if(t!==frame)stall=now
   if(!film.ended&&now-stall>9000){fallback();return}
  }
  const finished=stills?t>=end:film.ended
  frame=finished?end-1:Math.min(t,end-1)
  routine.tick(scene,frame)
  render()
  if(finished){routine.end(scene);return}
  timer=setTimeout(sync,scene==='night'&&frame>=360&&frame<392?17:55)
 }
 function play(){
  if(paused||stills||scene!==routine.phase()||(scene==='work'&&reduced.checked))return
  const stamp=serial
  last=stall=performance.now()
  film.play().catch(e=>{
   if(stamp!==serial||paused||stills||e.name==='AbortError')return
   if(!film.muted&&e.name==='NotAllowedError'){
    muted=true;settings();play()
   }else fallback()
  })
 }
 function clip(c){
  serial++
  clearTimeout(timer)
  if(film){
   film.onplaying=film.onended=film.onerror=null
   film.pause();film.classList.remove('show')
  }
  scene=c;film=films[c];frame=elapsed=0;stills=false
  last=stall=performance.now()
  $('foot').textContent='Bereluma Digital'
  film.muted=c==='work'||muted
  if(film.currentTime!==0)film.currentTime=0
  film.onplaying=()=>{render();sync()}
  film.onended=sync
  film.onerror=fallback
  render()
  if(film.error||!film.canPlayType('video/mp4'))fallback()
  else {play();sync()}
  if(c==='night')for(const next of [films.reply,films.wake])next.preload='auto'
 }
 function settings(){
  if(output)output.gain.value=muted?0:1
  if(film)film.muted=scene==='work'||muted
  $('sound').setAttribute('aria-pressed',String(!muted))
  $('soundText').textContent=muted?'Sound off':'Sound on'
  $('soundIcon').setAttribute('href',muted?'#mute':'#volume')
  document.body.classList.toggle('still',reduced.checked)
  document.body.classList.toggle('plain',plain.checked)
  if(!captions.checked&&!muted)$('capt').hidden=true
 }
 function options(open){
  $('choices').hidden=!open;$('options').setAttribute('aria-expanded',String(open))
 }
 function toggle(){
  if(paused||light.disabled)return
  unlock();options(false)
  routine.toggle()
 }
 function answer(e){
  if(paused)return
  if(scene==='night'&&routine.phase()==='night')sync()
  if(!routine.canHear())return
  const b=$('stage').getBoundingClientRect()
  const bench=e&&e.clientY>b.top+.68*b.height
  x=bench?Math.min(.94,Math.max(.06,(e.clientX-b.left)/b.width)):.31
  y=bench?Math.min(.94,(e.clientY-b.top)/b.height):.86
  unlock();routine.hit(performance.now())
 }
 function reset(){
  for(const source of sources)source.stop()
  sources.clear();clearTimeout(expire)
  $('ring').hidden=$('capt').hidden=true
  options(false);routine.reset()
 }
 function visibility(){
  paused=document.hidden
  if(paused){
   clearTimeout(timer);film.pause();ac?.suspend().catch(()=>{})
  }else{
   last=stall=performance.now()
   if(ac&&!muted)ac.resume().catch(()=>{})
   if(scene===routine.phase()){play();sync()}
  }
 }
 $('reset').onclick=()=>{reset();light.focus({preventScroll:true})}
 $('view').onclick=answer
 knock.onclick=()=>answer()
 lever.onclick=light.onclick=toggle
 $('sound').onclick=()=>{muted=!muted;settings();unlock()}
 $('options').onclick=()=>options($('choices').hidden)
 captions.onchange=plain.onchange=settings
 reduced.onchange=()=>{
  settings()
  if(scene==='work'){if(reduced.checked)film.pause();else play()}
  render()
 }
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.settings'))options(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('choices').hidden){options(false);$('options').focus();return}
  if(e.code!=='Space'||e.ctrlKey||e.altKey||e.metaKey||!$('choices').hidden||paused)return
  if(e.target.closest('input,#options,#sound,a,#reset:focus-visible'))return
  if((e.target===light||e.target===lever)&&e.target.matches(':focus-visible')&&!light.disabled)return
  e.preventDefault()
  if(e.repeat)return
  if(['work','kept'].includes(routine.phase()))toggle()
  else answer()
 })
 document.addEventListener('visibilitychange',visibility)
 addEventListener('pagehide',()=>{paused=true;film.pause();ac?.suspend().catch(()=>{})})
 addEventListener('pageshow',e=>{if(e.persisted)visibility()})
 reduced.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
 settings();reset()
 for(const key of ['sleep','surprise','put','look','tip','response']){
  const img=new Image();img.fetchPriority='low';img.src=key+'.webp'
 }
})()
