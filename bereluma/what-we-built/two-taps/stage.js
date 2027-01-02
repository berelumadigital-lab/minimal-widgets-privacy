function forgeStage(driver){
 const {clock,frame,say,play,ring,done}=driver
 let phase='standby',last=0,scene=0,serial=0,beat=0,active=false,invited=false,current=0,expected=false
 function change(id,s){phase=id;say(s)}
 function stop(){serial++;active=false}
 function schedule(ms,fn){const ver=serial;driver.wait(Math.max(ms,0),()=>{if(serial===ver)fn()})}
 function pose(k){current=k;frame(k)}
 function move(from,to,ms,next){
    const t=clock(),ver=serial
    function step(){
     if(ver!==serial)return
     const q=Math.min(1,(clock()-t)/ms)
     const k=driver.reduced()? (q>.5?to:from):Math.round(from+(to-from)*q)
     if(k!==current)pose(k)
     if(q<1)driver.request(step)
     else if(next)next()
    }
    step()
 }
 function tapFX(i,f){ring(f);play((f?'tip':'knock')+i)}
 function idle(start=false){
   stop();pose(0);change('rest',start?'Knock twice on the bench.':'Try a different rhythm.')
   function fidget(){move(0,22,1310,()=>schedule(4400,fidget))}
   schedule(start?432:2420,fidget)
 }
 function release(initiates){
   change('turn','')
   schedule(430,()=>{
     play('servo4');move(117,139,920,()=>{
       if(initiates&& !invited){
         change('quiet','Stay a moment.')
         schedule(666,()=>move(0,22,1410,()=>schedule(779,()=>{invited=true;stop();salute()})))
       }else idle()
     })
   })
 }
 function closeEyes(deliver){
    play('iris');move(108,116,266,()=>{
       if(deliver)done()
       release(!deliver)
    })
 }
 function answer(delay,first){
   const d=Math.max(delay,156)
   change('echo',first?'':'Listen.')
   play('servo2')
   move(55,72,602,()=>schedule(80,()=>{
     const t=clock()
     const a=Math.min(365,Math.max(152,d-10))
     const hit=a*5/12
     function strike(i){
       schedule(i*d,()=>move(73,85,a))
       schedule(i*d+hit,()=>tapFX(i,true))
     }
     strike(0);strike(1)
     schedule(d+a+71,()=>{
       play('servo0')
       move(86,107,763,()=>{
        if(first){
          change('ask','Your turn.');expected=true
          schedule(7000,()=>{expected=false;closeEyes(false)})
        }else schedule(450,()=>closeEyes(false))
       })
     })
   }))
 }
 function raise(then){
  play('servo0');move(23,39,530,then)
 }
 function listen(then){
   play('servo1');move(40,54,475,then)
 }
 function salute(){
  expected=false;change('take','')
  raise(()=>schedule(120,()=>listen(()=>schedule(170,()=>answer(beat,true)))))
 }
 function knock(){
  const t=clock()
  if(phase==='rest'||phase==='quiet'||phase==='ask'){
    const back=phase==='ask'
    stop();expected=back;last=t;tapFX(0,false);
    change('one',back?'Once more.':'One more tap.')
    if(!back)schedule(80,()=>raise())
    schedule(3000,()=>{
      if(back){expected=false;closeEyes(false);return}
      change('turn','')
      play('servo4');move(39,23,808,()=>idle())
    })
    return
  }
  if(phase!=='one'||t-last<94)return
  const elapsed=t-last
  stop();tapFX(1,false)
  if(expected){
   expected=false;change('nod','');schedule(245,()=>closeEyes(true));return
  }
  beat=Math.max(156,elapsed)
  change('pause','')
  const ms=Math.max(0,610-elapsed)
  const rest=()=>schedule(189,()=>listen(()=>schedule(217,()=>answer(beat,false))))
  if(ms>0) {
    let a=Math.max(23,Math.min(39,current))
    if(elapsed<80)play('servo0')
    move(a,39,ms,rest)
  } else rest()
 }
 function reset(){expected=false;invited=false;beat=0;idle(true)}
 return {reset,knock,state:()=>phase,freeze:stop}
}
