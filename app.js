// ./js/app.js
// Main ES Module entry point for NovaArcade

import {
  logAdminNotification,
  submitPlayerReport,
  attachGlobalErrorReporter
} from './notifications.js';

const STORAGE_KEYS = {
  CUSTOM_GAMES: 'novaarcade_custom_games_v1',
  FAVORITES:    'novaarcade_favorites_v1',
  RECENT:       'novaarcade_recent_v1',
  USER:         'novaarcade_user_v1',
  SB_URL:       'novaarcade_sb_url',
  SB_KEY:       'novaarcade_sb_key'
};

const BUILTIN_GAMES_HTML = {
  neonOrbit: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#090d1f;overflow:hidden;font-family:sans-serif;touch-action:manipulation;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,R1,R2,ang=0,ring=0,score=0,best=0,over=false,obs=[],t=0;
    function resize(){W=c.width=innerWidth;H=c.height=innerHeight;const m=Math.min(W,H);R1=m*0.22;R2=m*0.35;}
    resize();addEventListener('resize',resize);
    function reset(){score=0;obs=[];over=false;ring=0;t=0;}
    function tap(){if(over)reset();else ring=1-ring;}
    addEventListener('pointerdown',tap);addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')tap();});
    function loop(){
      requestAnimationFrame(loop);t++;
      x.fillStyle='rgba(9,13,31,0.32)';x.fillRect(0,0,W,H);
      const cx=W/2,cy=H/2;
      [R1,R2].forEach((r,i)=>{x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.strokeStyle=i===ring?'#38bdf8':'rgba(255,255,255,0.16)';x.lineWidth=4;x.stroke();});
      if(!over){
        ang+=0.038+Math.min(score*0.0006,0.03);
        if(t%52===0)obs.push({a:ang+Math.PI+(Math.random()-0.5),r:Math.random()<0.5?0:1,passed:false});
      }
      const pr=ring===0?R1:R2,px=cx+Math.cos(ang)*pr,py=cy+Math.sin(ang)*pr;
      obs.forEach(o=>{
        if(!over)o.a-=0.022;
        const or=o.r===0?R1:R2,ox=cx+Math.cos(o.a)*or,oy=cy+Math.sin(o.a)*or;
        x.beginPath();x.arc(ox,oy,11,0,Math.PI*2);x.fillStyle='#ff4d6d';x.fill();
        if(!over&&Math.hypot(px-ox,py-oy)<20){over=true;best=Math.max(best,score);}
        if(!over&&!o.passed&&Math.abs(((ang-o.a)%(Math.PI*2)))<0.08){o.passed=true;score++;}
      });
      obs=obs.filter(o=>o.a>ang-Math.PI*3);
      x.beginPath();x.arc(px,py,12,0,Math.PI*2);x.fillStyle='#ffd166';x.shadowColor='#ffd166';x.shadowBlur=16;x.fill();x.shadowBlur=0;
      x.fillStyle='#fff';x.font='bold 28px sans-serif';x.textAlign='center';x.fillText(score,cx,54);
      x.font='14px sans-serif';x.fillStyle='#94a3b8';x.fillText('TAP OR SPACE TO SWITCH ORBIT',cx,H-24);
      if(over){x.fillStyle='rgba(9,13,31,0.78)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('GAME OVER',cx,cy-16);x.font='20px sans-serif';x.fillStyle='#ffd166';x.fillText('Score: '+score+'  •  Best: '+best,cx,cy+22);x.fillStyle='#38bdf8';x.font='bold 16px sans-serif';x.fillText('Tap to Play Again',cx,cy+60);}
    }loop();
  <\/script></body></html>`,

  brickSmash: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#121528;overflow:hidden;font-family:sans-serif;touch-action:none;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,px,pw=110,bx,by,vx,vy,score=0,bricks=[],over=false;
    const colors=['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93'];
    function init(){
      W=c.width=innerWidth;H=c.height=innerHeight;pw=Math.min(130,W*0.26);px=W/2-pw/2;
      bx=W/2;by=H-90;vx=4.2*(Math.random()<0.5?1:-1);vy=-4.8;score=0;over=false;bricks=[];
      const cols=Math.max(5,Math.floor(W/72)),rows=5,bw=(W-40)/cols;
      for(let r=0;r<rows;r++)for(let col=0;col<cols;col++)bricks.push({x:20+col*bw+3,y:70+r*28,w:bw-6,h:22,c:colors[r%colors.length],alive:true});
    }
    init();addEventListener('resize',init);
    addEventListener('pointermove',e=>{px=Math.max(8,Math.min(W-pw-8,e.clientX-pw/2));});
    addEventListener('pointerdown',()=>{if(over)init();});
    function loop(){
      requestAnimationFrame(loop);x.fillStyle='#121528';x.fillRect(0,0,W,H);
      if(!over){
        bx+=vx;by+=vy;
        if(bx<10||bx>W-10)vx*=-1;
        if(by<10)vy*=-1;
        if(by>H-46&&by<H-30&&bx>px&&bx<px+pw){vy=-Math.abs(vy)*1.02;vx+=((bx-(px+pw/2))/(pw/2))*2.2;}
        if(by>H+20)over=true;
        bricks.forEach(b=>{
          if(b.alive&&bx>b.x&&bx<b.x+b.w&&by>b.y&&by<b.y+b.h){b.alive=false;vy*=-1;score+=10;}
        });
        if(bricks.every(b=>!b.alive))init();
      }
      bricks.forEach(b=>{if(b.alive){x.fillStyle=b.c;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,6);x.fill();}});
      x.fillStyle='#38bdf8';x.beginPath();x.roundRect(px,H-42,pw,14,7);x.fill();
      x.fillStyle='#fff';x.beginPath();x.arc(bx,by,9,0,Math.PI*2);x.fill();
      x.font='bold 22px sans-serif';x.textAlign='left';x.fillText('SCORE: '+score,20,38);
      if(over){x.fillStyle='rgba(18,21,40,0.82)';x.fillRect(0,0,W,H);x.textAlign='center';x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('BALL LOST!',W/2,H/2-10);x.fillStyle='#ffca3a';x.font='20px sans-serif';x.fillText('Score: '+score+' — Tap to Restart',W/2,H/2+28);}
    }loop();
  <\/script></body></html>`,

  skyFlap: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:linear-gradient(#38bdf8,#bae6fd);overflow:hidden;font-family:sans-serif;touch-action:manipulation;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,by,vy,pipes=[],score=0,over=false,t=0;
    function reset(){W=c.width=innerWidth;H=c.height=innerHeight;by=H/2;vy=0;pipes=[];score=0;over=false;t=0;}
    reset();addEventListener('resize',reset);
    function flap(){if(over)reset();else vy=-7.6;}
    addEventListener('pointerdown',flap);addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')flap();});
    function loop(){
      requestAnimationFrame(loop);x.clearRect(0,0,W,H);
      if(!over){
        t++;vy+=0.42;by+=vy;
        if(t%95===0){const gap=155,top=60+Math.random()*(H-gap-140);pipes.push({x:W+40,top,gap,passed:false});}
        if(by<0||by>H-24)over=true;
      }
      const bx=Math.min(140,W*0.25);
      pipes.forEach(p=>{
        if(!over)p.x-=3.6;
        x.fillStyle='#10b981';x.fillRect(p.x,0,58,p.top);x.fillRect(p.x,p.top+p.gap,58,H);
        x.fillStyle='#059669';x.fillRect(p.x-4,p.top-18,66,18);x.fillRect(p.x-4,p.top+p.gap,66,18);
        if(!over&&bx+16>p.x&&bx-16<p.x+58&&(by-16<p.top||by+16>p.top+p.gap))over=true;
        if(!over&&!p.passed&&p.x+58<bx){p.passed=true;score++;}
      });
      pipes=pipes.filter(p=>p.x>-80);
      x.fillStyle='#fbbf24';x.beginPath();x.arc(bx,by,18,0,Math.PI*2);x.fill();
      x.fillStyle='#fff';x.beginPath();x.arc(bx+7,by-5,5,0,Math.PI*2);x.fill();
      x.fillStyle='#111';x.beginPath();x.arc(bx+9,by-5,2.5,0,Math.PI*2);x.fill();
      x.fillStyle='#f97316';x.beginPath();x.moveTo(bx+16,by);x.lineTo(bx+26,by+4);x.lineTo(bx+16,by+8);x.fill();
      x.fillStyle='#fff';x.font='bold 42px sans-serif';x.textAlign='center';x.strokeStyle='rgba(0,0,0,0.25)';x.lineWidth=5;x.strokeText(score,W/2,64);x.fillText(score,W/2,64);
      if(over){x.fillStyle='rgba(15,23,42,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('CRASHED!',W/2,H/2-12);x.fillStyle='#fde047';x.font='20px sans-serif';x.fillText('Score: '+score+' — Tap to Fly Again',W/2,H/2+26);}
    }loop();
  <\/script></body></html>`,

  turboDrift: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#1e293b;overflow:hidden;font-family:sans-serif;touch-action:manipulation;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,lane=1,cars=[],score=0,over=false,t=0;
    function reset(){W=c.width=innerWidth;H=c.height=innerHeight;lane=1;cars=[];score=0;over=false;t=0;}
    reset();addEventListener('resize',reset);
    addEventListener('pointerdown',e=>{if(over)return reset();if(e.clientX<W/2)lane=Math.max(0,lane-1);else lane=Math.min(2,lane+1);});
    addEventListener('keydown',e=>{if(over&&(e.code==='Space'||e.code==='Enter'))return reset();if(e.code==='ArrowLeft'||e.code==='KeyA')lane=Math.max(0,lane-1);if(e.code==='ArrowRight'||e.code==='KeyD')lane=Math.min(2,lane+1);});
    function loop(){
      requestAnimationFrame(loop);x.fillStyle='#0f172a';x.fillRect(0,0,W,H);
      const rw=Math.min(360,W*0.86),rx=(W-rw)/2,lw=rw/3;
      x.fillStyle='#334155';x.fillRect(rx,0,rw,H);
      x.strokeStyle='rgba(255,255,255,0.35)';x.setLineDash([24,24]);x.lineDashOffset=-t*9;x.lineWidth=4;
      [1,2].forEach(i=>{x.beginPath();x.moveTo(rx+lw*i,0);x.lineTo(rx+lw*i,H);x.stroke();});x.setLineDash([]);
      if(!over){
        t++;score++;
        if(t%44===0)cars.push({l:Math.floor(Math.random()*3),y:-90,c:['#ef4444','#f59e0b','#a855f7'][Math.floor(Math.random()*3)]});
      }
      const px=rx+lane*lw+lw/2-22,py=H-120;
      cars.forEach(car=>{
        if(!over)car.y+=7+Math.min(score*0.003,6);
        const cx=rx+car.l*lw+lw/2-22;
        x.fillStyle=car.c;x.beginPath();x.roundRect(cx,car.y,44,76,10);x.fill();
        x.fillStyle='#0f172a';x.fillRect(cx+6,car.y+14,32,16);
        if(!over&&car.l===lane&&Math.abs(car.y-py)<68)over=true;
      });
      cars=cars.filter(car=>car.y<H+100);
      x.fillStyle='#38bdf8';x.beginPath();x.roundRect(px,py,44,76,10);x.fill();
      x.fillStyle='#e0f2fe';x.fillRect(px+6,py+12,32,18);
      x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('DIST: '+Math.floor(score/5)+'m',W/2,38);
      x.font='13px sans-serif';x.fillStyle='#94a3b8';x.fillText('TAP LEFT / RIGHT SIDE TO STEER',W/2,H-18);
      if(over){x.fillStyle='rgba(15,23,42,0.82)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('WRECKED!',W/2,H/2-12);x.fillStyle='#38bdf8';x.font='20px sans-serif';x.fillText('Distance: '+Math.floor(score/5)+'m — Tap to Race Again',W/2,H/2+26);}
    }loop();
  <\/script></body></html>`,

  colorMatch2048: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#faf8ef;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;touch-action:none;user-select:none}h2{margin:0 0 10px;color:#776e65}#grid{display:grid;grid-template-columns:repeat(4,72px);gap:10px;background:#bbada0;padding:10px;border-radius:12px}.cell{width:72px;height:72px;border-radius:8px;display:grid;place-items:center;font-weight:800;font-size:24px;color:#776e65;background:#cdc1b4}button{margin-top:14px;padding:10px 20px;border:none;border-radius:99px;background:#8f7a66;color:#fff;font-weight:700;cursor:pointer}</style></head><body><h2>2048 POCKET • Score: <span id="sc">0</span></h2><div id="grid"></div><button onclick="init()">New Game</button><script>
    let b,sc=0,sx,sy;
    const pal={0:'#cdc1b4',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
    function add(){const e=[];b.forEach((v,i)=>{if(!v)e.push(i);});if(e.length)b[e[Math.floor(Math.random()*e.length)]]=Math.random()<0.9?2:4;}
    function draw(){const g=document.getElementById('grid');g.innerHTML='';b.forEach(v=>{const d=document.createElement('div');d.className='cell';d.textContent=v||'';d.style.background=pal[v]||'#3c3a32';d.style.color=v>4?'#f9f6f2':'#776e65';g.appendChild(d);});document.getElementById('sc').textContent=sc;}
    function slide(r){let a=r.filter(Boolean);for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;sc+=a[i];a.splice(i+1,1);}while(a.length<4)a.push(0);return a;}
    function move(dir){
      const prev=b.join(',');
      for(let i=0;i<4;i++){
        let r=[0,1,2,3].map(j=>dir<2?b[i*4+j]:b[j*4+i]);
        if(dir===1||dir===3)r.reverse();
        r=slide(r);
        if(dir===1||dir===3)r.reverse();
        [0,1,2,3].forEach(j=>{if(dir<2)b[i*4+j]=r[j];else b[j*4+i]=r[j];});
      }
      if(b.join(',')!==prev){add();draw();}
    }
    function init(){b=Array(16).fill(0);sc=0;add();add();draw();}
    addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(0);if(e.key==='ArrowRight')move(1);if(e.key==='ArrowUp')move(2);if(e.key==='ArrowDown')move(3);});
    addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;});
    addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>24){if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:0);else move(dy>0?3:2);}});
    init();
  <\/script></body></html>`,

  snakePulse: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#0b132b;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;color:#fff;font-family:sans-serif;touch-action:none;user-select:none}canvas{background:#1c2541;border-radius:16px;border:3px solid #3a506b}</style></head><body><div style="margin-bottom:10px;font-weight:800;font-size:20px">SNAKE PULSE • <span id="s">0</span></div><canvas id="c" width="340" height="340"></canvas><div style="margin-top:10px;font-size:13px;color:#94a3b8">Swipe or Arrow Keys to Turn</div><script>
    const c=document.getElementById('c'),x=c.getContext('2d'),N=17,S=20;
    let sn,dir,food,sc,sx,sy;
    function init(){sn=[{x:8,y:8},{x:7,y:8}];dir={x:1,y:0};food={x:12,y:8};sc=0;document.getElementById('s').textContent=0;}
    init();
    function setDir(nx,ny){if(nx!==-dir.x||ny!==-dir.y)dir={x:nx,y:ny};}
    addEventListener('keydown',e=>{if(e.key==='ArrowUp')setDir(0,-1);if(e.key==='ArrowDown')setDir(0,1);if(e.key==='ArrowLeft')setDir(-1,0);if(e.key==='ArrowRight')setDir(1,0);});
    addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;});
    addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>20){if(Math.abs(dx)>Math.abs(dy))setDir(dx>0?1:-1,0);else setDir(0,dy>0?1:-1);}});
    setInterval(()=>{
      const h={x:(sn[0].x+dir.x+N)%N,y:(sn[0].y+dir.y+N)%N};
      if(sn.some(p=>p.x===h.x&&p.y===h.y))return init();
      sn.unshift(h);
      if(h.x===food.x&&h.y===food.y){sc+=10;document.getElementById('s').textContent=sc;food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)};}
      else sn.pop();
      x.clearRect(0,0,340,340);
      x.fillStyle='#ff4d6d';x.beginPath();x.arc(food.x*S+S/2,food.y*S+S/2,8,0,Math.PI*2);x.fill();
      sn.forEach((p,i)=>{x.fillStyle=i===0?'#6fffe9':'#5bc0be';x.beginPath();x.roundRect(p.x*S+1,p.y*S+1,S-2,S-2,6);x.fill();});
    },115);
  <\/script></body></html>`,

  pongDuel: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#111827;overflow:hidden;font-family:sans-serif;touch-action:none;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,p1,p2,bx,by,vx,vy,s1=0,s2=0;
    function reset(){W=c.width=innerWidth;H=c.height=innerHeight;p1=W/2-55;p2=W/2-55;bx=W/2;by=H/2;vx=4*(Math.random()<0.5?1:-1);vy=5;}
    reset();addEventListener('resize',reset);
    addEventListener('pointermove',e=>{if(e.clientY>H/2)p1=Math.max(10,Math.min(W-120,e.clientX-55));else p2=Math.max(10,Math.min(W-120,e.clientX-55));});
    function loop(){
      requestAnimationFrame(loop);x.fillStyle='#111827';x.fillRect(0,0,W,H);
      x.strokeStyle='rgba(255,255,255,0.15)';x.setLineDash([12,12]);x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
      bx+=vx;by+=vy;
      if(bx<10||bx>W-10)vx*=-1;
      p2+=((bx-55)-p2)*0.07;p2=Math.max(10,Math.min(W-120,p2));
      if(by>H-42&&by<H-26&&bx>p1&&bx<p1+110){vy=-Math.abs(vy)*1.03;vx+=((bx-(p1+55))/55)*2;}
      if(by<42&&by>26&&bx>p2&&bx<p2+110){vy=Math.abs(vy)*1.03;}
      if(by<0){s1++;bx=W/2;by=H/2;vy=5;}
      if(by>H){s2++;bx=W/2;by=H/2;vy=-5;}
      x.fillStyle='#f43f5e';x.beginPath();x.roundRect(p2,26,110,14,7);x.fill();
      x.fillStyle='#38bdf8';x.beginPath();x.roundRect(p1,H-40,110,14,7);x.fill();
      x.fillStyle='#fff';x.beginPath();x.arc(bx,by,10,0,Math.PI*2);x.fill();
      x.font='bold 26px sans-serif';x.fillStyle='rgba(255,255,255,0.4)';x.fillText(s2,24,H/2-18);x.fillText(s1,24,H/2+38);
    }loop();
  <\/script></body></html>`,

  penaltyKick: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>body{margin:0;background:#15803d;overflow:hidden;font-family:sans-serif;touch-action:manipulation;user-select:none}canvas{display:block}</style></head><body><canvas id="c"></canvas><script>
    const c=document.getElementById('c'),x=c.getContext('2d');
    let W,H,bx,by,tx,ty,kicking=false,gkX,gkDir=1,goals=0,shots=0,msg='TAP GOAL TO SHOOT!';
    function init(){W=c.width=innerWidth;H=c.height=innerHeight;bx=W/2;by=H-90;gkX=W/2;kicking=false;}
    init();addEventListener('resize',init);
    addEventListener('pointerdown',e=>{if(kicking)return;tx=e.clientX;ty=Math.min(e.clientY,210);kicking=true;shots++;});
    function loop(){
      requestAnimationFrame(loop);x.fillStyle='#16a34a';x.fillRect(0,0,W,H);
      const gw=Math.min(340,W*0.8),gx=(W-gw)/2;
      x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(gx,70,gw,130);
      gkX+=gkDir*(3.4+goals*0.25);if(gkX<gx+35||gkX>gx+gw-35)gkDir*=-1;
      x.fillStyle='#facc15';x.beginPath();x.roundRect(gkX-28,135,56,62,10);x.fill();
      if(kicking){
        bx+=(tx-bx)*0.14;by+=(ty-by)*0.14;
        if(Math.hypot(tx-bx,ty-by)<12){
          kicking=false;
          if(bx>gx&&bx<gx+gw&&by>70&&by<200&&Math.abs(bx-gkX)>36){goals++;msg='⚽ GOOOAL!!';}
          else msg='🧤 SAVED / MISSED!';
          setTimeout(()=>{bx=W/2;by=H-90;},550);
        }
      }
      x.fillStyle='#fff';x.beginPath();x.arc(bx,by,18,0,Math.PI*2);x.fill();
      x.fillStyle='#111';x.beginPath();x.arc(bx,by,7,0,Math.PI*2);x.fill();
      x.fillStyle='#fff';x.font='bold 24px sans-serif';x.textAlign='center';x.fillText('GOALS: '+goals+' / '+shots,W/2,42);
      x.font='bold 18px sans-serif';x.fillStyle='#fef08a';x.fillText(msg,W/2,H-26);
    }loop();
  <\/script></body></html>`
};

