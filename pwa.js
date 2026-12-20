let started=false
function title(show){
 if(!show)started=true
 $('titleScreen').hidden=!show
 for(const selector of ['header','main','.legend'])document.querySelector(selector).hidden=show
 $('resume').hidden=over()||(!hadGame&&!g.logs.length&&!started)
 $('newgame').className=$('resume').hidden?'primary':''
 if(show)$('titleScreen').scrollTop=0
}
$('home').onclick=()=>title(true)
$('resume').onclick=()=>title(false)
$('newgame').onclick=()=>{
 const begin=()=>{if(over()||g.logs.length)again();title(false)}
 if(!over()&&g.logs.length)popup('最初から遊びますか？','進行中のゲームを終了します。戦績は残ります。','はじめから',begin)
 else begin()
}
$('rules').onclick=$('help').onclick
$('records').onclick=$('history').onclick
$('options').onclick=$('settings').onclick=()=>{
 popup('設定',`<div><label class="row">効果音<input type="checkbox" id="sound" ${sound?'checked':''}></label></div>
 <div><label class="row">振動${navigator.vibrate?'':'（この端末では利用不可）'}<input type="checkbox" id="buzz" ${vibration?'checked':''} ${navigator.vibrate?'':'disabled'}></label></div>
 <div><b>ホーム画面に追加</b><br>iPhone は Safari の共有メニュー、Android は Chrome のメニューから「ホーム画面に追加」を選びます。</div>
 <div>${$('ready').textContent}</div>進行はこのブラウザに保存されます。タイトルに戻るには左上の王冠を押してください。`, $('titleScreen').hidden?'ゲームをリセット':'閉じる',$('titleScreen').hidden?resetGame:null)
 $('sound').onchange=e=>{sound=e.target.checked;preferencesSave();if(sound)feedback([392,523])}
 $('buzz').onchange=e=>{vibration=e.target.checked;preferencesSave();if(vibration)feedback([])}
}
title(true)
async function offline(){
 if(!('serviceWorker' in navigator))throw Error()
 const sw=navigator.serviceWorker
 const reg=await sw.register('./sw.js',{updateViaCache:'none'})
 let changing=false
 sw.addEventListener('controllerchange',()=>{if(changing)location.reload()})
 const offer=worker=>{
  if(!worker||!sw.controller)return
  $('update').hidden=false
  $('update').onclick=()=>{
   changing=true
   if(worker.state==='activated'||worker.state==='redundant')location.reload()
   else worker.postMessage('activate')
  }
 }
 const watch=worker=>{
  if(!worker)return
  worker.addEventListener('statechange',()=>{
   if(worker.state==='installed')offer(worker)
   if(worker.state==='redundant'&&!reg.active)$('ready').textContent='オフライン準備失敗 · 通信環境を確認してください'
  })
 }
 offer(reg.waiting);watch(reg.installing)
 reg.addEventListener('updatefound',()=>watch(reg.installing))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)reg.update().catch(()=>{})})
 await sw.ready
 $('ready').textContent='オフラインでプレイできます'
}
offline().catch(()=>{$('ready').textContent='オンラインでプレイ中 · オフライン未対応'})
