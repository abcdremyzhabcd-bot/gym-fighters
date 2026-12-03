// One fixed-step contact batch for melee, grabs and objects in flight.
let chinBottleSweep173;
const battle173 = (() => {
  let collecting = null, roster = null, installed = false, resolving = null, packet = null;
  const flights = [];
  const routes = [
    {superBackPunch:[1,'superBoth']},
    {superPunch:[1,'superKick','superBoth'], superFrontKick:[2,'superBackPunch','superBoth']},
    {superPunch:[3,'superBoth'], superBackPunch:[2,'superBoth'], superFrontKick:[1,'superPunch']},
    {superPunch:[1,'superBoth']},
    {superPunch:[[1,'superKick'],[2,'superBoth']], superFrontKick:[1,'superPunch']},
    {superPunch:[1,'superBackPunch'], superBackPunch:[2,'superBoth']},
    {superFrontKick:[1,'superKick']},
    {superBackPunch:[2,'superBoth'],superFrontKick:[1,'superBoth']}
  ];
  function offer(f,b,kind,apply) {
    if (!collecting) return apply();
    collecting.push({f,b,kind,apply});
  }
  function fly(f,step,draw,view) {
    sync();
    flights.push({f,step,draw,view});
  }
  function sync() {
    if(roster!==fighters){flights.length=0;roster=fighters;}
  }
  function held(b){
    const owner=fighters[1-b.player],s=owner&&entry58(owner);
    return b.huiSeal?.round===fighters || !!(s&&!s.aborted&&
      (s.huiHold?.target===b || s.drain?.victim===b || s.bind?.target===b));
  }
  function canThrow(f,b,move) {
    if (b.hp<=0 || b.throwProtectedUntil>sim58 || b.stun>0 && b.hitstun<=0) return false;
    if (!b.hitstun) return true;
    const source=entry58(f)?.throwSource173;
    return move.kind==='daimon-overhead' && source==='stand-punch' ||
           move.kind==='daimon-reap' && source==='crouch-punch';
  }
  function interrupt(f) {
    f.attack=''; f.at=0; f.cool=f.stun; f.input91=[]; f.bufferedAttack='';
    f.landing98=[]; f.queue90=f.jumpBuffer98=f.confirm90=f.contact173=null;
  }
  function clash(f) {
    f.stun=f.hitstun=f.hitstunTotal=Math.max(6,f.hitstun);
    interrupt(f);
  }
  // Temporarily reinstate only the outgoing pose when the other contact in
  // this batch already interrupted it. Incoming damage and stun survive.
  const poseFields=['attack','at','cool','stun','hitstun','crouchAttack','airAttack','y','vy','vx','jumpWindup'];
  const pose=f=>Object.fromEntries(poseFields.map(k=>[k,f[k]]));
  function move(a,b) {
    // Both players aim at the opponent's start-of-step position. Apply any
    // displacement from carrying the opponent after both movements are known.
    const ax=a.x,ay=a.y,bx=b.x,by=b.y;
    a.update(STEP,b,0);
    const nextX=a.x,nextY=a.y,pushX=b.x-bx,pushY=b.y-by;
    a.x=ax;a.y=ay;b.x=bx;b.y=by;
    b.update(STEP,a,1);
    a.x=clamp75(nextX+a.x-ax,55,905);a.y=nextY+a.y-ay;
    b.x=clamp75(b.x+pushX,55,905);b.y+=pushY;
  }
  const controlsAllowed=f=>!resolving?.contested.has(f);
  function heal(f,amount){
    if(resolving)resolving.heals.set(f,(resolving.heals.get(f)||0)+amount);
    else f.hp=Math.min(f.c.maxHP??MAX_HP,f.hp+amount);
  }
  function settle(batch) {
    if(!batch.length)return;
    const poses=new Map(fighters.map(f=>[f,pose(f)]));
    const throws=batch.filter(c=>c.kind==='throw');
    const doubleThrow=throws.length===2 && throws[0].f!==throws[1].f;
    if(doubleThrow){
      const axis=Math.sign(fighters[0].x-fighters[1].x)||-fighters[0].face;
      for(const f of fighters){
        clash(f);f.x=clamp75(f.x+(f.player?-axis:axis)*9,55,905);f.throwProtectedUntil=sim58+12;
      }
    }
    const eligible=batch.filter(c=>c.kind==='object' || !doubleThrow && !throws.some(g=>g.b===c.f));
    const contested=new Set(eligible.filter(c=>eligible.some(x=>x.b===c.f)).map(c=>c.f));
    const accepted=eligible.filter(c=>!contested.has(c.f)||!['throw','catch'].includes(c.kind));
    const heals=new Map();
    resolving={contested,heals};
    try {
    for(const c of accepted){
      const saved=pose(c.f),original=poses.get(c.f);
      const interrupted=original.attack && !c.f.attack;
      if(interrupted)Object.assign(c.f,original);
      try{c.apply();}finally{if(interrupted){Object.assign(c.f,saved);interrupt(c.f);}}
    }
    for(const c of eligible)if(c.kind==='catch' && contested.has(c.f))clash(c.b);
    for(const [f,amount] of heals)f.hp=Math.min(f.c.maxHP??MAX_HP,f.hp+amount);
    }finally{resolving=null;}
    for(const f of fighters){
      if(f.hitstun>0 && !f.attack){
        const s=f.combat58;
        if(s){s.captured=s.gripped=s.huiHold=null;if(s.drain)s.drain.victim=null;if(s.cart)s.cart.target=null;}
        f.input91=[]; f.queue90=f.jumpBuffer98=null; f.landing98=[];
        if(f.huiVictim && !entry58(f.huiVictim.owner))delete f.huiVictim;
      }
    }
  }
  function detect(a,b) {
    sync();
    const pending=[];
    collecting=pending;
    try {
      a.hitCheck(b);b.hitCheck(a);
      for(const p of shots58){
        p.previousX=p.x;
        if(p.born!==sim58){p.x+=p.vx;p.age++;}
        if(!p.packet.event.connected){
          const contact=core58.projectileContact(p,p.target);
          if(contact)offer(p.owner,p.target,'object',()=>connect58(p.owner,p.target,p.packet,contact));
        }
      }
      for(let i=flights.length-1;i>=0;i--)if(!flights[i].step())flights.splice(i,1);
    }finally{collecting=null;}
    settle(pending);
    shots58=shots58.filter(p=>!p.packet.event.connected && p.age<p.max && p.x>-120 && p.x<1080);
  }
  function route(f,type,mark) {
    const rule=routes[f.idx]?.[f.attack];
    if(!rule)return false;
    const t=f.total-f.at, next=f.hitTimeline[mark.beat];
    if(next && t>=next.start)return false;
    const end=f.hitTimeline[mark.beat-1].end;
    const landing=move66(f)?.arc70?.[2]??0;
    if(t>Math.max(end,landing)+5)return false;
    const choices=Array.isArray(rule[0])?rule:[rule];
    return choices.some(([beat,...to])=>mark.beat===beat && to.includes(type));
  }
  function install() {
    if(installed)return;
    installed=true;
    const hit=connect58;
    connect58=function(f,b,p,point){
      if(collecting)return offer(f,b,p.projectile?'object':'strike',()=>connect58(f,b,p,point));
      const was=p.event.connected;
      const previous=packet;packet=p;
      let result;
      try{result=hit(f,b,p,point);}finally{packet=previous;}
      if(!was && p.event.connected && entry58(f)?.serial===p.serial){
        const beat=f.hitTimeline.indexOf(p.event)+1;
        f.contact173={serial:p.serial,beat,blocked:!b.hitstun,tick:sim58,target:b,key:p.key};
        if(p.moveKind?.startsWith('daimon-') && entry58(f)?.bind)b.throwProtectedUntil=sim58+Math.max(12,b.hitstun+5);
      }
      return result;
    };
    const oldBlock=GuardCore59.canBlock;
    GuardCore59.canBlock=function(f,b,p={}){
      const move=entry58(f);
      const e=packet?.event ?? (move && f.hitTimeline.find(e=>!e.connected && f.total-f.at>=e.start && f.total-f.at<e.end));
      return oldBlock(f,b,{...p,overhead:p.overhead||e?.overhead||(packet?.key??move?.key)?.startsWith('air-'),low:p.low||e?.low});
    };
    const oldCancel=cancel90;
    cancel90=function(f,type){
      if(!f.attack || f.stun>0 || f.hitstun>0 || ended || f.hp<=0 || type==='superBoth'&&f.energy<MAX_ENERGY)return false;
      const s=entry58(f),m=f.contact173;
      if(!s||!m||s.serial!==m.serial)return false;
      if(normalType97(f.attack)){
        if(f.y<0 || s.key.startsWith('air-'))return false;
        if(m.blocked)return type==='superPunch' && sim58-m.tick<=balance90.confirm;
        return oldCancel(f,type);
      }
      if(f.attack==='superBoth'||m.blocked||f.y<-.1)return false;
      return route(f,type,m);
    };
    const start=Fighter.prototype.startAttack;
    Fighter.prototype.startAttack=function(type,...rest){
      const old=entry58(this),mark=this.contact173;
      if(this.idx===4 && type==='superBackPunch' && (this.releasedBottle || this.bottleDebris || Math.abs(this.x-fighters[1-this.player].x)>315))return;
      const target=fighters[1-this.player];
      const source=mark?.target===target && target?.hitstun>0?mark.key:null;
      const out=start.call(this,type,...rest),next=entry58(this);
      if(next && next!==old){next.throwSource173=source;this.contact173=null;}
      return out;
    };
    // A directional follow-up can also be buffered during the preceding hit.
    // Keep player input through recovery, including whiff and block.
    const drain=drainInput91;
    drainInput91=function(f){
      const q=f.input91;
      if(!q?.length || f.stun>0||f.hitstun>0||ended||f.hp<=0)return drain(f);
      while(q.length && q[0].until<clock89)q.shift();
      if(!q.length||hitStop>0)return;
      if(!f.attack && !f.cool){dispatch97(f,q.shift());return;}
      const i=q.findIndex(c=>cancel90(f,c.type??plainType91(f,c.button)));
      if(i>=0){const c=q.splice(0,i+1).at(-1);dispatch97(f,c);}
    };
    const paint=drawHitEffects;
    drawHitEffects=function(){paint();if(roster===fighters)for(const p of flights)p.draw?.();};
  }
  return {offer,detect,canThrow,move,fly,heal,held,controlsAllowed,install,
    views187(){return roster===fighters?flights.map(p=>p.view?.()).filter(Boolean):[];},
    get inFlight(){return roster===fighters && flights.length>0;}};
})();