const DEFAULT_GAMES = [
  {
    id: 'neon-orbit-dash',
    title: 'Neon Orbit Dash',
    category: 'Arcade',
    emoji: '🚀',
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
    badge: 'HOT',
    size: 'tile-lg',
    rating: 4.9,
    plays: 14820,
    mobileReady: true,
    controls: 'Tap screen or press Spacebar to switch orbital rings',
    desc: 'Jump between glowing orbital rings at high speed and dodge crimson energy nodes!',
    srcdoc: BUILTIN_GAMES_HTML.neonOrbit
  },
  {
    id: 'turbo-lane-drift',
    title: 'Turbo Lane Drift',
    category: 'Racing',
    emoji: '🏎️',
    gradient: 'linear-gradient(135deg, #F97316 0%, #EF4444 100%)',
    badge: 'HOT',
    size: 'tile-wide',
    rating: 4.8,
    plays: 11340,
    mobileReady: true,
    controls: 'Tap Left/Right side of screen or Left/Right Arrow keys',
    desc: 'Weave through high-speed highway traffic in this sleek mobile & desktop racer.',
    srcdoc: BUILTIN_GAMES_HTML.turboDrift
  },
  {
    id: 'brick-breaker-blitz',
    title: 'Brick Breaker Blitz',
    category: 'Action',
    emoji: '🧱',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
    badge: 'NEW',
    size: '',
    rating: 4.7,
    plays: 9420,
    mobileReady: true,
    controls: 'Slide finger or move mouse to control paddle',
    desc: 'Smash rainbow neon blocks with precision angled shots.',
    srcdoc: BUILTIN_GAMES_HTML.brickSmash
  },
  {
    id: '2048-pocket-edition',
    title: '2048 Pocket',
    category: 'Puzzle',
    emoji: '🧩',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    badge: 'MOBILE',
    size: '',
    rating: 4.9,
    plays: 19200,
    mobileReady: true,
    controls: 'Swipe in any direction or use Arrow keys',
    desc: 'Merge matching tiles to reach the legendary 2048 block.',
    srcdoc: BUILTIN_GAMES_HTML.colorMatch2048
  },
  {
    id: 'sky-flap-adventure',
    title: 'Sky Flap',
    category: 'Arcade',
    emoji: '🐤',
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #10B981 100%)',
    badge: '',
    size: '',
    rating: 4.6,
    plays: 8760,
    mobileReady: true,
    controls: 'Tap anywhere or press Spacebar to flap',
    desc: 'Navigate emerald pipes in crisp 60FPS arcade flight.',
    srcdoc: BUILTIN_GAMES_HTML.skyFlap
  },
  {
    id: 'snake-pulse-neon',
    title: 'Snake Pulse',
    category: 'Arcade',
    emoji: '🐍',
    gradient: 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
    badge: 'MOBILE',
    size: 'tile-wide',
    rating: 4.8,
    plays: 12100,
    mobileReady: true,
    controls: 'Swipe on touchscreens or press Arrow keys',
    desc: 'Wrap-around neon grid snake with ultra-responsive touch swipe controls.',
    srcdoc: BUILTIN_GAMES_HTML.snakePulse
  },
  {
    id: 'penalty-kick-pro',
    title: 'Penalty Kick Pro',
    category: 'Sports',
    emoji: '⚽',
    gradient: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)',
    badge: 'NEW',
    size: '',
    rating: 4.7,
    plays: 7850,
    mobileReady: true,
    controls: 'Tap or click anywhere inside the goal net to curve your shot',
    desc: 'Beat the agile goalkeeper and rack up consecutive penalty goals!',
    srcdoc: BUILTIN_GAMES_HTML.penaltyKick
  },
  {
    id: 'cyber-pong-duel',
    title: 'Cyber Pong Duel',
    category: 'Multiplayer',
    emoji: '🏓',
    gradient: 'linear-gradient(135deg, #6366F1 0%, #312E81 100%)',
    badge: '',
    size: '',
    rating: 4.6,
    plays: 6430,
    mobileReady: true,
    controls: 'Drag bottom paddle (or play 2-player on one touchscreen!)',
    desc: 'Fast-paced table duel supporting both solo AI challenge and local 2-player touch!',
    srcdoc: BUILTIN_GAMES_HTML.pongDuel
  }
];

