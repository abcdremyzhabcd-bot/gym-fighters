// Columns follow the command list: down-forward punch, down-back punch,
// down-forward kick, down-back kick, ultimate. Each row has an air sound,
// contact transient and material accent. A block has its own response.
const arenaAudio = (() => {
  const keys = ['special-punch','special-back-punch','special-front-kick','special-kick','ultimate'];
  const profiles = [
    [['rush','boom','wood'],['rush','body','crack'],['sweep','heel','cloth'],['air','crack','heel'],['wood','body','wood']],
    [['air','crack','flare'],['rush','slam','flare'],['sweep','heel','snap'],['cloth','body','flare'],['flare','boom','metal']],
    [['air','jab','crack'],['rush','snap','body'],['sweep','heel','cloth'],['rush','boom','slam'],['inhale','inhale','body']],
    [['cloth','boom','rattle'],['cloth','slam','wood'],['sweep','body','slam'],['air','heel','slam'],['rush','slam','metal']],
    [['sweep','body','glass'],['air','crack','glass'],['cloth','body','rush'],['sweep','heel','snap'],['cloth','bite','growl']],
    [['rush','body','cloth'],['air','crack','sweep'],['sweep','heel','rush'],['cloth','body','heel'],['spark','body','spark']],
    [['air','snap','spark'],['cloth','crack','cloth'],['sweep','heel','cloth'],['rush','heel','snap'],['sweep','slam','body']],
    [['sweep','boom','flare'],['rush','slam','metal'],['sweep','heel','spark'],['rush','heel','crack'],['rush','body','slam']]
  ];
  const normals = {punch:['air','jab','snap'],kick:['sweep','heel','body']};
  const base = './assets/arena-audio-v175/';
  const playing = new Map();
  let ctx,bus,musicGain,effectGain,bank,music,clips,loading,loop,loopScene,sfxBank,sfxClips;
  let selectionMusic,selectionLoading,fightMusicLoading,uiGain,uiBank,musicOn=true;
  const uiActive=new Set(),uiLast=new Map();
  let navigationAt=-1000,lastFocus=null,lastHover=null;
  let bossCall;
  let voiceEnd=0,roster=null,lastAllowed=false,lastScreen=null,hitIndex=0;
  const button=document.querySelector('#sound');
  const musicButton=document.createElement('button');musicButton.id='music';musicButton.className='sound';musicButton.type='button';
  const controls=document.createElement('div');controls.className='audio-controls192';controls.setAttribute('role','group');controls.setAttribute('aria-label','声音设置');
  const audioHome=document.createComment('audio controls home');button.before(audioHome,controls);controls.append(button,musicButton);
  const style=document.createElement('style');
  style.textContent='.audio-controls192{display:inline-flex;align-items:center;gap:6px;flex:none;white-space:nowrap}.audio-controls192 .sound{min-height:30px;padding:6px 11px}.matchbar108 .audio-controls192{margin-left:4px}.matchbar108 .audio-controls192 button{font-size:11px;padding:5px 8px}body.mobile113 .audio-controls192{gap:4px}body.mobile113 .audio-controls192 .sound{font-size:10px;padding:4px 7px;min-height:25px}body.mobile113 .select-head strong{min-width:0}';
  document.head.append(style);
  try{
    const legacy=localStorage.getItem('gym-audio-enabled');
    soundOn=(localStorage.getItem('gym-effects-enabled')??legacy)!=='off';
    musicOn=(localStorage.getItem('gym-music-enabled')??legacy)!=='off';
  }catch{soundOn=true;musicOn=true;}

  function label(){
    button.textContent='音效：'+(soundOn?'开':'关');
    button.setAttribute('aria-pressed',String(soundOn));
    button.setAttribute('aria-label','音效：'+(soundOn?'开':'关'));
    button.title='操作音、打击音与配音';
    musicButton.textContent='音乐：'+(musicOn?'开':'关');
    musicButton.setAttribute('aria-pressed',String(musicOn));
    musicButton.setAttribute('aria-label','音乐：'+(musicOn?'开':'关'));
    musicButton.title='选人和对战背景音乐';
  }
  label();
  const musicCredit201=document.createElement('button');musicCredit201.type='button';musicCredit201.id='music-credit201';musicCredit201.className='sound';musicCredit201.textContent='ⓘ';musicCredit201.title='对战配乐署名与许可';musicCredit201.setAttribute('aria-label','对战配乐署名与许可');controls.append(musicCredit201);
  const creditDialog201=document.createElement('dialog');creditDialog201.id='music-credit-dialog201';creditDialog201.setAttribute('aria-labelledby','music-credit-title201');
  creditDialog201.innerHTML='<h2 id="music-credit-title201">对战配乐</h2><p>Stonemason — Zander Noriega</p><p><a href="https://opengameart.org/content/stonemason">原作来源</a> · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></p><p>改动：连续选段、循环接缝、固定增益与格式压缩。</p><p><a href="./music-credits-v202.html">完整署名与处理记录</a></p><form method="dialog"><button>关闭</button></form>';
  document.body.append(creditDialog201);musicCredit201.onclick=()=>creditDialog201.showModal();
  style.textContent+=' #music-credit201{padding-left:7px;padding-right:7px;min-width:25px}body[data-screen="fight"] #music-credit201{display:none}#music-credit-dialog201{max-width:min(480px,88vw);border:1px solid #9c8a61;border-radius:10px;padding:22px;background:#222c24;color:#f7ebd1;font:15px/1.6 system-ui}#music-credit-dialog201::backdrop{background:#0009}#music-credit-dialog201 h2{font-size:21px}#music-credit-dialog201 a{color:#f3c186}#music-credit-dialog201 button{padding:7px 18px;font:inherit}';
  function channels(){
    if(ctx)return;
    ctx=audioCtx??new (window.AudioContext||window.webkitAudioContext)();
    audioCtx=ctx;
    bus=ctx.createDynamicsCompressor();
    bus.threshold.value=-9;bus.knee.value=7;bus.ratio.value=4;bus.attack.value=.004;
    bus.connect(ctx.destination);
    musicGain=ctx.createGain();musicGain.gain.value=.38;musicGain.connect(bus);
    effectGain=ctx.createGain();effectGain.gain.value=soundOn?1:0;effectGain.connect(bus);
    uiGain=ctx.createGain();uiGain.gain.value=soundOn?.43:0;uiGain.connect(bus);
    uiBank=makeUiSounds();
  }
  function makeUiSounds(){
    // Recorded CC0 clicks, knocks and swishes are embedded as compact mono PCM.
    // The first input needs no network round trip and never falls back to a beep.
    const sounds={};
    for(const [name,encoded] of Object.entries(ARCADE_UI193.clips)){
      const bytes=atob(encoded),count=bytes.length/2;
      const buffer=ctx.createBuffer(1,count,ARCADE_UI193.rate);
      const x=buffer.getChannelData(0);
      for(let n=0;n<count;n++){
        const value=bytes.charCodeAt(n*2)|(bytes.charCodeAt(n*2+1)<<8);
        x[n]=(value>=32768?value-65536:value)/32768;
      }
      sounds[name]=buffer;
    }
    return sounds;
  }
  function stopUi(){
    for(const source of uiActive)source.stop();
    uiActive.clear();
  }
  function uiCue(name){
    if(!soundOn||document.hidden)return;
    channels();
    const at=performance.now();
    if(at-(uiLast.get(name)??-1000)<(name==='cursor'?42:70))return;
    uiLast.set(name,at);
    const emit=()=>{
      if(!soundOn||document.hidden||ctx.state!=='running'||performance.now()-at>300)return;
      if(name==='cursor')for(const source of uiActive)if(source.buffer===uiBank.cursor)source.stop();
      const source=ctx.createBufferSource();source.buffer=uiBank[name];
      source.connect(uiGain);uiActive.add(source);
      source.onended=()=>{uiActive.delete(source);source.disconnect();};source.start();
    };
    if(ctx.state==='running')emit();else ctx.resume().then(emit).catch(()=>{});
  }
  async function get(file,asJson=false){
    const r=await fetch(base+file);
    if(!r.ok)throw Error('音频加载失败 '+file);
    return asJson?r.json():ctx.decodeAudioData(await r.arrayBuffer());
  }
  let nextFightLoad201=0;
  function loadFightMusic201(){
    if(!ctx||!musicOn||document.hidden||music||fightMusicLoading||performance.now()<nextFightLoad201)return;
    fightMusicLoading=get('stonemason-web-loop-v202.m4a').then(track=>{music=track;syncScene();})
      .catch(error=>{nextFightLoad201=performance.now()+3000;console.warn(error.message);})
      .finally(()=>{fightMusicLoading=null;});
  }
  function unlock(){
    if(!soundOn&&!musicOn)return;
    channels();
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().then(syncScene).catch(()=>{});
    if(musicOn&&!selectionMusic&&!selectionLoading){
      selectionLoading=get('order-selection-v196.m4a').then(track=>{selectionMusic=track;syncScene();})
        .catch(error=>console.warn(error.message)).finally(()=>{selectionLoading=null;});
    }
    if(musicOn&&screen108==='fight')loadFightMusic201();
    if(soundOn&&!loading && !bank){
      loading=Promise.all([get('cues-v177.json',true),get('arena-cues-v177.m4a'),get('../arnold/call.m4a'),get('cues-v193.json',true),get('arcade-sfx-v193.m4a')])
        .then(([index,sounds,boss,effects,effectBank])=>{bossCall=boss;index.voice8=[0,boss.duration];clips=index;bank=sounds;sfxClips=effects;sfxBank=effectBank;syncScene();})
        .catch(error=>console.warn(error.message)).finally(()=>{loading=null;});
    }
  }
  function stopMusic(){
    if(!loop)return;
    const previous=loop;loop=null;loopScene=null;
    const now=ctx.currentTime,output=previous.menuFade;
    output.gain.cancelScheduledValues(now);output.gain.setValueAtTime(output.gain.value,now);
    output.gain.linearRampToValueAtTime(0,now+.020);previous.stop(now+.022);
  }
  function stopEffects(keepSpeech=false){
    for(const [source,voice] of playing){
      if(!keepSpeech || !voice)source.stop();
    }
    if(keepSpeech)return;
    voiceEnd=0;
    if(ctx){musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.value=loopScene==='select'?.30:.38;
      effectGain.gain.cancelScheduledValues(ctx.currentTime);effectGain.gain.value=soundOn?1:0;}
  }
  function halt(keepSpeech=false){
    stopMusic();stopEffects(keepSpeech);
  }
  function fightActive(){
    return !document.hidden&&screen108==='fight'&&!paused&&!ended;
  }
  function allowed(){
    return soundOn&&fightActive();
  }
  function syncScene(){
    const host=screen108==='fight'?document.querySelector('.matchbar108'):audioHome.parentNode;
    if(host&&controls.parentNode!==host){if(screen108==='fight')host.append(controls);else audioHome.after(controls);}
    const enabled=fightActive();
    if(roster!==fighters || (lastScreen==='fight' && screen108!=='fight'))halt();
    else if(lastAllowed&&!enabled)halt(ended&&screen108==='fight'&&soundOn&&!document.hidden&&!paused);
    roster=fighters;lastAllowed=enabled;lastScreen=screen108;
    const scene=musicOn&&!document.hidden?(screen108==='select'?'select':enabled?'fight':null):null;
    if(scene==='fight')loadFightMusic201();
    const track=scene==='select'?selectionMusic:music;
    if(loop&&(loopScene!==scene||loop.buffer!==track))stopMusic();
    musicButton.title=scene==='select'?'选人音乐：蓄势律动':scene==='fight'?'对战音乐：Stonemason · Zander Noriega':'选人与对战背景音乐';
    if(!track||!scene||loop||!ctx||ctx.state!=='running')return;
    const now=ctx.currentTime,level=scene==='select'?.30:.38;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.value=scene==='fight'&&voiceEnd>now?.15:level;
    if(scene==='fight'&&voiceEnd>now)musicGain.gain.setTargetAtTime(level,voiceEnd,.11);
    const source=ctx.createBufferSource(),fade=ctx.createGain();
    source.buffer=track;source.loop=true;source.loopStart=0;source.loopEnd=Math.min(scene==='select'?28.235283446712018:20.3076875,track.duration);
    source.menuFade=fade;source.connect(fade);fade.connect(musicGain);
    // The old music finishes its 20 ms fade before this source begins.
    const at=ctx.currentTime+.025;fade.gain.value=0;
    fade.gain.setValueAtTime(0,at);fade.gain.linearRampToValueAtTime(1,at+.055);
    source.onended=()=>{source.disconnect();fade.disconnect();};
    loop=source;loopScene=scene;source.start(at);
  }
  function play(key,level,pan,rate=1,at=0,voice=false){
    if(!bank||(!allowed()&&!(voice&&ended&&screen108==='fight'&&soundOn&&!document.hidden))||ctx.state!=='running')return;
    const sampled=!!sfxClips?.[key];
    const [offset,length]=(sampled?sfxClips:clips)[key],source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=key==='voice8'?bossCall:sampled?sfxBank:bank;source.playbackRate.value=rate;gain.gain.value=level;
    source.connect(gain);
    const output=voice?bus:effectGain;
    const stereo=ctx.createStereoPanner?.();
    if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(output);}else gain.connect(output);
    playing.set(source,voice);
    source.onended=()=>{playing.delete(source);source.disconnect();gain.disconnect();stereo?.disconnect();};
    source.start(Math.max(at,ctx.currentTime),offset,length);
  }
  function speech(key,pan=0,queue=true){
    if(!bank||!soundOn||document.hidden||screen108!=='fight'||ctx.state!=='running')return;
    const now=ctx.currentTime;
    const start=queue?Math.max(now,voiceEnd):now,end=start+clips[key][1];
    // Simultaneous ultimates share a ringside announcer; let both names finish.
    for(const [channel,quiet,normal] of [[musicGain,.15,.38],[effectGain,.70,1]]){
      const gain=channel.gain;gain.cancelScheduledValues(now);
      gain.setTargetAtTime(quiet,now,.025);gain.setTargetAtTime(normal,end,.11);
    }
    play(key,.90,pan,1,start,true);voiceEnd=end+.035;
  }
  function profile(id,key,kick){
    return profiles[id]?.[keys.indexOf(key)]??normals[kick?'kick':'punch'];
  }
  function position(x){return Math.max(-.55,Math.min(.55,(x-480)/720));}
  function impact(p,blocked){
    if(!bank||!allowed())return;
    const pan=position(p.audioX??480);
    if(blocked){
      play('block',.48,pan,1.02);
      return;
    }
    const [,attack,material]=profile(p.audioActor,p.key,p.kick);
    const pitch=[1,.985,1.02,1.008][hitIndex++%4];
    if(!p.isSuper){
      const kick=p.kick||p.event?.kick||p.key?.includes('kick');
      const sample=kick?(hitIndex%2?'heel':'heelAlt'):(hitIndex%2?'jab':'jabAlt');
      play(sample,kick?.59:.55,pan,pitch);return;
    }
    const repeated=p.ultimate&&!p.event.finisher;
    play(attack,repeated?.47:.66,pan,pitch*(p.event.finisher?.96:1));
    if(material!==attack)play(material,repeated?.20:.29,pan,pitch*(p.ultimate?.96:1.01));
    if(p.ultimate&&p.event.finisher)play('finisher',.62,pan,.98);
  }
  function motion(f){
    const cast=entry58(f);
    if(!cast||cast.aborted||f.hitstun||f.stun)return;
    const t=f.total-f.at,pan=position(f.x);
    if(cast.audioTime===t)return;
    cast.audioTime=t;
    // Intro Foley is attached to visible release or approach, ahead of impact.
    if(cast.key==='ultimate'){
      if(f.idx===4 && t>=26 && !cast.audioDog){cast.audioDog=true;play('bark',.49,pan,.94);}
      if(f.idx===3 && cast.phone?.flight && !cast.audioPhone){cast.audioPhone=true;play('rush',.40,pan,.79);}
    }
    const e=f.hitTimeline.find(e=>!e.audioSwing && !e.connected && t>=Math.max(0,e.start-2)&&t<e.end);
    if(!e)return;
    e.audioSwing=true;
    const [air]=profile(f.idx,cast.key,e.kick??cast.key.endsWith('kick'));
    play(air,cast.key==='ultimate'?.19:.26,pan,1.01);
  }
  const packet=attackPacket58;
  attackPacket58=function(f,e){return {...packet(f,e),audioActor:f.idx,audioX:f.x};};
  strikeSound58=impact;
  // Retired engine paths also use recordings; never resurrect an oscillator beep.
  beep=function(frequency){if(soundOn)play(frequency===180?'block':'body',.34,0);};
  const detect=battle173.detect;
  battle173.detect=function(a,b){if(bank&&allowed()){motion(a);motion(b);}return detect(a,b);};
  const start=Fighter.prototype.startAttack;
  Fighter.prototype.startAttack=function(...args){
    const previous=this.ultimateTitle;
    const result=start.apply(this,args);
    if(this.ultimateTitle && previous!==this.ultimateTitle)speech('voice'+(this.idx+1),.16*(this.player?1:-1));
    return result;
  };
  const paint=draw;
  draw=function(...args){syncScene();return paint.apply(this,args);};
  button.onclick=()=>{
    soundOn=!soundOn;label();
    try{localStorage.setItem('gym-effects-enabled',soundOn?'on':'off');}catch{}
    if(ctx){uiGain.gain.value=soundOn?.43:0;effectGain.gain.cancelScheduledValues(ctx.currentTime);effectGain.gain.value=soundOn?1:0;}
    if(soundOn)unlock();else{stopEffects();stopUi();}
  };
  musicButton.onclick=()=>{
    musicOn=!musicOn;label();
    try{localStorage.setItem('gym-music-enabled',musicOn?'on':'off');}catch{}
    if(musicOn){unlock();syncScene();}else stopMusic();
  };
  for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();stopUi();}else syncScene();});
  // Menu changes do not depend on the combat rendering loop.
  const sceneObserver=new MutationObserver(syncScene);
  sceneObserver.observe(document.body,{attributes:true,attributeFilter:['data-screen']});
  window.addEventListener('pagehide',()=>{halt();stopUi();});
  document.getElementById('backToSelect108')?.addEventListener('click',()=>queueMicrotask(syncScene));
  const previousSelection=showSelect108;
  showSelect108=function(...args){const result=previousSelection.apply(this,args);queueMicrotask(syncScene);return result;};
  // Capture before mobile/AI selection handlers, which may stop propagation and
  // replace the cards. Observe completed actions without changing their inputs.
  const state=()=>ready108?{chosen,active,mode:gameMode}:window.earlySelection114;
  window.addEventListener('pointerdown',()=>{navigationAt=-1000;unlock();},{capture:true,passive:true});
  window.addEventListener('keydown',event=>{
    if(screen108!=='select')return;
    unlock();
    const target=event.target,card=target?.closest?.('#cards .card');
    navigationAt=['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(event.code)?performance.now():-1000;
    if(!event.repeat&&card&&['Enter','Space'].includes(event.code)){
      const selection=state();
      if(selection?.mode!=='cpu'&&!document.body.classList.contains('mobile113')&&Number(card.dataset.i)===selection?.chosen[1-selection.active])uiCue('error');
    }
  },{capture:true,passive:true});
  window.addEventListener('focusin',event=>{
    if(screen108!=='select'||performance.now()-navigationAt>180)return;
    const target=event.target?.closest?.('#cards .card,.selectbox button,.selectbox select,.audio-controls192 button');
    if(target&&target!==lastFocus){lastFocus=target;uiCue('cursor');}
  },true);
  window.addEventListener('pointerover',event=>{
    if(screen108!=='select'||event.pointerType!=='mouse'||!ctx||ctx.state!=='running')return;
    const card=event.target?.closest?.('#cards .card');
    if(card&&card.dataset.i!==lastHover){lastHover=card.dataset.i;uiCue('cursor');}
  },{capture:true,passive:true});
  window.addEventListener('click',event=>{
    const target=event.target?.closest?.('button,#cards .card');
    if(!target||target.disabled)return;
    if(target.id==='backToSelect108'){
      unlock();uiCue('back');queueMicrotask(syncScene);return;
    }
    if(target===musicButton){uiCue('switch');queueMicrotask(syncScene);return;}
    if(screen108!=='select'&&target!==button)return;
    if(!target.closest('.selectbox')&&target!==button)return;
    const selection=state(),id=target.id;
    if(target.closest('.boss-tools'))return; // Its real launch is a nested #start click.
    if(target.matches('#cards .card')){
      const index=Number(target.dataset.i);
      const invalid=selection?.mode!=='cpu'&&!document.body.classList.contains('mobile113')&&index===selection?.chosen[1-selection.active];
      uiCue(invalid?'error':'confirm');
    }else if(id==='sound'){
      queueMicrotask(()=>{if(soundOn)uiCue('switch');});
    }else if(id==='start'){
      if(event.isTrusted||!window.earlySelection114?.wantsStart)uiCue(!ready108&&selection?.wantsStart?'back':'start');
    }else uiCue('switch');
    queueMicrotask(syncScene);
  },true);
  document.querySelector('#aiDifficulty')?.addEventListener('change',()=>uiCue('switch'),true);
  return {
    remote187(e){
      if(e.kind==='cast'){
        if(e.key==='ultimate')speech('voice'+(e.actor+1),.16*(e.player?1:-1));
        else if(bank&&allowed())play(profile(e.actor,e.key,e.kick)[0],.23,position(e.x),1.05);
      }else if(e.kind==='contact')impact(e.packet,e.blocked);
    },
    connectGameAudio(){
      channels();
      const output=ctx.createMediaStreamDestination();bus.connect(output);
      return {track:output.stream.getAudioTracks()[0],close(){bus.disconnect(output);output.stream.getTracks().forEach(t=>t.stop());}};
    },
    guard(f){play('block',.46,position(f.x),1.02);},
    ready(){
      syncScene();
      if(!bank||!allowed()||ctx.state!=='running')return false;
      speech('ready');
      return true;
    },
    countdown(digit){syncScene();speech(['fight','one','two','three'][digit],0,false);},
    result(r){
      syncScene();
      speech(r.reason==='timeout'?'timeup':r.draw?'doubleko':'ko');
      speech(r.draw?'draw':gameMode==='cpu'?(r.winner===0?'win':'loss'):(r.winner===0?'p1':'p2'));
    }
  };
})();
