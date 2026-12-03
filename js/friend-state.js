/* Authoritative presentation snapshots. No guest hit checks or damage simulation. */
const FriendState187=(()=>{
  const denied=new Set(['__proto__','prototype','constructor']);
  let remote=false,predicting=false,flights=[],lastAudio=0,events=[],eventId=0;
  const canvasIds=new WeakMap(),canvases=new Map();
  const tints=new Map();
  const keyFor=im=>{const u=new URL(im.src,location.href);return u.pathname+u.search;};
  function scanCanvases(){
    const seen=new Set();
    function walk(v,key,depth){
      if(!v||typeof v!=='object'||seen.has(v)||depth>6)return;seen.add(v);
      if(v instanceof HTMLCanvasElement){canvasIds.set(v,key);canvases.set(key,v);return;}
      if(v instanceof Node)return;
      if(v instanceof Map){for(const [k,item]of v)walk(item,key+'/'+(k instanceof HTMLImageElement?keyFor(k):String(k)),depth+1);}
      else for(const [k,item]of Object.entries(v))walk(item,key+'/'+k,depth+1);
    }
    for(const [key,value]of Object.entries({renderSprites,ultimateActionRenderSheets,ultimateEffectRenderSheets}))walk(value,key,0);
  }
  function encode(value){
    const seen=new Map(),nodes=[];
    function pack(v,trail='root'){
      if(v===undefined||typeof v==='function')return ['u'];
      if(v===null||typeof v==='string'||typeof v==='boolean')return v;
      if(typeof v==='number')return Number.isFinite(v)?v:null;
      if(v===fighters)return ['r'];
      const slot=fighters.indexOf(v);if(slot>=0)return ['f',slot];
      if(v instanceof HTMLImageElement)return ['i',keyFor(v)];
      if(v instanceof HTMLCanvasElement){
        if(v.networkTint187){const t=v.networkTint187;return ['t',keyFor(t.sprite),t.cols,t.rows,t.pose];}
        if(!canvasIds.has(v))scanCanvases();const key=canvasIds.get(v);if(!key)throw Error('Unregistered presentation canvas '+trail+' '+v.width+'x'+v.height);return ['c',key];
      }
      if(v instanceof Node||v instanceof WeakMap||v instanceof WeakSet)return ['u'];
      if(seen.has(v))return ['o',seen.get(v)];
      const id=nodes.length;seen.set(v,id);nodes.push(null);
      if(Array.isArray(v))nodes[id]=['a',v.map((x,i)=>pack(x,trail+'/'+i))];
      else if(v instanceof Set)nodes[id]=['s',[...v].map((x,i)=>pack(x,trail+'/set'+i))];
      else if(v instanceof Map)nodes[id]=['m',[...v].map(([k,x],i)=>[pack(k,trail+'/key'+i),pack(x,trail+'/map'+i)])];
      else nodes[id]=[v instanceof Fighter?'F':'v',Object.fromEntries(Object.entries(v)
        .filter(([k,x])=>!denied.has(k)&&typeof x!=='function').map(([k,x])=>[k,pack(x,trail+'/'+k)]))];
      return ['o',id];
    }
    const root=pack(value);return {root,nodes};
  }
  function decode(data){
    if(!data||!Array.isArray(data.nodes)||data.nodes.length>6000)throw Error('Invalid presentation state');
    const values=data.nodes.map(([kind])=>kind==='a'?[]:kind==='s'?new Set():kind==='m'?new Map():kind==='F'?Object.create(Fighter.prototype):{});
    function unpack(v){
      if(!Array.isArray(v))return v;
      const [kind,id]=v;
      if(kind==='u')return undefined;
      if(kind==='r')return fighters;
      if(kind==='f')return fighters[id];
      if(kind==='o')return values[id];
      if(kind==='i'){const image=window.gameImages187.get(id);if(!image)throw Error('Unknown game image '+id);return image;}
      if(kind==='t'){
        const key=v.slice(1).join('|');if(!tints.has(key)){
          const sprite=window.gameImages187.get(id);if(!sprite)throw Error('Unknown tint source '+id);
          tints.set(key,window.tintRalfCapture187({sprite,cols:v[2],rows:v[3],pose:v[4]}).plate);
        }return tints.get(key);
      }
      if(kind==='c'){if(!canvases.has(id))scanCanvases();if(!canvases.has(id))throw Error('Unknown game canvas '+id);return canvases.get(id);}
      throw Error('Unknown presentation reference');
    }
    data.nodes.forEach(([kind,body],i)=>{
      const target=values[i];
      if(kind==='a')target.push(...body.map(unpack));
      else if(kind==='s')body.forEach(x=>target.add(unpack(x)));
      else if(kind==='m')body.forEach(([k,v])=>target.set(unpack(k),unpack(v)));
      else for(const [k,v]of Object.entries(body))if(!denied.has(k))target[k]=unpack(v);
    });
    return unpack(data.root);
  }
  function capture(){
    return encode({actors:fighters.map(f=>({...f})),
      v:{hitStop,shake,elapsed,sim58,attackSerial58,clock75,frozen75,lastSim75,clock89,
        particles,hitEffects,fx58,shots58,objects69,impacts75,combos89,anchors93,
        rosterRef75,roster89,anchorRoster93,roundResult72,roundPlayers72,running,paused,ended,keys},
      clock:roundClock72.remaining,entrance:roundEntrance.capture187(),gallery:gallery.capture187(),
      poses:window.contactView187.capture(),flights:battle173.views187(),
      hold:finishHold?{result:finishHold.result,visible:finishHold.visible}:null,
      trail:fighters.map(f=>healthTrail90.get(f)||null),audio:events.slice(-48)});
  }
  function clone(v,seen=new Map()){
    if(!v||typeof v!=='object'||v===fighters||fighters.includes(v)||v instanceof Node)return v;
    if(seen.has(v))return seen.get(v);
    const out=Array.isArray(v)?[]:v instanceof Set?new Set():v instanceof Map?new Map():v instanceof Fighter?Object.create(Fighter.prototype):{};seen.set(v,out);
    if(v instanceof Set)for(const x of v)out.add(clone(x,seen));
    else if(v instanceof Map)for(const [k,x]of v)out.set(clone(k,seen),clone(x,seen));
    else for(const [k,x]of Object.entries(v))if(!denied.has(k))out[k]=clone(x,seen);
    return out;
  }
  function apply(s,extra=0){
    if(s.actors.length!==2)return;
    const actorFields=clone(s.actors);
    for(let i=0;i<2;i++){
      const f=fighters[i],fields=actorFields[i];
      for(const k of Object.keys(f))if(!(k in fields))delete f[k];
      Object.assign(f,fields);
    }
    ({hitStop,shake,elapsed,sim58,attackSerial58,clock75,frozen75,lastSim75,clock89,
      particles,hitEffects,fx58,shots58,objects69,impacts75,combos89,anchors93,
      rosterRef75,roster89,anchorRoster93,roundResult72,roundPlayers72,running,paused,ended}=s.v);
    keys={...s.v.keys};jumpTap={};window.daimonView187?.();
    const progress=s.v.running&&!s.v.paused&&!s.v.ended;
    roundClock72.remaining=Math.max(0,s.clock-(progress?extra:0));roundClock72.last=performance.now();
    if(progress){
      const ticks=extra/STEP;clock75+=ticks;clock89+=ticks;
      if(!hitStop){const f=fighters[0];f.anim+=ticks;if(f.attack)f.at=Math.max(0,f.at-ticks);
        else if(f.walkActive&&Math.abs(f.vx)>.05){const before=f.x;f.x=clamp75(f.x+f.vx*ticks,55,905);f.updateLocomotion(before);}}
    }
    const entrance=clone(s.entrance);roundEntrance.restore187(entrance,extra);
    gallery.restore187(s.gallery);window.contactView187.restore(s.poses);
    healthTrail90=new WeakMap(fighters.map((f,i)=>[f,s.trail[i]]).filter(([,v])=>v));
    flights=s.flights;
    // Guest endings are sampled from authority; they never schedule a result themselves.
    finishHold=s.hold;
    roundCallout.hidden=!s.hold;
    if(s.hold){roundCallout.dataset.outcome=s.hold.result.draw?'draw':s.hold.result.winner===1?'win':'lose';roundCallout.textContent=s.hold.result.draw?'平局':s.hold.result.winner===1?'胜利':'失败';}
  }
  function audio(e){
    if(predicting||remote||!window.friendMatch?.hostFight)return;
    events.push({...e,id:++eventId});if(events.length>64)events.shift();
  }
  for(const key of ['ready','countdown','result']){
    const original=arenaAudio[key];arenaAudio[key]=function(...args){audio({kind:'cue',key,args});return original.apply(this,args);};
  }
  const start=Fighter.prototype.startAttack;
  Fighter.prototype.startAttack=function(...args){
    const previous=entry58(this),value=start.apply(this,args),cast=entry58(this);
    if(cast&&cast!==previous)audio({kind:'cast',key:cast.key,actor:this.idx,player:this.player,x:this.x,kick:cast.key.includes('kick')});
    return value;
  };
  const connect=connect58;
  connect58=function(f,b,p,point){
    if(predicting)return;
    const from=audit58.length,value=connect(f,b,p,point);
    const hit=audit58.slice(from).find(e=>e.kind==='contact');
    if(hit)audio({kind:'contact',blocked:hit.blocked,packet:{audioActor:f.idx,audioX:point.x,key:p.key,kick:p.kick,isSuper:p.isSuper,ultimate:p.ultimate,event:{finisher:!!p.event.finisher}}});
    return value;
  };
  const paint=drawHitEffects;
  drawHitEffects=function(){paint();if(remote)for(const p of flights)window.netDraw187?.[p.kind]?.(p);};
  const codes=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyI','KeyL'];
  function predict(s,commands,from,to,emit){
    const a=fighters[0],b=fighters[1];
    if(!running||paused||ended||roundEntrance.active||s.hold)return;
    let time=from,remaining=commands.slice(),steps=0;
    predicting=true;const audible=soundOn;soundOn=false;
    try{
      while(time<to&&steps++<30){
        const next=Math.min(to,time+STEP);
        while(remaining.length&&remaining[0].time<=next){const e=remaining.shift();emit(e.down?'keydown':'keyup',codes[e.i]);}
        if(hitStop<=0){
          const ax=a.x,ay=a.y,hp=a.hp,energy=a.energy,before=b.x;
          b.update(next-time,a,1);b.updateLocomotion(before);
          // Only predict our own body; grabs, damage and opponent displacement await authority.
          a.x=ax;a.y=ay;a.hp=hp;a.energy=energy;
          const gap=(a.x-b.x)*b.face,min=(a.c.bulk+b.c.bulk)*39;
          if(Math.abs(a.y-b.y)<60&&gap>=0&&gap<min)b.x=a.x-b.face*min;
        }
        time=next;
      }
    }finally{soundOn=audible;predicting=false;}
  }
  function render(s,extra=0){
    if(s.hold){
      if(s.hold.visible>=135)drawRoundEnding({...s.hold,visible:s.hold.visible+extra});
      else {const hold=finishHold;finishHold=null;draw();finishHold=hold;}
    }else draw();
  }
  function replayAudio(s){
    for(const e of s.audio||[]){
      if(e.id<=lastAudio)continue;lastAudio=e.id;
      if(e.kind==='cue'&&['ready','countdown','result'].includes(e.key))arenaAudio[e.key](...e.args);
      else if(e.kind==='cast'||e.kind==='contact')arenaAudio.remote187(e);
    }
  }
  return {capture,decode,apply,predict,render,replayAudio,
    reset(isRemote){remote=isRemote;lastAudio=0;events=[];eventId=0;flights=[];},
    async prepare(selection){chosen=selection;gameMode='pvp';const previous=fighters;await begin();
      if(fighters===previous||fighters.some((f,i)=>f.idx!==selection[i]))throw Error('角色资源未准备完成');
      roundEntrance.cancel();running=false;paused=true;clearFinishHold();},
    get predicting(){return predicting;}
  };
})();