const state = {
  games: [...DEFAULT_GAMES],
  favorites: JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]'),
  recent: JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT) || '[]'),
  user: JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null'),
  activeCategory: 'All',
  onlyFavorites: false,
  searchQuery: '',
  sortBy: 'featured',
  currentGame: null,
  authMode: 'login',
  supabase: null
};

function initSupabaseClient() {
  const url = localStorage.getItem(STORAGE_KEYS.SB_URL);
  const key = localStorage.getItem(STORAGE_KEYS.SB_KEY);
  if (url && key && window.supabase) {
    try {
      state.supabase = window.supabase.createClient(url, key);
      const banner = document.getElementById('cloudStatusBanner');
      if (banner) {
        banner.innerHTML = `<strong>✅ Cloud Connected:</strong> Synced with Supabase (<code>${new URL(url).hostname}</code>).`;
      }
      const urlInput = document.getElementById('sbUrlInput');
      const keyInput = document.getElementById('sbKeyInput');
      if (urlInput) urlInput.value = url;
      if (keyInput) keyInput.value = key;
      fetchCloudGames();
    } catch (err) {
      console.warn('Supabase init warning:', err);
    }
  }
}

async function fetchCloudGames() {
  if (!state.supabase) return;
  try {
    const { data, error } = await state.supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      const cloudMapped = data.map(g => ({
        id: 'cloud-' + g.id,
        title: g.title,
        category: g.category || 'Arcade',
        emoji: g.emoji || '🎮',
        thumb: g.thumb_url || '',
        gradient: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
        badge: 'CLOUD',
        size: '',
        rating: g.rating || 4.8,
        plays: g.plays || 100,
        mobileReady: true,
        controls: g.description || 'Touch or Keyboard Controls',
        desc: g.description || 'Community cloud game',
        embedUrl: g.embed_url
      }));
      mergeAllGames(cloudMapped);
    }
  } catch (e) {
    console.warn('Cloud fetch skipped:', e);
  }
}

