function paint(){
 const el=document.querySelector('canvas'),ctx=el.getContext('2d'),h=144,w=Math.round(el.clientWidth*h/el.clientHeight),m=w>>1
 if(!w||!isFinite(w))return
 el.width=w;el.height=h
 let seed=147,random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function box(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 let sky=ctx.createLinearGradient(0,0,0,129)
 ;['#241d4b','#594285','#a26096','#f89887','#ffd38a'].forEach((c,i)=>sky.addColorStop(i/4,c))
 box(0,0,w,h,sky)
 for(let i=0;i<w*.63;i++){
  let x=random(w),y=random(78);box(x,y,1,1,'#fff1c8aa')
  if(i%17==0){box(x-1,y,3,1,'#ffdda5');box(x,y-2,1,5,'#ffdda5')}
 }
 let moon=Math.floor(w*.2)
 for(let R of [26,21,16])for(let y=-R;y<=R;y++){
  let dx=Math.round(Math.sqrt(R*R-y*y));box(moon-dx,53+y,dx*2+1,1,R==16?'#ffebbb':'#ffbe8c20')
 }
 for(let i=0;i<w/9;i++){
  let x=random(w),y=50+random(37)
  for(let j=0;j<4;j++)box(x+random(22),y+random(5),5+random(30),1+random(2),'#ffbdac61')
 }
 for(let k=0;k<3;k++){
  let y=86+k*10
  for(let x=0;x<w;x++){
   y+=random(3)-1;y=Math.min(92+k*11,Math.max(76+k*10,y))
   let top=y+Math.sin(x/13+k)*5+Math.cos(x/28)*7
   box(x,top,1,70,['#955685','#603e75','#392955'][k])
  }
 }
 function tower(x,y,d){
  box(x-d,y,d*2,110-y,'#392752');box(x-d,y,3,107-y,'#60406e')
  box(x-d-1,y,2*d+2,3,'#281e43')
  for(let i=0;i<d*2;i++)box(x-d+Math.floor(i/2)-1,y-i,2*d+2-2*Math.floor(i/2),1,'#302044')
  box(x,y-d*2-6,1,9,'#392752');box(x+1,y-d*2-6,6,3,'#e46a77')
  for(let i=y+6;i<99;i+=9)box(x-1,i,2,4,'#ffbe76')
 }
 let t=Math.round(w*.82)
 box(t-21,76,43,31,'#392752')
 for(let i=-21;i<22;i+=5)box(t+i,73,3,4,'#392752')
 tower(t+11,61,5);tower(t-3,48,7);tower(t-17,66,5);tower(t+20,76,4);tower(t+3,72,5)
 for(let x=0;x<w;x++){
  let y=116-24*Math.exp(-(((x-t)/36)**2))+random(3)
  box(x,y,1,60,'#241c39')
  if(random(5)==0){
   let z=random(17)+4+Math.max(0,28-Math.min(x,w-x))
   for(let i=0;i<z;i++){let d=Math.floor((i%7+i)/5);box(x-d,y-z+i,2*d+1,1,'#241c39')}
  }
 }
 for(let i=0;i<4;i++){
  let a=37+i*6,b=110+i*6
  box(m-a,b,2*a,8,'#191729');box(m-a,b,2*a,1,'#d38a87')
  for(let x=m-a;x<m+a-1;x+=10)box(x,b+1,Math.min(9,m+a-x),3,['#58405b','#483657','#74506a'][random(3)])
 }
 box(0,134,w,10,'#191729')
 for(let i=0;i<w/4;i++)box(random(w),135+random(9),random(8),1,'#30253f')
 for(let side of [-1,1]){
  let x=m+side*Math.min(67,Math.floor(w*.36))
  box(x-2,101,4,29,'#151325');box(x-5,99,10,4,'#36233c');box(x-6,98,12,2,'#eb9869')
  let light=ctx.createRadialGradient(x,94,1,x,94,19);light.addColorStop(0,'#ff9f44aa');light.addColorStop(1,'#ff993300');box(x-19,75,38,38,light)
  for(let i=-4;i<=4;i++)box(x+i,89+Math.abs(i)+random(5),1,9-Math.abs(i),'#ff7638')
  box(x-2,93,5,5,'#fff2a0');box(x,90,2,6,'#fff2a0')
 }
}
new ResizeObserver(paint).observe(document.querySelector('canvas'))
