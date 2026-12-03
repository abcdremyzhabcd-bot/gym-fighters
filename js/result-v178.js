// Presentation only: the existing round rules remain the source of truth.
const resultStage106=document.createElement('div');
resultStage106.className='result-stage106';resultStage106.setAttribute('aria-hidden','true');
resultStage106.innerHTML=`<div class="result-top106"><span>IRON CLUB / ROUND RESULT</span><span class="result-rule106" id="resultReason106"></span></div>
<div class="result-side106 left" id="resultLeft106"><img class="result-portrait106" id="resultPortraitL106" alt=""><div class="result-info106"><div class="result-player106" id="resultPlayerL106"></div><div class="result-name106" id="resultNameL106"></div><div class="result-hp106"><span id="resultBarL106"></span></div><div class="result-hptext106" id="resultHpL106"></div></div></div>
<div class="result-side106 right" id="resultRight106"><img class="result-portrait106" id="resultPortraitR106" alt=""><div class="result-info106"><div class="result-player106" id="resultPlayerR106"></div><div class="result-name106" id="resultNameR106"></div><div class="result-hp106"><span id="resultBarR106"></span></div><div class="result-hptext106" id="resultHpR106"></div></div></div>
<div class="result-heading106"><div class="result-big106" id="resultBig106"></div><div class="result-sub106" id="resultSub106"></div></div><div class="result-versus106">VS</div>`;
overlay.prepend(resultStage106);
function showResult106(result){
 if(!result||fighters.length!==2)return;
 const outcome=result.draw?'draw':result.winner===0?'win':'lose';
 resultStage106.dataset.outcome=outcome;
 document.querySelector('#resultBig106').textContent={win:'VICTORY',lose:'DEFEAT',draw:'DRAW'}[outcome];
 document.querySelector('#resultSub106').textContent=result.draw?'平局':result.winner===0?'玩家 1 获胜':gameMode==='cpu'?'电脑获胜':'玩家 2 获胜';
 document.querySelector('#resultReason106').textContent=result.reason==='timeout'?'TIME UP':result.draw?'DOUBLE K.O.':'K.O.';
 for(let i=0;i<2;i++){
  const suffix=i?'R':'L',f=fighters[i],state=result.draw?'draw':result.winner===i?'win':'lose';
  document.querySelector(i?'#resultRight106':'#resultLeft106').dataset.state=state;
  const portrait=document.querySelector(`#resultPortrait${suffix}106`);
  portrait.src=f.c.boss?'./assets/arnold/result.webp':f.idx<6?`./assets/runner/result-${f.idx+1}.webp`:"./assets/hui/result.webp";
  portrait.style.height=99*rosterHeight[f.idx]+'%';
  document.querySelector(`#resultPlayer${suffix}106`).textContent=`${i?(gameMode==='cpu'?'电脑':'玩家 2'):'玩家 1'} · ${{win:'胜利',lose:'失败',draw:'平局'}[state]}`;
  document.querySelector(`#resultName${suffix}106`).textContent=f.c.name;
  document.querySelector(`#resultHp${suffix}106`).textContent=`剩余 ${result.health[i].toFixed(1)} / ${f.c.maxHP??MAX_HP}`;
  document.querySelector(`#resultBar${suffix}106`).style.width=`${Math.max(0,Math.min(100,result.health[i]/(f.c.maxHP??MAX_HP)*100))}%`;
 }
 overlay.classList.add('result106');
}
const roundCallout=document.createElement('div');
roundCallout.className='round-callout';roundCallout.setAttribute('role','status');roundCallout.hidden=true;
canvas.after(roundCallout);
const endingSheet = new Image();
endingSheet.src = './assets/hui/end-poses.webp';
const finishHoldMs=2750;
let finishHold=null;
function drawEndMoney(f, facing, distance, time) {
  const scale = rosterHeight[f.idx];
  ctx.save();
  ctx.translate(f.x,f.floor);
  ctx.scale(facing*scale,scale);
  for (let toss=0;toss<3;toss++) {
    for (let i=0;i<7;i++) {
      const age=(time-245-toss*820-i*20)/1000;
      if (age<0 || age>1.29) continue;
      const reach=Math.min(300,Math.max(45,distance/scale-74));
      const x=74+reach*(.63+i*.077)*age+Math.sin(age*8+i)*9*age;
      const y=Math.min(-4,-211-(75+i*9)*age+260*age*age);
      ctx.save();ctx.translate(x,y);ctx.rotate(.27*i+age*(i%2?-3.4:2.5));
      ctx.scale(1,.24+.76*Math.abs(Math.cos(age*8+i)));
      ctx.fillStyle=i%2?'#bfcb8e':'#ecdfa4';ctx.fillRect(-9,-4,18,8);
      ctx.strokeStyle='#466451';ctx.lineWidth=1;ctx.strokeRect(-8,-3,16,6);
      ctx.beginPath();ctx.ellipse(0,0,2.7,2,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }
  ctx.restore();
}
function drawEndActor(f, rival, won, ms) {
  const scale=rosterHeight[f.idx], facing=Math.sign(rival.x-f.x)||f.face;
  const beat=ms%820, height=rosterStandard*scale;
  let pose=0, lift=0;
  if(f.c.boss){drawArnoldCell(won?16:15,f.x,f.floor,facing);return;}
  if (!won) {
    pose=ms<475?2:3;
  } else if ((f.idx===2 || f.idx===5) && typeof gallery !== 'undefined' &&
             gallery.drawCelebration && gallery.atlas?.naturalWidth) {
    gallery.drawCelebration(f.idx,ms,f.x,f.floor,height);
    return;
  } else if (f.idx===0) {
    const jump=Math.max(0,Math.min(1,(beat-160)/475));
    lift=40*4*jump*(1-jump);
    pose=jump>0 && jump<1 ? 1 : 0;
  } else if (f.idx===1) {
    pose=Math.floor(ms/165)%2;
  } else if (f.idx===3) {
    pose=beat>=245 && beat<630 ? 1 : 0;
  } else if (f.idx===4) {
    pose=ms>=370?1:0;
  } else {
    pose=ms%820<275?0:1;
  }
  ctx.save();ctx.translate(f.x,f.floor);ctx.scale(facing*scale,scale);
  ctx.fillStyle='rgba(20,16,18,.23)';ctx.beginPath();
  ctx.ellipse(0,0,won?25:35,3.2,0,0,2*Math.PI);ctx.fill();
  ctx.drawImage(endingSheet,pose*192,f.idx*288,192,288,-96,-282-lift,192,288);
  ctx.restore();
}
function drawRoundEnding(hold) {
  if (hold.result.draw || hold.visible<135 || !endingSheet.naturalWidth) return;
  const ms=hold.visible-135, winner=hold.result.winner, loser=1-winner;
  const a=fighters[winner], b=fighters[loser];
  arena();
  drawEndActor(b,a,false,ms);
  drawEndActor(a,b,true,ms);
  if(a.idx===3)drawEndMoney(a,Math.sign(b.x-a.x)||a.face,Math.abs(b.x-a.x),ms);
  hud();
}
function clearFinishHold(){
 if(finishHold)cancelAnimationFrame(finishHold.frame);
 finishHold=null;roundCallout.hidden=true;
}
document.addEventListener('visibilitychange',()=>{
 if(finishHold)finishHold.last=null;
});
function presentFinishHold(time){
 const hold=finishHold;
 if(!hold)return;
 if(!ended||roundResult72!==hold.result||document.body.dataset.screen!=='fight'){
   clearFinishHold();return;
 }
 if(!document.hidden){
   if(hold.last!==null)hold.visible+=time-hold.last;
   hold.last=time;
 }
 if(hold.visible<(hold.result.draw?1500:finishHoldMs)){
   if(!document.hidden)drawRoundEnding(hold);
   hold.frame=requestAnimationFrame(presentFinishHold);return;
 }
 clearFinishHold();
 showResult106(hold.result);
 overlay.classList.remove('hidden');
}
// The combat clock has already stopped. Keep the actual final canvas, including
// contact art and HUD, instead of re-rendering random shake on each refresh.
const drawBeforeFinishHold=draw;
draw=function(){
 if(finishHold&&ended&&finishHold.result===roundResult72)return;
 return drawBeforeFinishHold();
};
const finishBefore106=finishRound72;
finishRound72=function(reason){
 const old=roundResult72,value=finishBefore106(reason),result=roundResult72;
 if(old||!result)return value;
 clearFinishHold();
 overlay.classList.add('hidden');
 const win=result.winner===0;
 roundCallout.dataset.outcome=result.draw?'draw':win||gameMode==='pvp'?'win':'lose';
 roundCallout.textContent=result.draw?'平局':gameMode==='pvp'?'玩家 '+(result.winner+1)+' 胜利':win?'胜利':'失败';
 draw();
 roundCallout.hidden=false;arenaAudio.result(result);
 finishHold={result,visible:0,last:null,frame:requestAnimationFrame(presentFinishHold)};
 return value;
};
const fixtureBefore106=fixture58;
fixture58=function(...args){clearFinishHold();overlay.classList.remove('result106');return fixtureBefore106(...args)};
const beginBefore106=begin;
begin=async function(...args){overlay.classList.remove('result106');return beginBefore106(...args)};
const resultTextBefore106=text91;
text91=function(){resultTextBefore106();document.title='热血健身房 · 对战结算';document.querySelector('.sub').textContent='擂台对战 · 100秒 · 全新结算画面';panel91.querySelector('a').href='#'};
text91();
// Preview buttons live in the existing collapsed round-check panel.
const previews106=document.createElement('div');
previews106.innerHTML='<button id="lossPreview106">查看时间到失败</button><button id="koPreview106">查看击倒胜利</button><button id="doublePreview106">查看双重击倒平局</button>';
panel72.querySelector('details').append(previews106);
function previewResult106(mode){
 actor63=2;actorSelect63.value='2';walkDemo65=guardDemo59=playlist58=null;fixture58('hit',4);
 const hp=mode==='loss'?[450,700]:mode==='ko'?[700,0]:[0,0];fighters.forEach((f,i)=>{f.hp=hp[i]});
 resetRound72();finishRound72(mode==='loss'?'timeout':'knockout');draw();canvas.scrollIntoView({block:'center'});
}
document.querySelector('#lossPreview106').onclick=()=>previewResult106('loss');
document.querySelector('#koPreview106').onclick=()=>previewResult106('ko');
document.querySelector('#doublePreview106').onclick=()=>previewResult106('double');
