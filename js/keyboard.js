// Keyboard navigation is confined to character selection. Fight controls keep
// their existing handlers and inputs once the game starts.
let cursor109=2;
const cardsBefore109=cards;
cards=function(){
 cardsBefore109();
 cardsEl.querySelectorAll('.card').forEach((card,i)=>{
  card.tabIndex=i===cursor109?0:-1;
  // A mouse selection re-renders the list; keep the keyboard entry point on
  // that character when the player switches input methods afterwards.
  card.addEventListener('click',()=>{cursor109=i;cardsEl.querySelectorAll('.card').forEach((item,j)=>item.tabIndex=j===cursor109?0:-1)});
 });
};
function focusCard109(index){
 const list=[...cardsEl.querySelectorAll('.card')];if(!list.length)return;
 cursor109=Math.max(0,Math.min(list.length-1,index));
 list.forEach((card,i)=>{card.tabIndex=i===cursor109?0:-1});
 list[cursor109].focus({preventScroll:true});list[cursor109].scrollIntoView({block:'nearest',inline:'nearest'});
}
for(const id of ['tab1','tab2'])document.querySelector('#'+id).addEventListener('click',()=>{cursor109=chosen[active];cardsEl.querySelectorAll('.card').forEach((card,i)=>card.tabIndex=i===cursor109?0:-1)});
const directions109={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
document.addEventListener('keydown',event=>{
 if(screen108!=='select'||!ready108||launching108)return;
 const target=event.target,card=target?.closest?.('#cards .card');
 if(!card&&target!==document.body&&target!==document.documentElement)return;
 const list=[...cardsEl.querySelectorAll('.card')],index=card?list.indexOf(card):cursor109;
 if(index<0||!list.length)return;
 const direction=directions109[event.code];
 if(direction){
  event.preventDefault();event.stopPropagation();
  const columns=Math.max(1,getComputedStyle(cardsEl).gridTemplateColumns.split(/\s+/).filter(Boolean).length);
  let next=index;
  if(direction==='left')next=(index+list.length-1)%list.length;
  else if(direction==='right')next=(index+1)%list.length;
  else if(direction==='down')next=index+columns<list.length?index+columns:index%columns;
  else{next=index-columns;if(next<0){next=index;while(next+columns<list.length)next+=columns}}
  focusCard109(next);return;
 }
 if(event.code==='Enter'||event.code==='Space'){
  event.preventDefault();event.stopPropagation();if(event.repeat)return;
  // The opponent's character cannot be selected for this side.
  if(!document.body.classList.contains('mobile113')&&index===chosen[1-active]){readyMessage108.textContent='该角色已被另一方选择，请选择其他角色。';focusCard109(index);return}
  list[index].click();
  if(document.body.classList.contains('mobile113')){start108.focus({preventScroll:true});readyMessage108.textContent='已随机选择电脑角色，可以开始对战。';}
  else if(active===0){setActive(1);focusCard109(chosen[1]);readyMessage108.textContent=gameMode==='cpu'?'请选择电脑角色。':'请选择玩家 2 的角色。'}
  else{cursor109=chosen[1];start108.focus({preventScroll:true});readyMessage108.textContent='双方角色已确认，按回车开始对战。'}
 }
},true);
// V108's fighting key listener consumes arrows and Space at window level.
// Keep native select/button keyboard behavior inside the selection screen.
select108.addEventListener('keydown',event=>event.stopPropagation());
select108.addEventListener('keyup',event=>event.stopPropagation());
const instructionsBefore109=instructions108;
instructions108=function(){instructionsBefore109();document.querySelector('.help').textContent='键盘：方向键或 WASD 选择角色，回车确认；Tab 切换模式、难度和按钮。也可使用鼠标选择。'};
const textBefore109=text91;
text91=function(){textBefore109();document.title='热血健身房';instructions108()};
const back109=document.querySelector('#backToSelect108');
back109.onclick=()=>{showSelect108();cursor109=chosen[0];focusCard109(cursor109)};
const readyTimer109=setInterval(()=>{
 if(!ready108)return;
 clearInterval(readyTimer109);cursor109=chosen[0];
 if(screen108==='select'&&(document.activeElement===document.body||document.activeElement===document.documentElement))focusCard109(cursor109);
},80);
instructions108();
