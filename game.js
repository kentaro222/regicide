  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }
const suits=['♥','♦','♠','♣'], ranks=' A23456789TJQK', power=['回復','補充','防御','倍撃']
const s=c=>Math.floor(c/13), r=c=>c%13+1, val=c=>[0,1,2,3,4,5,6,7,8,9,10,10,15,20][r(c)], rank=c=>r(c)==10?'10':ranks[r(c)], label=c=>suits[s(c)]+rank(c), sum=a=>a.reduce((n,c)=>n+val(c),0)
function mixed(a){shuffle(a);return a}
function start(){
 let deck=mixed(Array.from({length:52},(_,i)=>i).filter(c=>r(c)<=10))
 return {deck,hand:deck.splice(0,8),enemies:[10,11,12].flatMap(i=>mixed([i,i+13,i+26,i+39])),stage:0,hp:20,atk:10,field:[],pile:[],j:2,phase:'attack',logs:[]}
}
function legal(a){
 if(a.length==1)return true
 if(a.some(c=>r(c)==1))return a.length==2
 return a.length>1&&a.every(c=>r(c)==r(a[0]))&&sum(a)<=10
}
const foe=g=>g.enemies[g.stage]
function predict(g,a){
 let n=sum(a), immune=s(foe(g)), has=i=>a.some(c=>s(c)==i)&&i!=immune
 let heal=has(0)?Math.min(n,g.pile.length):0, draw=has(1)?Math.min(n,g.deck.length+heal,8-g.hand.length+a.length):0
 let hit=n*(has(3)?2:1), hp=g.hp-hit, atk=Math.max(0,g.atk-(has(2)?n:0))
 let details=[]
 if(has(0))details.push('♥ 回復'+heal+'枚')
 if(has(1))details.push('♦ 補充'+draw+'枚')
 if(has(2))details.push('♠ 攻撃−'+(g.atk-atk))
 if(has(3))details.push('♣ 2倍')
 if(a.some(c=>s(c)==immune))details.push(suits[immune]+' 無効')
 return {heal,draw,hit,hp,atk,details}
}
function move(g,a=[],joker=false){
 let def=g.phase=='defend', note='', enemy=foe(g)
 if(!def&&g.phase!='attack')return
 if(joker){
  if(!g.j||!g.deck.length)return
  g.pile.push(...g.hand);g.hand=g.deck.splice(0,8);g.j--;note='ジョーカーで手札を'+g.hand.length+'枚補充'
 }else{
  if(new Set(a).size!=a.length||!a.every(c=>g.hand.includes(c))||!(def?sum(a)>=g.atk:legal(a)))return
  let p=predict(g,a)
  g.hand=g.hand.filter(c=>!a.includes(c))
  note=a.map(label).join(' ')+'　'
  if(def){
   g.pile.push(...a);g.phase='attack';note+=sum(a)+'点で防御'
  }else{
   if(p.heal)g.deck.push(...mixed(g.pile).splice(0,p.heal))
   g.hand.push(...g.deck.splice(0,p.draw));g.field.push(...a)
   g.hp=p.hp;g.atk=p.atk
   note+=[p.hit+'ダメージ',...p.details].join(' · ')
   if(g.hp<=0){
    if(!g.hp)g.deck.unshift(enemy);else g.pile.push(enemy)
    note+='　'+label(enemy)+(!g.hp?' ぴったり撃破！ 山札の上へ':' 撃破！')
    g.pile.push(...g.field);g.field=[];g.stage++
    if(g.stage==12)g.phase='win'
    else {g.atk=val(foe(g));g.hp=g.atk*2}
   }else if(g.atk)g.phase='defend'
  }
 }
 if(g.phase!='win'&&(!g.j||!g.deck.length)&&(g.phase=='attack'?!g.hand.length:sum(g.hand)<g.atk)){
  note+=g.phase=='attack'?'　手札が尽きた':'　防御値が不足';g.phase='loss'
 }
 g.logs.unshift(note)
 return true
}