function mergeAllGames(cloudGames = []) {
  const customLocal = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_GAMES) || '[]');
  state.games = [...cloudGames, ...customLocal, ...DEFAULT_GAMES];
  renderAll();
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

function updateUserUI() {
  const openAuthBtn = document.getElementById('openAuthBtn');
  const chip = document.getElementById('userProfileChip');
  const statusTitle = document.getElementById('playerStatusTitle');
  const statusSub = document.getElementById('playerStatusSub');
  const xpFill = document.getElementById('xpBarFill');

  if (state.user) {
    if (openAuthBtn) openAuthBtn.style.display = 'none';
    if (chip) chip.style.display = 'flex';
    const xp = state.user.xp || 0;
    const level = Math.floor(xp / 100) + 1;
    const progress = xp % 100;

    const avatarEl = document.getElementById('userAvatarLetter');
    const nameEl = document.getElementById('userDisplayName');
    const lvlEl = document.getElementById('userLevelText');
    if (avatarEl) avatarEl.textContent = (state.user.name || 'P')[0].toUpperCase();
    if (nameEl) nameEl.textContent = state.user.name;
    if (lvlEl) lvlEl.textContent = `Lvl ${level} • ${xp} XP`;

    if (statusTitle) statusTitle.textContent = `🏆 Welcome back, ${state.user.name}!`;
    if (statusSub) statusSub.textContent = `Arcade Level ${level} (${progress}/100 XP to next level) • ${state.favorites.length} saved games`;
    if (xpFill) xpFill.style.width = `${Math.max(10, progress)}%`;

    const loggedOutView = document.getElementById('authLoggedOutView');
    const loggedInView = document.getElementById('authLoggedInView');
    if (loggedOutView) loggedOutView.style.display = 'none';
    if (loggedInView) loggedInView.style.display = 'block';

    const modalName = document.getElementById('profileModalName');
    const modalEmail = document.getElementById('profileModalEmail');
    const modalStats = document.getElementById('profileStatsSummary');
    if (modalName) modalName.textContent = `${state.user.name} (Level ${level})`;
    if (modalEmail) modalEmail.textContent = state.user.email;
    if (modalStats) modalStats.textContent = `Level ${level} • ${xp} XP • ${state.favorites.length} Favorites`;
  } else {
    if (openAuthBtn) openAuthBtn.style.display = 'inline-flex';
    if (chip) chip.style.display = 'none';
    if (statusTitle) statusTitle.textContent = '🎮 Guest Arcade Pass';
    if (statusSub) statusSub.textContent = 'Sign in to sync your XP, favorites & custom games across mobile & desktop!';
    if (xpFill) xpFill.style.width = '15%';

    const loggedOutView = document.getElementById('authLoggedOutView');
    const loggedInView = document.getElementById('authLoggedInView');
    if (loggedOutView) loggedOutView.style.display = 'block';
    if (loggedInView) loggedInView.style.display = 'none';
  }
}

