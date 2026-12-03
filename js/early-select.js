/* Let players choose while the existing engine finishes preparing assets. */
(() => {
  if (ready108) return;
  const mobile121=document.body.classList.contains('mobile113');
  const randomOpponent121=player=>{const n=Math.floor(Math.random()*(chars.length-1));return n>=player?n+1:n};
  const state = window.earlySelection114 = {chosen:[2,mobile121?randomOpponent121(2):4],active:0,mode:mobile121?'cpu':'pvp',difficulty:aiDifficulty,wantsStart:false};
  const cardsRoot = document.querySelector('#cards');
  const pickedRoot = document.querySelector('#picked');
  const playerTabs = [document.querySelector('#tab1'), document.querySelector('#tab2')];
  const modeButtons = [document.querySelector('#modePvp'),document.querySelector('#modeCpu')];
  const difficulty = document.querySelector('#aiDifficulty');
  let restoring = false;
  function paint() {
    if (ready108 || restoring) return;
    restoring = true;
    select108.inert = false;
    cardsRoot.querySelectorAll('.card').forEach((card,i) => {
      const side=state.chosen.indexOf(i);
      card.classList.toggle('selected',side>=0);
      card.classList.toggle('p1',side===0);
      card.classList.toggle('p2',side===1);
      card.setAttribute('role','button');
      card.setAttribute('aria-pressed',String(state.chosen[state.active]===i));
      card.setAttribute('aria-label',`${i+1}号 ${chars[i].name}${side===0?'，玩家1已选':side===1?(state.mode==='cpu'?'，电脑已选':'，玩家2已选'):''}`);
    });
    playerTabs.forEach((button,i)=>button.classList.toggle('active',i===state.active));
    playerTabs[1].textContent=state.mode==='cpu'?'电脑角色':'玩家 2';
    modeButtons.forEach((button,i)=>button.classList.toggle('active',i===(state.mode==='cpu'?1:0)));
    document.querySelector('#difficultyRow').hidden=state.mode!=='cpu';
    difficulty.value=state.difficulty;
    const pickedText=`玩家 1：${chars[state.chosen[0]].name}　·　${state.mode==='cpu'?'电脑角色':'玩家 2'}：${chars[state.chosen[1]].name}`;
    if (pickedRoot.textContent!==pickedText) pickedRoot.textContent=pickedText;
    start108.disabled=false;
    start108.textContent=state.wantsStart?'加载完成后自动开战':'开始对战';
    if (!readyMessage108.textContent.includes('失败')) {
      const count=window.gameLoading114?.done || 0;
      readyMessage108.textContent=`正在准备角色和对战资源（已加载 ${count} 项），可先选择角色或开始排队。`;
    }
    restoring=false;
  }
  select108.addEventListener('click',event=>{
    if (ready108) return;
    const card=event.target.closest?.('.card');
    const button=event.target.closest?.('button');
    if (!card && !button) return;
    const id=button?.id;
    if (!card && !['tab1','tab2','modePvp','modeCpu','start'].includes(id)) return;
    event.preventDefault();event.stopImmediatePropagation();
    if (card) {
      const index=Number(card.dataset.i);
      if(mobile121){state.active=0;state.mode='cpu';state.chosen=[index,randomOpponent121(index)];}
      else if(index!==state.chosen[1-state.active]) state.chosen[state.active]=index;
      else readyMessage108.textContent='该角色已被另一方选择，请选择其他角色。';
    } else if (id==='tab1'||id==='tab2') state.active=id==='tab1'?0:1;
    else if (id==='modePvp'||id==='modeCpu') state.mode=id==='modeCpu'?'cpu':'pvp';
    else if (id==='start') {
      if (readyMessage108.textContent.includes('失败')) {location.reload();return;}
      state.wantsStart=!state.wantsStart;
    }
    paint();
  },true);
  difficulty.addEventListener('change',event=>{
    if(ready108)return;
    event.stopImmediatePropagation();state.difficulty=difficulty.value;paint();
  },true);
  document.addEventListener('keydown',event=>{
    if(ready108||screen108!=='select'||event.repeat)return;
    const card=event.target?.closest?.('#cards .card');
    if(!card)return;
    const items=[...cardsRoot.querySelectorAll('.card')], index=items.indexOf(card);
    const direction={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-5,KeyW:-5,ArrowDown:5,KeyS:5}[event.code];
    if(direction){
      event.preventDefault();event.stopImmediatePropagation();
      const cols=Math.max(1,getComputedStyle(cardsRoot).gridTemplateColumns.split(/\s+/).length);
      let next;
      if(direction===5)next=index+cols<items.length?index+cols:index%cols;
      else if(direction===-5){next=index-cols;if(next<0){next=index;while(next+cols<items.length)next+=cols}}
      else next=(index+direction+items.length)%items.length;
      items[next]?.focus({preventScroll:true});return;
    }
    if(event.code==='Enter'||event.code==='Space'){
      event.preventDefault();event.stopImmediatePropagation();card.click();
      if(mobile121){state.active=0;paint();start108.focus({preventScroll:true});}
      else if(state.active===0){state.active=1;paint();items[state.chosen[1]]?.focus({preventScroll:true});}
      else start108.focus({preventScroll:true});
    }
  },true);
  new MutationObserver(()=>paint()).observe(cardsRoot,{childList:true});
  const timer=setInterval(()=>{if(ready108){clearInterval(timer);return;}paint();},250);
  paint();
})();
