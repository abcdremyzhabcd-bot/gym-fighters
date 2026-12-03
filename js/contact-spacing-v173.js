// Positions use the game's 960-pixel stage and the registered full-body sprites.
(() => {
  const update = Fighter.prototype.update;
  const hitCheck = Fighter.prototype.hitCheck;
  const connect = connect58;
  const spacing = resolveSpacing;
  const masksBySprite = new WeakMap();
  const impactPoses = new WeakMap();
  window.contactView187={capture(){return fighters.map(f=>impactPoses.get(f)||null);},
    restore(views){fighters.forEach((f,i)=>{if(views[i])impactPoses.set(f,views[i]);else impactPoses.delete(f);});}};
  const stopped = new WeakMap();
  let push = null;

  // The passing pose already shows the runner's shoe extending into a close
  // opponent. The same single kick stays active through full extension.
  for (const key of ['stand-kick','air-kick']) {
    const motion=runnerActions[key];
    motion.events[0].start=motion.frames[1].start;
  }
  // Unroll into the fighter's own short reaching punch before the long lunge.
  // Both photographs belong to a single damage event.
  const roll=MOVE66[4]['special-front-kick'];
  const rollEvent=roll.events[0], peak=roll.frames.findIndex(p=>p.start===rollEvent.start);
  roll.frames[peak-1].frame=15;
  rollEvent.start=roll.frames[peak-1].start;

  // The rising tackle puts both shoes in play. The lower, forward shoe can
  // reach a standing fighter while the vertical shoe can intercept a jump.
  const secondShoe=new Map([[risingStart,[375,191]],[risingMid,[394,229]],
    [upBoot,[399,275]],[risingTurn,[368,316]]]);

  // Aim a follow-up at a low, involuntary recoil with the fighter's own
  // lowered straight. Use its full pose and its registered fist together.
  const startAttack=Fighter.prototype.startAttack,baseVisual=visual58;
  Fighter.prototype.startAttack=function(...args) {
    const prior=entry58(this),result=startAttack.apply(this,args),cast=entry58(this);
    const target=fighters[1-this.player];
    if (cast && cast!==prior && cast.key==='stand-punch' && target?.hitstun>0 && target.y===0) {
      const v=getFighterVisualFrame(target);
      const bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
      const head=target.floor+(bounds.y-v.baseline)*v.scale;
      const data=combatData63(this),motion=data.actions[cast.key];
      const first=motion.frames[core58.frameAt(motion,motion.events[0].start)];
      const fist=core58.worldTip(data.frames[first.frame],this,.75*this.c.height*BODY_NORMAL66[this.idx]);
      cast.lowerPunch=head>fist.y-5;
    }
    return result;
  };
  visual58=function(f) {
    const v=baseVisual(f);
    if (!v || !entry58(f)?.lowerPunch) return v;
    const data=combatData63(f),low=data.actions['crouch-punch'];
    const t=f.total-f.at,e=v.group.events[0],other=low.events[0];
    const time=t<e.start?t*other.start/e.start:t<e.end?other.start:
      other.end+(t-e.end)*(low.duration-other.end)/Math.max(1,v.group.duration-e.end);
    const part=low.frames[core58.frameAt(low,time)];
    if(f.idx===huiIndex)return {...v,...huiPicture(huiFrameNames[part.frame],v.kind),part,meta:data.frames[part.frame]};
    return {...v,pose:part.frame,meta:data.frames[part.frame],part};
  };

  function limbStrike(f, cast) {
    if (normalStrike126(cast.key)) return true;
    const move = move66(f);
    if (!move || cast.key === 'ultimate') return false;
    if (move.terry) return !move.projectile;
    if (move.kyo) return move.kind === 'double-kick' || move.kind === 'aragami';
    if (move.ralf) return true;
    if (move.chin) return move.kind !== 'chin-throw';
    return f.idx===runnerIndex || (f.idx===huiIndex && ['hui-slide','hui-arrow'].includes(move.kind));
  }

  // Rasterize each displayed pose at stage scale. Only store alpha, once per
  // pose; compressed atlases keep their logical coordinates via image-loader.
  function silhouette(f) {
    const v=getFighterVisualFrame(f);
    const {sprite,cols,rows,pose,scale,baseline}=v;
    if (!sprite || !spriteWidth(sprite)) return null;
    let poses=masksBySprite.get(sprite);
    if (!poses) masksBySprite.set(sprite,poses=new Map());
    const key=[cols,rows,pose,scale].join('/');
    let mask=poses.get(key);
    if (!mask) {
      const w=spriteWidth(sprite)/cols, h=spriteHeight(sprite)/rows;
      const tile=document.createElement('canvas');
      tile.width=Math.ceil(w*scale); tile.height=Math.ceil(h*scale);
      const c=tile.getContext('2d',{willReadFrequently:true});
      c.imageSmoothingQuality='high';
      c.drawImage(sprite,pose%cols*w,Math.floor(pose/cols)*h,w,h,0,0,w*scale,h*scale);
      const rgba=c.getImageData(0,0,tile.width,tile.height).data;
      const alpha=new Uint8Array(tile.width*tile.height);
      for (let i=0;i<alpha.length;i++) alpha[i]=rgba[4*i+3];
      mask={alpha,w:tile.width,h:tile.height};
      poses.set(key,mask);
    }
    const origin=f.x+fighterVisualOffset(f)*f.face;
    return {mask,x:origin-256*scale*f.face,y:f.floor+f.y-baseline*scale,face:f.face};
  }

  function solid(body,x,y) {
    const col=Math.floor((x-body.x)*body.face),row=Math.floor(y-body.y);
    return col>=0 && col<body.mask.w && row>=0 && row<body.mask.h &&
      body.mask.alpha[row*body.mask.w+col]>=155;
  }

  function limbContact(f,b,tip,kick) {
    if ((b.x-f.x)*f.face<=0) return null;
    const attack=silhouette(f), target=silhouette(b);
    if (!attack || !target) return null;
    const width=(kick?24:17)*f.c.height, height=(kick?13:10)*f.c.height;
    const cx=tip.x-f.face*width*.28;
    let point=null, nearest=Infinity, depth=0, count=0;
    for (let y=Math.ceil(tip.y-height)+.5;y<=tip.y+height;y++) {
      const radius=width*Math.sqrt(Math.max(0,1-((y-tip.y)/height)**2));
      const left=Math.ceil(cx-radius-.5)+.5,right=Math.floor(cx+radius-.5)+.5;
      let nearEdge=null;
      for (let x=f.face>0?left:right;x>=left && x<=right;x+=f.face) {
        if (!solid(target,x,y)) {nearEdge=null;continue;}
        if (nearEdge===null) {
          nearEdge=x;
          while (solid(target,nearEdge-f.face,y)) nearEdge-=f.face;
        }
        if (!solid(attack,x,y)) continue;
        count++;
        const distance=(x-tip.x)**2+(y-tip.y)**2;
        if (distance<nearest) {nearest=distance;point={x,y};}
        depth=Math.max(depth,(x-nearEdge)*f.face);
      }
    }
    return count>=3?{point,clearance:depth}:null;
  }

  // Keep both contact silhouettes on screen through hitstop. Simulation and
  // damage use live state; the recoil sprite starts on the next physics step.
  const liveFrame=getFighterVisualFrame,liveOffset=fighterVisualOffset,paint=drawFighter;
  let painting=null;
  getFighterVisualFrame=function(f) {
    return painting===f && impactPoses.has(f)?impactPoses.get(f).frame:liveFrame(f);
  };
  fighterVisualOffset=function(f) {
    return painting===f && impactPoses.has(f)?impactPoses.get(f).offset:liveOffset(f);
  };
  drawFighter=function(f) {
    const outer=painting;
    painting=f;
    try {return paint(f);} finally {painting=outer;}
  };

  Fighter.prototype.hitCheck=function(b) {
    const cast=entry58(this);
    if (!cast || !limbStrike(this,cast)) return hitCheck.call(this,b);
    if (cast.aborted || this.hp<=0 || this.stun>0 || this.hitstun>0 || b.hp<=0) return;
    const t=this.total-this.at;
    const event=this.hitTimeline.find(e=>!e.connected && t>=e.start && t<e.end);
    if (!event) return;
    const tip=limb58(this);
    if (!tip) return;
    const packet=attackPacket58(this,event);
    if (packet.moveKind==='aragami') cast.fistTip??={...tip};
    let hit=limbContact(this,b,tip,packet.kick);
    if (!hit && packet.moveKind==='rising-tackle') {
      const shoe=secondShoe.get(visual58(this).pose);
      if (shoe) hit=limbContact(this,b,core58.worldTip({tip:shoe},this,.75*this.c.height*BODY_NORMAL66[this.idx]),true);
    }
    if(!hit && packet.moveKind==='chin-willow' && event===this.hitTimeline[1]){
      const point=chinBottleSweep173(this,b,t,event);
      if(point)hit={point,clearance:0};
    }
    if (!hit) return;
    const attackPose={frame:liveFrame(this),offset:liveOffset(this)};
    const targetPose={frame:liveFrame(b),offset:liveOffset(b)};
    packet.contactClearance=hit.clearance;
    return battle173.offer(this,b,'strike',()=>{
connect58(this,b,packet,hit.point);
    if (event.connected) {
      impactPoses.set(this,attackPose);
      impactPoses.set(b,targetPose);
      hitStop=Math.max(hitStop,3);
    }
});
  };

  function staged(f) {
    const s=entry58(f);
    return s && !s.aborted && (s.huiHold || s.bind || s.cart?.target || s.captured || s.drain?.victim);
  }

  function contactClearance(f,b,packet) {
    if (packet.contactClearance!==undefined) return packet.contactClearance;
    // The rising flame uses an ellipse against the same hurtbox
    // as kyoOverlap. Read it before the defender switches to a hit reaction.
    if (packet.moveKind!=='oniyaki') return null;
    const shape=kyoStrike(f,packet.event,f.total-f.at), box=core58.hurtBox(b);
    const dy=clamp75(shape.y,box.top,box.bottom)-shape.y;
    const reach=shape.w*.44*Math.sqrt(Math.max(0,1-(dy/(shape.h*.43))**2));
    const near=f.face>0?box.left:box.right;
    return Math.max(0,(shape.x-near)*f.face+reach);
  }

  function advancePush(a,b) {
    if (!push) return;
    const {attacker,target,side}=push;
    if (!((a===attacker && b===target)||(b===attacker && a===target)) ||
        (target.x-attacker.x)*side<=0 || staged(a) || staged(b)) {
      push=null;
      return;
    }
    const travel=clamp75(++push.tick/push.duration,0,1);
    const eased=travel*travel*(3-2*travel);
    const gap=(target.x-attacker.x)*side;
    const scheduled=push.clearance*eased;
    const step=Math.min(scheduled-push.applied,Math.max(0,push.startGap+push.clearance-gap));
    push.applied=scheduled;
    const wallRoom=side>0?905-target.x:target.x-55;
    const retreat=Math.min(step,wallRoom);
    target.x+=side*retreat;
    attacker.x=clamp75(attacker.x-side*(step-retreat),55,905);
    // Root motion or held forward input must not undo corner recoil next tick.
    for (const actor of [attacker,target]) {
      const lock=stopped.get(actor);
      if (lock) lock.x=actor.x;
    }
    if (travel>=1 || gap>=push.startGap+push.clearance) push=null;
  }

  Fighter.prototype.followupGap=function(target) {
    const gap=(target.x-this.x)*this.face;
    if (push?.attacker!==this || push.target!==target || this.face!==push.side) return gap;
    return Math.max(gap,Math.min(gap+push.clearance-push.applied,push.startGap+push.clearance));
  };

  connect58=function(f,b,packet,point) {
    const was=packet.event.connected, cast=entry58(f);
    const depth=was?null:contactClearance(f,b,packet);
    // Reserve overlapping pixels and limit cumulative recoil to close fighting
    // distance, including on repeated hits and when the attacker recoils in a corner.
    const gap=Math.abs(b.x-f.x);
    const closeGap=(f.c.bulk+b.c.bulk)*39+14;
    const clearance=depth===null?null:Math.max(0,Math.min(depth-6,closeGap-gap));
    const result=connect(f,b,packet,point);
    if (was || !packet.event.connected) return result;
    const side=Math.sign(b.x-f.x)||f.face;
    if (clearance!==null) {
      b.knock=0;
      push=clearance>0 ? {attacker:f,target:b,side,startGap:(b.x-f.x)*side,clearance,
        tick:0,applied:0,duration:clamp75(Math.ceil(clearance/10),3,10)} : null;
    } else {
      push=null;
    }
    // These actions author the target's path and re-test each impact.
    const coupled=cast && (cast.huiHold || cast.bind || cast.cart || cast.drain ||
      (f.idx===runnerIndex && cast.key==='ultimate'));
    if (!coupled) {
      if (cast && cast.serial===packet.serial && !packet.projectile)
        stopped.set(f,{axis:side,x:f.x,cast});
      const meleeCast=cast?.serial===packet.serial && !packet.projectile ? cast : null;
      stopped.set(b,{axis:-side,x:b.x,opponent:f,meleeCast});
    }
    if (b.vx*side<0) b.vx=0;
    return result;
  };

  Fighter.prototype.update=function(dt,other,player) {
    impactPoses.delete(this);
    this.beforeBodyX=this.x;
    const result=update.call(this,dt,other,player);
    const lock=stopped.get(this);
    if (lock) {
      const active=lock.cast ? entry58(this)===lock.cast :
        this.hitstun>0 || this.stun>0 || (lock.meleeCast && entry58(lock.opponent)===lock.meleeCast);
      if (!active) stopped.delete(this);
      else {
        if ((this.x-lock.x)*lock.axis>0) this.x=lock.x;
        if (this.vx*lock.axis>0) this.vx=0;
        lock.x=this.x; // retreat may increase separation; never chase it back.
      }
    }
    return result;
  };

  resolveSpacing=function(a,b) {
    advancePush(a,b);
    if (staged(a)||staged(b)) return spacing(a,b);
    // The low part of a jump still occupies the other body. At its apex
    // the jumper can cross sides, then regains a full pushbox on landing.
    const vertical=Math.abs(a.y-b.y), width=(a.c.bulk+b.c.bulk)*39;
    const required=width*clamp75((100-vertical)/65,0,1);
    if (!required) return spacing(a,b);
    const ax=a.beforeBodyX??a.x, bx=b.beforeBodyX??b.x;
    const side=Math.sign(bx-ax)||Math.sign(b.x-a.x)||a.face;
    const overlap=required-(b.x-a.x)*side;
    if (overlap>0) {
      const da=Math.max(0,(a.x-ax)*side), db=Math.max(0,(bx-b.x)*side);
      let share=da+db?da/(da+db):.5;
      if (a.hitstun>0 && !b.hitstun) share=0;
      if (b.hitstun>0 && !a.hitstun) share=1;
      const roomA=side>0?a.x-55:905-a.x, roomB=side>0?905-b.x:b.x-55;
      const pushA=clamp75(overlap*share,Math.max(0,overlap-roomB),Math.min(overlap,roomA));
      a.x-=side*pushA; b.x+=side*(overlap-pushA);
    }
    return spacing(a,b);
  };
})();
