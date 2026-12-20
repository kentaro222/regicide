const regions=['城門','大聖堂','玉座の間','夜明け']
let currentRegion=-1, sound=false, vibration=false, best=0, audio
try{
 const preferences=JSON.parse(localStorage.getItem('regicide.settings')||'{}')
 sound=!!preferences.sound; vibration=!!preferences.vibration
 best=Number(preferences.best)||0
}catch{}
function preferencesSave(){
 try{localStorage.setItem('regicide.settings',JSON.stringify({sound,vibration,best}))}catch{}
}
function region(stage){
 if(stage>best){best=stage;preferencesSave()}
 const level=Math.floor(stage/4)
 if(currentRegion===level)return
 currentRegion=level
 const picture='url(stage'+level+'.webp)'
 $('view').style.backgroundImage=picture
 document.querySelector('.arena').style.setProperty('--picture',picture)
 $('location').textContent=regions[level]
 if(level===3&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('view').animate([{filter:'grayscale(1) brightness(.25)'},{filter:'grayscale(0) brightness(1)'}],2200)
}
function feedback(notes){
 if(vibration&&navigator.vibrate)navigator.vibrate(24)
 if(!sound)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  notes.forEach((frequency,i)=>{
   const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.105
   osc.type='triangle';osc.frequency.value=frequency
   gain.gain.setValueAtTime(.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+.22)
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.23)
  })
 }catch{}
}
