// Production entry using the existing V107 game engine and character assets.
let ready108=false,screen108='select',launching108=false;
const select108=document.querySelector('.selectbox'),start108=document.querySelector('#start');
const readyMessage108=document.createElement('p');readyMessage108.id='ready108';readyMessage108.setAttribute('role','status');readyMessage108.textContent='正在准备角色和对战资源…';select108.append(readyMessage108);
// Review initialization changes the default roster while assets load. Keep
// the controls inactive until it finishes so an early selection is not lost.
select108.inert=true;
const matchbar108=document.createElement('div');matchbar108.className='matchbar108';matchbar108.innerHTML='<span>空格暂停 · 点击画面后使用键盘</span><button id="backToSelect108" type="button">返回选人</button>';
gamebox.before(matchbar108);
start108.disabled=true;
function instructions108(){
 document.querySelector('.help').textContent='先选择玩家 1 或玩家 2，再点击角色。也可以选择对战电脑，并为电脑选择角色和难度。';
 document.querySelector('.move-group').innerHTML='<strong>移动与防御</strong><span><b>P1</b> A / D 移动 · W 跳 · S 蹲 · E 格挡</span>'+(gameMode==='cpu'?'<span><b>电脑</b> 自动移动、攻击与防御</span>':'<span><b>P2</b> ← / → 移动 · ↑ 跳 · ↓ 蹲 · I 格挡</span>')+'<span>站立和蹲下格挡均可移动。</span>';
 document.querySelector('.attack-group').innerHTML='<strong>攻击与必杀</strong><span><b>P1</b> F 拳 · G 腿 · H 终极</span>'+(gameMode==='cpu'?'':'<span><b>P2</b> J 拳 · K 腿 · L 终极</span>')+'<span>方向必杀：下前或下后 + 拳／腿；前后以角色朝向为准。</span><span>能量满时使用终极；空格暂停。</span>';
}
const cardsBefore108=cards;
cards=function(){
 cardsBefore108();
 cardsEl.querySelectorAll('.card').forEach((card,i)=>{
  card.setAttribute('role','button');card.tabIndex=0;
  card.setAttribute('aria-label',`${i+1}号 ${chars[i].name}${chosen[0]===i?'，玩家1已选':chosen[1]===i?(gameMode==='cpu'?'，电脑已选':'，玩家2已选'):''}`);
  card.setAttribute('aria-pressed',String(chosen[active]===i));
  card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click()}});
  card.addEventListener('click',()=>{if(i===chosen[1-active])readyMessage108.textContent='该角色已被另一方选择，请选择其他角色。';else if(ready108)readyMessage108.textContent='角色已选择，可以开始对战。'});
 });
};
const renderBefore108=renderSelect;
renderSelect=function(){renderBefore108();instructions108()};
const textBefore108=text91;
text91=function(){textBefore108();document.title='热血健身房';document.querySelector('h1').textContent='热血健身房';document.querySelector('.sub').textContent=screen108==='select'?'选择角色，准备上场':'擂台对战 · 每局100秒';instructions108()};
function showSelect108(){
 if(typeof roundEntrance!=='undefined')roundEntrance.cancel();
 clearFinishHold();
 screen108='select';document.body.dataset.screen='select';running=false;paused=false;ended=false;keys={};jumpTap={};hitStop=0;
 scenario58=playlist58=walkDemo65=guardDemo59=null;overlay.classList.add('hidden');overlay.classList.remove('result106');
 if(fighters.length===2&&fighters[0].idx!==fighters[1].idx)chosen=fighters.map(f=>f.idx);
 setActive(0);text91();readyMessage108.textContent=ready108?'选择双方角色和模式后开始对战。':'正在准备角色和对战资源…';select108.scrollIntoView({block:'start'});
}
document.querySelector('#backToSelect108').onclick=showSelect108;
start108.onclick=async()=>{
 if(!ready108||launching108)return;
 launching108=true;start108.disabled=true;readyMessage108.textContent='正在进入对战…';
 const previous=fighters;
 await begin();
 if(fighters!==previous&&(running||roundEntrance.active)&&!ended){
  screen108='fight';document.body.dataset.screen='fight';text91();draw();canvas.scrollIntoView({block:'center'});canvas.focus({preventScroll:true});
 }else{
  const detail=document.querySelector('#ovText').textContent;
  readyMessage108.textContent=detail||'无法开始对战，请检查角色和资源后重试。';
 }
 launching108=false;start108.disabled=false;
};
// Earlier review pages initialize assets and a hidden practice fixture. Wait
// until that chain finishes, then stop it before enabling character selection.
Promise.all([ready87,ready86,ready85,ready84,ready75,assets58,readyMovement65]).then(()=>{
 const timer=setInterval(()=>{
  if(status105.textContent.includes('加载失败')){clearInterval(timer);select108.inert=false;readyMessage108.textContent='角色贴图加载失败，请检查本地服务后刷新页面。';return;}
  if(!ready58||document.querySelector('#free91').disabled||!readyColour105)return;
  if(!applyRosterHeights())return;clearInterval(timer);ready108=true;chosen=[2,4];gameMode='pvp';showSelect108();
  const pending=window.earlySelection114;
  if(pending){chosen=pending.chosen.slice();gameMode=pending.mode;aiDifficulty=pending.difficulty;document.querySelector('#aiDifficulty').value=aiDifficulty;setActive(pending.active);readyMessage108.textContent='角色已准备好，可以开始对战。';}
  select108.inert=false;start108.disabled=false;
  if(pending?.wantsStart)setTimeout(()=>start108.click(),0);
 },50);
}).catch(error=>{select108.inert=false;readyMessage108.textContent='游戏资源加载失败，请确认本地服务已启动后刷新页面。';console.error('正式游戏资源加载失败',error)});
text91();
