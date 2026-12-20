const $=id=>document.getElementById(id), dialog=document.querySelector('dialog'),key='regicide.pixel.v1'
let g,chosen=[],stats=[0,0,0,0],saved=true
try{
 const v=JSON.parse(localStorage.getItem(key))
 if(v&&v.game.enemies.length==12&&v.game.hand.length<=8&&v.stats.length==4){g=v.game;stats=v.stats}
}catch{}
const hadGame=!!g
if(!g)g=start()
function save(){try{localStorage.setItem(key,JSON.stringify({game:g,stats}));saved=true}catch{saved=false}}
const over=()=>['win','loss'].includes(g.phase), grade=()=>['ブロンズ','シルバー','ゴールド'][g.j]
function popup(title,body,ok,fn){
 document.querySelector('h2').textContent=title
 $('content').innerHTML=body
 $('confirm').hidden=!ok
 $('confirm').textContent=ok||''
 $('confirm').onclick=()=>{dialog.close();fn?.()}
 dialog.showModal();$('content').scrollTop=0
}
$('close').onclick=()=>dialog.close()
function again(){g=start();chosen=[];save();render()}
const resetGame=()=>popup('最初から遊びますか？','今の進行状況は消えます。これまでの戦績は残ります。','最初から遊ぶ',again)
$('help').onclick=()=>popup('遊び方 · ソロ',`
<b>12人の王族を倒そう</b><br>J、Q、Kの順に各4人と戦います。敵と同じスートは特殊効果だけが無効です。
<div><b>1　攻撃</b><br>手札を選び、攻撃を確定します。Aは1、Jは10、Qは15、Kは20として計算します。<br>・1枚で出す<br>・Aともう1枚を出す（A同士も可）<br>・同じ数字を合計10以下で出す（A以外）</div>
<div><b>2　スートの効果</b><br>合計値を各効果に使います。同じ効果は1回だけ発動します。<br>${suitMark(0)} 捨て札からランダムに山札の底へ戻す<br>${suitMark(1)} 手札8枚まで引く（♥の後）<br>${suitMark(2)} 今の敵の攻撃力を下げる<br>${suitMark(3)} 与えるダメージを2倍にする</div>
<div><b>3　撃破または防御</b><br>敵のHPをちょうど0にすると、その敵は山札の一番上へ。超過すると捨て札になります。攻撃札は撃破時にまとめて捨てます。<br>敵が残ったら、攻撃力以上の合計になるよう手札を捨てて防御します。防御札の効果は発動しません。</div>
<div><b>ジョーカー</b><br>攻撃前または防御前に、手札をすべて捨てて最大8枚引き直せます。敵の耐性は残ります。攻撃や防御ができなくなると敗北です。<br>勝利時の残り回数が2ならゴールド、1ならシルバー、0ならブロンズです。</div>
進行はこのブラウザに自動保存されます。戦績は「履歴」で確認できます。`)
$('history').onclick=$('last').onclick=()=>popup('戦績と行動履歴',`最高撃破数 ${best} / 12<br>金 ${stats[2]}　銀 ${stats[1]}　銅 ${stats[0]}　敗北 ${stats[3]}<p>今回の記録（新しい順）</p>`+(g.logs.map((l,i)=>'<div>'+(g.logs.length-i)+'. '+l+'</div>').join('')||'まだ行動していません。'))
$('progress').onclick=()=>popup('王族の進行状況',[11,12,13].map(n=>{
 let list=g.enemies.filter(c=>r(c)==n).sort((a,b)=>a-b)
 return '<div>'+list.map(c=>`<span style="color:${lights[s(c)]}">${label(c)}</span>`+'　'+(g.enemies.indexOf(c)<g.stage?'撃破済み':c===foe(g)?'交戦中':'未登場')).join('<br>')+'</div>'
}).join(''))
$('field').onclick=()=>popup('場の攻撃札',g.field.map(label).join('　')||'まだ攻撃札はありません。')
$('deck').onclick=()=>popup('山札 · '+g.deck.length+'枚','♦で手札を補充できます。♥で回復したカードは山札の底に入ります。')
$('pile').onclick=()=>popup('捨て札 · '+g.pile.length+'枚','♥で回復できるカードです。攻撃に使ったカードは敵を倒すまで場に残ります。')
$('joker').onclick=()=>popup('ジョーカーを使いますか？',`手札${g.hand.length}枚をすべて捨て、${Math.min(8,g.deck.length)}枚引きます。使用後は残り${g.j-1}回です。${g.phase=='defend'?'引き直した後も防御が必要です。':''}`,'手札を引き直す',()=>act(true))
function act(joker){
 const stage=g.stage, attacking=g.phase==='attack'&&!joker
 if(!move(g,chosen,joker))return
 const kill=g.stage>stage
 feedback(kill?[330,494,659]:joker?[440,550]:attacking?[185,110]:[262])
 chosen=[]
 if(over())stats[g.phase=='win'?g.j:3]++
 save();render()
 if(g.phase==='loss')popup(g.phase=='win'?grade()+' 勝利！':'敗北',g.logs[0]+'<p>王族撃破 '+g.stage+' / 12　ジョーカー残り '+g.j+'回</p>','もう一度遊ぶ',again)
 else if(attacking&&!over()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('monster').animate(kill?[{opacity:0},{opacity:1}]:[{translate:'-6px',opacity:.4},{translate:'5px'},{translate:'0'}],250)
}
$('play').onclick=()=>over()?again():act(false)
$('clear').onclick=()=>{chosen=[];render()}
$('order').onchange=()=>render()
const pos=c=>((r(c)==1?s(c):r(c)+2)*6.25)+'%'
// Hearts, diamonds, spades, clubs. Adjust lightness for paper and dark panels.
const inks=['#b10c32','#954c00','#154eaa','#006546']
const lights=['#ff667d','#ffb540','#79baff','#61dfaa']
const suitMark=i=>`<b style="color:${lights[i]}">${suits[i]}</b>`
$('legend').innerHTML=suits.map((v,i)=>`<span>${suitMark(i)} ${power[i]}</span>`).join('')
function render(){
 const enemy=foe(g),def=g.phase=='defend',done=over(),win=g.phase=='win', n=sum(chosen), active=chosen.length>0
 region(g.stage)
 document.body.classList.toggle('guard',def)
 $('progress').textContent='撃破 '+g.stage+' / 12 ›'
 $('monster').hidden=win
 $('monster').style.display=win?'none':'block'
 if(!win){
  $('monster').style.setProperty('--pos',pos(enemy))
  let max=val(enemy)*2
  $('stats').innerHTML=`<div class="row"><strong><span style="color:${lights[s(enemy)]}">${label(enemy)}</span> ${['ジャック','クイーン','キング'][r(enemy)-11]}</strong><span>耐性 ${suitMark(s(enemy))}</span></div><div class="meter"><div style="width:${g.hp/max*100}%"></div></div><div class="row"><span>HP <b>${g.hp}</b> / ${max}</span><span>攻撃 <b class="gold">${g.atk}</b></span></div>`
 }else $('stats').textContent='王国に夜明けが訪れた'
 for(let [id,name] of [['deck','山札'],['field','場札'],['pile','捨て札']])$(id).innerHTML=name+'<b>'+g[id].length+'</b>'
 $('last').textContent=(saved?'':'保存できません · ')+(g.logs[0]||'王族が現れた！　同じスートの効果は無効です。')+'　›'
 $('count').textContent='手札 '+g.hand.length+'/8'
 $('total').textContent='防御値 '+sum(g.hand)
 $('uses').textContent='残り '+g.j+'回'
 $('joker').disabled=done||!g.j||!g.deck.length
 $('clear').disabled=!active
 const cards=[...g.hand],sort=$('order').selectedIndex
 if(sort)cards.sort((a,b)=>sort==1?r(a)-r(b)||a-b:a-b)
 $('hand').replaceChildren()
 for(let c of cards){
  let b=document.createElement('button'),on=chosen.includes(c),off=done||!def&&!on&&!legal([...chosen,c])
  b.className='card'+(on?' on':'')
  b.style.setProperty('--ink',inks[s(c)])
  b.setAttribute('aria-pressed',on);b.setAttribute('aria-disabled',off)
  b.setAttribute('aria-label',label(c)+'　値'+val(c)+'　'+power[s(c)])
  b.innerHTML=`<b>${label(c)}</b><span class="sprite" style="--pos:${pos(c)}"></span>`
  b.onclick=()=>{if(off)return;chosen=on?chosen.filter(v=>v!=c):[...chosen,c];render();$('hand').children[cards.indexOf(c)].focus({preventScroll:true})}
  $('hand').append(b)
 }
 let title,hint
 if(done){title=win?grade()+' 勝利！':'敗北';hint='撃破 '+g.stage+' / 12'}
 else if(def){title='防御　'+n+' / '+g.atk+' 点';hint=sum(g.hand)<g.atk?'防御値不足。ジョーカーで引き直せます':n<g.atk?'あと '+(g.atk-n)+' 点分のカードを選択':'選んだ '+chosen.length+' 枚を捨てて防御'}
 else if(!active){title='攻撃するカードを選択';hint=g.hand.length?'1枚、Aとのペア、または合計10以下の同じ数字':'ジョーカーで手札を補充してください'}
 else {
  let p=predict(g,chosen)
  title=p.hit+'ダメージ　'+(p.hp>0?'HP '+g.hp+' → '+p.hp+'　反撃 '+p.atk:p.hp==0?'ぴったり撃破！ 山札へ':'撃破！ 捨て札へ')
  hint=p.details.join('　')
 }
 $('phase').textContent=title;$('hint').textContent=hint
 $('play').textContent=done?'再挑戦':def?'防御する':'攻撃する'
 $('play').disabled=!done&&(def?n<g.atk:!legal(chosen))
}
save();render()
