'use strict';

const $=id=>document.getElementById(id),bench=$('bench'),tap=$('tap'),cnv=bench.firstChild,ctx=cnv.getContext('2d',{alpha:false})
let sound=true,ac,muter,ready=false,started=false,anim,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,spot=[.298,.872],timer=0
const tracks={"iris": [0, 33782], "knock0": [33782, 50628], "knock1": [84410, 50628], "servo0": [135038, 64916], "servo1": [199954, 52920], "servo2": [252874, 68796], "servo3": [321670, 38808], "servo4": [360478, 80262], "tip0": [440740, 50628], "tip1": [491368, 50628]}
const audio={}
let samples=null
function unlock(){
 if(!sound||!samples)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   muter=ac.createGain();muter.connect(ac.destination)
   for(const [name,[start,bytes]] of Object.entries(tracks)){
    const n=bytes/2,buf=ac.createBuffer(1,n,44100),raw=buf.getChannelData(0)
    for(let i=0;i<n;i++) raw[i]=samples.getInt16(start+i*2,true)/32768
    audio[name]=buf
   }
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch(e){sound=false;controls()}
}
function play(name){if(!sound||!ac||!audio[name])return;const b=ac.createBufferSource();b.buffer=audio[name];b.connect(muter);b.start()}
function ring(bot){
 const el=document.createElement('span');el.className='ripple'
 const [x,y]=bot?[.685,.854]:spot
 el.style.cssText='left:'+100*x+'%;top:'+100*y+'%;--light:'+(bot?'#95fff7':'#ffce8b')
 bench.appendChild(el);setTimeout(()=>el.remove(),reduce?100:440)
}
function controls(){
 $('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',sound)
 if(muter)muter.gain.value=sound?1:0
 $('motion').setAttribute('aria-pressed',reduce);$('motion').textContent=reduce?'Motion reduced':'Reduce motion'
 document.body.classList.toggle('still',reduce)
}
controls()
$('motion').onclick=()=>{reduce=!reduce;controls()}
$('sound').onclick=()=>{sound=!sound;unlock();controls()}
const imgs=new Array(140)
function frame(i){if(imgs[i].naturalWidth)ctx.drawImage(imgs[i],0,0,756,504)}
const driver={frame,play,ring,reduced:()=>reduce,clock:()=>performance.now(),wait:(time,f)=>setTimeout(f,time),request:fn=>requestAnimationFrame(fn),
 say(s){$('status').textContent=s||'\u00a0';const listen=['rest','ask','one','quiet'].includes(anim.state());tap.textContent=listen?'Knock':'•••';tap.setAttribute('aria-disabled',!listen);bench.setAttribute('aria-disabled',!listen)},
 done(){
   const note=$('entry')
   note.hidden=false
   requestAnimationFrame(()=>{if(!note.hidden)note.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'})})
 }}
anim=forgeStage(driver)
function knockAt(x=.298,y=.872){
 if(!ready)return;
 spot=[x,y];unlock();anim.knock()
}
bench.onclick=e=>{const b=bench.getBoundingClientRect();if(e.detail&&e.clientY>b.top+b.height*.66)knockAt((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);else knockAt()}
tap.onclick=()=>knockAt()
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&![...document.querySelectorAll('.action')].includes(e.target)){e.preventDefault();if(!e.repeat)knockAt()}})
function restart(){if(failed){location.reload();return}if(!ready)return;$('entry').hidden=true;anim.reset()}
$('reset').onclick=restart
document.addEventListener('visibilitychange',()=>{if(!ready)return;if(document.hidden){anim.freeze();if(ac)ac.suspend().catch(()=>{})}else anim.reset()})
// Each pack holds the original lossily compressed WebP files in sequence.
// The standard RIFF header gives the byte length, so no recompression is needed.
let failed=false, count=0
async function getBytes(url) {
 const response=await fetch(url)
 if(!response.ok)throw Error('Loading '+url+' failed')
 return response.arrayBuffer()
}
async function readPack(index){
 const bytes=await getBytes('motion-'+index+'.bin'), view=new DataView(bytes)
 let offset=0
 const jobs=[]
 for(let n=Math.max(index*10,1);n<index*10+10;n++){
  const end=offset+8+view.getUint32(offset+4,true)
  if(view.getUint32(offset)!==0x52494646||view.getUint32(offset+8)!==0x57454250||end>bytes.byteLength)throw Error('Invalid frame')
  const url=URL.createObjectURL(new Blob([new Uint8Array(bytes,offset,end-offset)],{type:'image/webp'}))
  const img=imgs[n]=new Image()
  img.src=url
  jobs.push(img.decode().finally(()=>URL.revokeObjectURL(url)))
  offset=end
 }
 if(offset!==bytes.byteLength)throw Error('Incomplete pack')
 await Promise.all(jobs)
 count++
 if(!failed&&count%3===0)$('status').textContent='Getting ready… '+Math.floor(100*count/14)+'%'
}
async function init(){
 const cover=imgs[0]=new Image()
 cover.src='forge.webp'
 let next=0
 async function worker(){while(next<14&&!failed)await readPack(next++)}
 const soundData=getBytes('workshop.bin').then(buf=>{
  if(buf.byteLength!==541996)throw Error('Incomplete audio')
  samples=new DataView(buf)
 }).catch(()=>{sound=false;controls();$('sound').disabled=true;$('sound').textContent='Audio unavailable'})
 await Promise.all([cover.decode(),soundData,worker(),worker(),worker()])
 frame(0)
 bench.classList.add('loaded')
 ready=true
 anim.reset()
 if(document.hidden)anim.freeze()
}
init().catch(()=>{
 failed=true
 $('status').textContent='The workshop couldn’t load.'
 $('reset').textContent='Try again'
})
