// A run belongs to one selection. Advance only when the next round really starts.
const arcade178=(()=>{
  const bossPanel=document.createElement('aside');
  bossPanel.className='boss-challenge';
  bossPanel.setAttribute('aria-label','最终 BOSS 挑战');
  bossPanel.innerHTML='<span class="boss-label">BOSS</span><div><h2>无敌阿诺</h2><p>在同一轮 AI 对战中击败其余六位角色后挑战</p></div><img src="./assets/arnold/bust.webp" alt="无敌阿诺肖像">';
  select108.querySelector('.roster-layout').after(bossPanel);
  function selectionMode(){
    const cpu=(ready108?gameMode:window.earlySelection114?.mode)==='cpu';
    select108.classList.toggle('arcade-select',cpu);
    if(!cpu)return;
    if(!ready108)return;
    active=0;
    document.querySelector('#picked').textContent='玩家 1：'+chars[chosen[0]].name+'　·　电脑对手随机出场';
    select108.querySelector('.select-head strong').textContent='选择出战角色 · AI 闯关';
  }
  const render=renderSelect;
  renderSelect=function(){render();if(gameMode!=='cpu')select108.querySelector('.select-head strong').textContent='选择出战角色 · 每位玩家选一位';selectionMode();};
  window.addEventListener('click',event=>{
    if(screen108!=='select')return;
    const card=event.target.closest?.('#cards .card');
    if(!card){queueMicrotask(selectionMode);return;}
    const early=window.earlySelection114;
    if((ready108?gameMode:early?.mode)!=='cpu')return;
    const player=Number(card.dataset.i);
    event.preventDefault();event.stopImmediatePropagation();
    const fallback=(player+1)%7;
    if(!ready108){early.active=0;early.chosen=[player,fallback];}
    active=0;chosen=[player,fallback];renderSelect();
    if(ready108)readyMessage108.textContent='已选定角色，可以开始闯关。';
  },true);
  window.addEventListener('keydown',event=>{
    if(screen108!=='select'||gameMode!=='cpu'||!ready108||event.repeat||!['Enter','Space'].includes(event.code))return;
    const card=event.target.closest?.('#cards .card');if(!card)return;
    event.preventDefault();event.stopImmediatePropagation();card.click();start108.focus({preventScroll:true});
  },true);
  let run=null,debug=null,loading=false;
  const next=document.querySelector('#ovBtn');
  const previousNext=next.onclick,previousBegin=begin,previousSelect=showSelect108;
  const localDesktop=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&!document.body.classList.contains('mobile113');
  if(localDesktop){
    const tools=document.createElement('div');tools.className='boss-tools';bossPanel.classList.add('has-tools');
    tools.innerHTML='<small>本地调试</small><div><button type="button" data-side="player">操控 BOSS</button><button type="button" data-side="cpu">挑战 BOSS</button></div>';
    tools.addEventListener('click',event=>{
      const side=event.target.closest('button')?.dataset.side;
      if(!side||loading||launching108||debug)return;
      const pending=window.earlySelection114;
      const other=ready108?chosen[0]:(pending?.chosen[0]??0);
      debug={side,other};
      if(!ready108&&pending){pending.wantsStart=true;readyMessage108.textContent='资源准备完成后进入 BOSS 调试。';return;}
      start108.click();
    });
    bossPanel.append(tools);
  }
  function newRun(player){
    const deck=Array.from({length:7},(_,i)=>i).filter(i=>i!==player);
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return {player,deck,index:0,wins:0,round:null,result:null};
  }
  function exit(){
    const player=debug?.other??run?.player??chosen[0];
    run=null;debug=null;
    if(chars[arnoldID]===arnold){
      roundEntrance.cancel();clearFinishHold();
      chosen=[player,(player+1)%7];
      fighters=chosen.map((id,i)=>new Fighter(i?660:300,id,i?-1:1,i));
      chars.pop();
    }
  }
  showSelect108=function(...args){
    const pending=debug&&window.earlySelection114?.wantsStart&&!fighters.some(f=>f.idx===arnoldID)?debug:null;
    exit();if(pending)debug=pending;
    return previousSelect(...args);
  };
  begin=async function(...args){
    if(debug&&ready108){
      if(loading)return;
      const session=debug;
      run=null;gameMode='cpu';
      if(chars.length===arnoldID)chars.push(arnold);
      chosen=session.side==='player'?[arnoldID,session.other]:[session.other,arnoldID];
      loading=true;next.disabled=true;
      const previous=fighters;
      try{
        await previousBegin(...args);
        if(debug===session && fighters!==previous){fighters[0].energy=MAX_ENERGY;}
        else if(debug===session){showSelect108();readyMessage108.textContent='BOSS 调试资源加载失败，请再试一次。';}
      }finally{loading=false;next.disabled=false;}
      return;
    }
    if(gameMode!=='cpu'||!ready108)return previousBegin(...args);
    if(loading)return;
    if(screen108==='select')run=newRun(chosen[0]);
    if(!run)return previousBegin(...args);
    const current=run, previous=fighters;
    const opponent=current.deck[current.index]??arnoldID;
    if(opponent===arnoldID && chars.length===arnoldID)chars.push(arnold);
    chosen=[current.player,opponent];
    loading=true;next.disabled=true;
    try{
      await previousBegin(...args);
      if(run!==current){showSelect108();return;}
      if(fighters!==previous && fighters[1]?.idx===opponent){
        current.round=fighters;current.index++;current.result=null;
      }else if(previous===current.round && current.result){
        ended=true;overlay.classList.add('result106');overlay.classList.remove('hidden');
        document.querySelector('#resultSub106').textContent='读取对手资源失败，可再次点击下一局。';
      }
    }finally{loading=false;next.disabled=false;}
  };
  const show=showResult106;
  showResult106=function(result){
    show(result);
    if(debug){next.textContent='再测一次';return;}
    if(!run||gameMode!=='cpu'||run.round!==fighters)return;
    const won=!result.draw&&result.winner===0;
    if(run.result!==result){
      run.result=result;
      if(won&&fighters[1].idx!==arnoldID)run.wins++;
    }
    const final=fighters[1].idx===arnoldID;
    if(final&&won){
      // The caller finishes showing its overlay synchronously. Return after that paint setup.
      const completed=run;
      queueMicrotask(()=>{if(run===completed){showSelect108();readyMessage108.textContent='已战胜无敌阿诺！选择角色，开始新一轮挑战。';start108.focus({preventScroll:true});}});
      return;
    }
    const exhausted=run.index>=run.deck.length && run.wins<run.deck.length;
    const done=final||exhausted;
    next.textContent=done?'返回选人':'下一局';
    const summary=final?'BOSS 挑战结束':exhausted?'本轮结束':run.wins===6?'下一局挑战 BOSS':'下一局抽取新对手';
    document.querySelector('#resultSub106').textContent='已击败 '+run.wins+' / 6 位对手 · '+summary;
  };
  next.onclick=function(event){
    if(debug&&ended&&!loading)return begin();
    if(!run||gameMode!=='cpu'||!ended||!run.result)return previousNext.call(this,event);
    if(loading)return;
    if(fighters[1].idx===arnoldID || (run.index===run.deck.length&&run.wins<6)){showSelect108();return;}
    return begin();
  };
  return {get state(){return run;}};
})();