function awardXP(amount) {
  if (!state.user) return;
  state.user.xp = (state.user.xp || 0) + amount;
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
  updateUserUI();
}

function toggleFavorite(gameId, e) {
  if (e) e.stopPropagation();
  const idx = state.favorites.indexOf(gameId);
  if (idx === -1) {
    state.favorites.push(gameId);
    showToast('❤️ Added to Favorites!');
  } else {
    state.favorites.splice(idx, 1);
    showToast('💔 Removed from Favorites');
  }
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(state.favorites));
  updateFavBadge();
  updateUserUI();
  renderAll();
  if (state.currentGame && state.currentGame.id === gameId) {
    updatePlayerFavButton();
  }
}

function updateFavBadge() {
  const badge = document.getElementById('favCountBadge');
  if (badge) badge.textContent = state.favorites.length;
}

function recordRecentPlay(gameId) {
  state.recent = [gameId, ...state.recent.filter(id => id !== gameId)].slice(0, 6);
  localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(state.recent));
  renderRecentSection();
}

function createGameCardElement(game, compact = false) {
  const isFav = state.favorites.includes(game.id);
  const card = document.createElement('article');
  card.className = `game-card ${!compact && game.size ? game.size : ''}`;
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Play ${game.title}`);

  let badgeHtml = '';
  if (game.badge === 'HOT') badgeHtml = `<span class="tag-pill tag-hot">🔥 HOT</span>`;
  else if (game.badge === 'NEW') badgeHtml = `<span class="tag-pill tag-new">✨ NEW</span>`;
  else if (game.badge === 'CLOUD') badgeHtml = `<span class="tag-pill tag-cloud">☁️ CLOUD</span>`;
  else if (game.mobileReady) badgeHtml = `<span class="tag-pill tag-mobile">📱 TOUCH</span>`;
  else badgeHtml = `<span></span>`;

  const visualHtml = game.thumb
    ? `<img src="${game.thumb}" alt="${game.title}" class="game-thumb" loading="lazy" />`
    : `<div class="game-thumb-art" style="background:${game.gradient || 'linear-gradient(135deg,#4361EE,#7209B7)'};">${game.emoji || '🎮'}</div>`;

  card.innerHTML = `
    ${visualHtml}
    <div class="game-badges">
      ${badgeHtml}
      <button type="button" class="fav-btn ${isFav ? 'active' : ''}" title="${isFav ? 'Remove Favorite' : 'Save Favorite'}">
        ${isFav ? '❤️' : '🤍'}
      </button>
    </div>
    <div class="play-hover-pill">▶ PLAY</div>
    <div class="game-overlay">
      <div class="game-title">${game.title}</div>
      <div class="game-meta-row">
        <span>${game.category}</span>
        <span>⭐ ${Number(game.rating || 4.8).toFixed(1)}</span>
      </div>
    </div>
  `;

  card.querySelector('.fav-btn').addEventListener('click', (e) => toggleFavorite(game.id, e));
  card.addEventListener('click', () => launchGame(game));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      launchGame(game);
    }
  });

  return card;
}

function renderRecentSection() {
  const section = document.getElementById('recentSection');
  const grid = document.getElementById('recentGrid');
  if (!section || !grid) return;

  const recentGames = state.recent
    .map(id => state.games.find(g => g.id === id))
    .filter(Boolean);

  if (recentGames.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';
  const countEl = document.getElementById('recentCount');
  if (countEl) countEl.textContent = recentGames.length;
  grid.innerHTML = '';
  recentGames.forEach(g => grid.appendChild(createGameCardElement(g, true)));
}

function getFilteredGames() {
  let list = [...state.games];

  if (state.onlyFavorites) {
    list = list.filter(g => state.favorites.includes(g.id));
  } else if (state.activeCategory !== 'All') {
    if (state.activeCategory === 'Mobile') {
      list = list.filter(g => g.mobileReady);
    } else {
      list = list.filter(g => g.category.toLowerCase() === state.activeCategory.toLowerCase());
    }
  }

  if (state.searchQuery.trim()) {
    const q = state.searchQuery.trim().toLowerCase();
    list = list.filter(g =>
      g.title.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q) ||
      (g.desc && g.desc.toLowerCase().includes(q))
    );
  }

  if (state.sortBy === 'popular') {
    list.sort((a, b) => (b.plays || 0) - (a.plays || 0));
  } else if (state.sortBy === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (state.sortBy === 'newest') {
    list.reverse();
  }

  return list;
}

function renderAll() {
  const grid = document.getElementById('gamesGrid');
  const empty = document.getElementById('emptyState');
  const heading = document.getElementById('catalogHeading');
  const countEl = document.getElementById('catalogCount');
  if (!grid) return;

  const filtered = getFilteredGames();

  if (heading) {
    if (state.onlyFavorites) {
      heading.textContent = '❤️ Your Favorite Games';
    } else if (state.searchQuery.trim()) {
      heading.textContent = `🔍 Search Results for "${state.searchQuery.trim()}"`;
    } else if (state.activeCategory !== 'All') {
      heading.textContent = `🎯 ${state.activeCategory} Games`;
    } else {
      heading.textContent = '🔥 Popular HTML5 & Mobile Games';
    }
  }

  if (countEl) countEl.textContent = filtered.length;
  grid.innerHTML = '';

  if (filtered.length === 0) {
    if (empty) empty.style.display = 'block';
  } else {
    if (empty) empty.style.display = 'none';
    filtered.forEach(game => grid.appendChild(createGameCardElement(game, false)));
  }

  renderRecentSection();
}

function launchGame(game) {
  state.currentGame = game;
  const overlay = document.getElementById('playerOverlay');
  const iframe = document.getElementById('gameIframe');
  const loader = document.getElementById('iframeLoader');
  const titleEl = document.getElementById('playerTitle');
  const hintEl = document.getElementById('playerControlsHint');

  if (titleEl) titleEl.textContent = `${game.emoji || '🎮'} ${game.title}`;
  if (hintEl) hintEl.textContent = `🎮 Controls: ${game.controls || 'Mouse / Touch Tap or Keyboard'}`;
  updatePlayerFavButton();

  if (loader) loader.classList.remove('hidden');
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  if (iframe) {
    iframe.removeAttribute('src');
    iframe.removeAttribute('srcdoc');

    setTimeout(() => {
      if (game.srcdoc) {
        iframe.srcdoc = game.srcdoc;
      } else if (game.embedUrl) {
        iframe.src = game.embedUrl;
      }
    }, 60);

    iframe.onload = () => {
      if (loader) loader.classList.add('hidden');
    };
  }

  recordRecentPlay(game.id);
  awardXP(25);
}

function closePlayer() {
  const overlay = document.getElementById('playerOverlay');
  const iframe = document.getElementById('gameIframe');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
  if (iframe) {
    iframe.removeAttribute('src');
    iframe.removeAttribute('srcdoc');
  }
  state.currentGame = null;
}

function updatePlayerFavButton() {
  if (!state.currentGame) return;
  const btn = document.getElementById('playerFavBtn');
  if (!btn) return;
  const isFav = state.favorites.includes(state.currentGame.id);
  btn.textContent = isFav ? '❤️ Saved' : '🤍 Save';
  btn.classList.toggle('active', isFav);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function resetAllFilters() {
  state.activeCategory = 'All';
  state.onlyFavorites = false;
  state.searchQuery = '';
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  if (searchInput) searchInput.value = '';
  if (searchClearBtn) searchClearBtn.classList.remove('visible');
  document.getElementById('favFilterBtn')?.classList.remove('active');
  document.querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === 'All'));
  renderAll();
}

function bindEvents() {
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');

  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    searchClearBtn?.classList.toggle('visible', state.searchQuery.length > 0);
    renderAll();
  });

  searchClearBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    state.searchQuery = '';
    searchClearBtn.classList.remove('visible');
    renderAll();
  });

  document.getElementById('categoryBar')?.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    state.activeCategory = pill.dataset.cat;
    state.onlyFavorites = false;
    document.getElementById('favFilterBtn')?.classList.remove('active');
    renderAll();
  });

  document.getElementById('favFilterBtn')?.addEventListener('click', () => {
    state.onlyFavorites = !state.onlyFavorites;
    document.getElementById('favFilterBtn')?.classList.toggle('active', state.onlyFavorites);
    renderAll();
  });

  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderAll();
  });

  document.getElementById('resetFiltersBtn')?.addEventListener('click', resetAllFilters);
  document.getElementById('brandHomeBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    resetAllFilters();
  });

  document.getElementById('heroFeaturedCard')?.addEventListener('click', () => {
    launchGame(state.games.find(g => g.id === 'neon-orbit-dash') || state.games[0]);
  });

  document.getElementById('randomGameBtn')?.addEventListener('click', () => {
    const pick = state.games[Math.floor(Math.random() * state.games.length)];
    if (pick) launchGame(pick);
  });

  document.getElementById('clearRecentBtn')?.addEventListener('click', () => {
    state.recent = [];
    localStorage.removeItem(STORAGE_KEYS.RECENT);
    renderRecentSection();
    showToast('🧹 Play history cleared');
  });

  document.getElementById('closePlayerBtn')?.addEventListener('click', closePlayer);
  document.getElementById('playerFavBtn')?.addEventListener('click', () => {
    if (state.currentGame) toggleFavorite(state.currentGame.id);
  });

  document.getElementById('toggleMobileViewBtn')?.addEventListener('click', (e) => {
    const shell = document.getElementById('iframeShell');
    if (!shell) return;
    shell.classList.toggle('mobile-mode');
    e.currentTarget.classList.toggle('active', shell.classList.contains('mobile-mode'));
  });

  document.getElementById('reloadGameBtn')?.addEventListener('click', () => {
    if (state.currentGame) launchGame(state.currentGame);
  });

  document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
    const shell = document.getElementById('iframeShell');
    if (!shell) return;
    if (!document.fullscreenElement) {
      shell.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll('.modal-backdrop').forEach(bg => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.remove('open');
    });
  });

  document.getElementById('openAuthBtn')?.addEventListener('click', () => openModal('authModal'));
  document.getElementById('userProfileChip')?.addEventListener('click', () => openModal('authModal'));

  document.getElementById('tabLoginBtn')?.addEventListener('click', () => {
    state.authMode = 'login';
    document.getElementById('tabLoginBtn')?.classList.add('active');
    document.getElementById('tabSignupBtn')?.classList.remove('active');
    const userGroup = document.getElementById('usernameFieldGroup');
    if (userGroup) userGroup.style.display = 'none';
    const submitBtn = document.getElementById('authSubmitBtn');
    if (submitBtn) submitBtn.textContent = '🚀 Sign In & Sync';
  });

  document.getElementById('tabSignupBtn')?.addEventListener('click', () => {
    state.authMode = 'signup';
    document.getElementById('tabSignupBtn')?.classList.add('active');
    document.getElementById('tabLoginBtn')?.classList.remove('active');
    const userGroup = document.getElementById('usernameFieldGroup');
    if (userGroup) userGroup.style.display = 'block';
    const submitBtn = document.getElementById('authSubmitBtn');
    if (submitBtn) submitBtn.textContent = '✨ Create Arcade Account';
  });

  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail')?.value.trim() || '';
    const password = document.getElementById('authPassword')?.value || '';
    const username = document.getElementById('authUsername')?.value.trim() || email.split('@')[0];

    if (state.supabase) {
      try {
        if (state.authMode === 'signup') {
          const { error } = await state.supabase.auth.signUp({
            email,
            password,
            options: { data: { username } }
          });
          if (error) throw error;
          showToast('🎉 Cloud account created! Check email or sign in.');
        } else {
          const { data, error } = await state.supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          state.user = {
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.username || username,
            xp: 50
          };
        }
      } catch (err) {
        showToast('⚠️ ' + (err.message || 'Auth error'));
        return;
      }
    } else {
      state.user = { id: 'local-' + Date.now(), email, name: username, xp: 50 };
    }

    if (state.user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
      updateUserUI();
      closeModal('authModal');
      showToast(`👋 Welcome, ${state.user.name}! (+50 XP)`);
    }
  });

  document.getElementById('quickDemoLoginBtn')?.addEventListener('click', () => {
    state.user = {
      id: 'demo-player',
      email: 'pro.gamer@novaarcade.io',
      name: 'NovaPlayer',
      xp: 120
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
    updateUserUI();
    closeModal('authModal');
    showToast('⚡ Signed in as NovaPlayer (Level 2)!');
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    if (state.supabase) await state.supabase.auth.signOut();
    state.user = null;
    localStorage.removeItem(STORAGE_KEYS.USER);
    updateUserUI();
    closeModal('authModal');
    showToast('👋 Signed out');
  });

  document.getElementById('openAddGameBtn')?.addEventListener('click', () => openModal('addGameModal'));

  document.getElementById('addGameForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('newGameTitle')?.value.trim() || '';
    const embedUrl = document.getElementById('newGameUrl')?.value.trim() || '';
    const category = document.getElementById('newGameCategory')?.value || 'Arcade';
    const emoji = document.getElementById('newGameEmoji')?.value.trim() || '🎮';
    const thumb = document.getElementById('newGameThumb')?.value.trim() || '';
    const desc = document.getElementById('newGameDesc')?.value.trim() || 'Touch or Keyboard Controls';

    const newGame = {
      id: 'custom-' + Date.now(),
      title,
      category,
      emoji,
      thumb,
      gradient: 'linear-gradient(135deg, #4361EE 0%, #EC4899 100%)',
      badge: 'NEW',
      size: '',
      rating: 5.0,
      plays: 1,
      mobileReady: true,
      controls: desc,
      desc,
      embedUrl
    };

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_GAMES) || '[]');
    existing.unshift(newGame);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_GAMES, JSON.stringify(existing));

    if (state.supabase) {
      try {
        await state.supabase.from('games').insert([{
          title,
          embed_url: embedUrl,
          category,
          emoji,
          thumb_url: thumb || null,
          description: desc
        }]);
      } catch (err) {
        console.warn('Cloud insert skipped:', err);
      }
    }

    await logAdminNotification(state.supabase, {
      event_type: 'new_game',
      title: `New Game Added: ${title}`,
      message: `Category: ${category} • URL: ${embedUrl}`,
      metadata: { category, embedUrl }
    });

    mergeAllGames();
    awardXP(100);
    e.target.reset();
    closeModal('addGameModal');
    showToast(`🎉 "${title}" published! (+100 XP)`);
  });

  document.getElementById('cloudConfigBtn')?.addEventListener('click', () => openModal('cloudModal'));

  document.getElementById('cloudConfigForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('sbUrlInput')?.value.trim() || '';
    const key = document.getElementById('sbKeyInput')?.value.trim() || '';
    if (url && key) {
      localStorage.setItem(STORAGE_KEYS.SB_URL, url);
      localStorage.setItem(STORAGE_KEYS.SB_KEY, key);
      initSupabaseClient();
      closeModal('cloudModal');
      showToast('☁️ Connected to Supabase Cloud!');
    }
  });

  document.getElementById('disconnectCloudBtn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.SB_URL);
    localStorage.removeItem(STORAGE_KEYS.SB_KEY);
    state.supabase = null;
    const urlInput = document.getElementById('sbUrlInput');
    const keyInput = document.getElementById('sbKeyInput');
    const banner = document.getElementById('cloudStatusBanner');
    if (urlInput) urlInput.value = '';
    if (keyInput) keyInput.value = '';
    if (banner) {
      banner.innerHTML = '<strong>Current Mode:</strong> Local Arcade Storage (Works offline immediately).';
    }
    mergeAllGames();
    showToast('Disconnected from Cloud');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('playerOverlay')?.classList.contains('open')) {
        closePlayer();
      }
      document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    }
  });
}

// Expose report helper if you want to trigger it from a report button/modal
window.novaReportGame = async function ({ reason = 'Broken / Bug', details = '' } = {}) {
  if (!state.currentGame) return;
  try {
    await submitPlayerReport(state.supabase, {
      gameId: state.currentGame.id,
      gameTitle: state.currentGame.title,
      reason,
      details,
      reporterEmail: state.user?.email || 'guest'
    });
    showToast('🚨 Report sent to Admin Notification Center!');
  } catch (err) {
    showToast('⚠️ ' + (err.message || 'Could not send report'));
  }
};

function boot() {
  attachGlobalErrorReporter(() => state.supabase);
  bindEvents();
  mergeAllGames();
  updateFavBadge();
  updateUserUI();
  initSupabaseClient();
}

boot();
