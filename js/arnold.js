// The boss is registered in the combat roster only while his encounter loads or runs.
const arnoldID=7;
const arnoldHeight=230*.95, arnoldScale=arnoldHeight/290;
const arnoldArt=Object.fromEntries(['motion','special','drive','ink','card'].map(name=>{
  const im=new Image(); im.src='./assets/arnold/'+name+'.webp';return [name,im];
}));
const arnold={name:'无敌阿诺',boss:true,style:'arnold',build:'最终挑战',move:'烈风拳 · 巨人压杀 · 黑暗屏障 · 灭族切割 ｜ 终极：头顶尖尖的',
  special:'头顶尖尖的',specialColor:'#d36570',shirt:'#201f25',short:'#25242a',hair:'#252022',skin:'#c48d77',
  height:1,bulk:1.08,speed:3.5,power:1,portraitHeight:1,cardSrc:arnoldArt.card.src,
  hurtHeights58:{stand:arnoldHeight,crouch:arnoldHeight*.65},maxHP:2240};
rosterHeight[arnoldID]=.95;
faceImages[arnoldID]=arnoldArt.card;
BODY_NORMAL66[arnoldID]=arnoldScale/.75;
ORIGINS76[arnoldID]={kick:[0,0,0,0],air:[0,0]};
COLORS66[arnoldID]='#d75c64';
balance90.light[arnoldID]=47;balance90.heavy[arnoldID]=70;
balance90.special[arnoldID]={p:134,b:143,f:130,k:140};
balance90.ultimate[arnoldID]=322;follow91[arnoldID]='superPunch';kickRules96.follow[arnoldID]='superKick';
const arnoldMove=(name,damage,reach,kick=false)=>({name,damage,reach,effect:'dash',vertical:155,hits:1,launch:4,
  timing:[8,6,12],color:'#ce5866',accent:'#ffe3a5',pose:kick?7:6});
superMoves.arnold={punch:arnoldMove('烈风拳',134,280),kick:arnoldMove('灭族切割',140,108,true),both:arnoldMove('头顶尖尖的',322,110)};
const arnoldActions={};
MOVE66[arnoldID]={};N69[arnoldID]={};
function registerArnoldMove(key,label,kind,frames,options={}){
  const m=makeMove66(label,kind,frames,options);
  arnoldActions[key]=m;
  if(kind)MOVE66[arnoldID][key]=m;
  if(KEYS69.includes(key))N69[arnoldID][key]=m;
}
for(const [key,base,wind,pose,tag] of [
  ['stand-punch',32,5,8,{}],['stand-kick',32,20,9,{kick:true}],
  ['crouch-punch',7,6,10,{low:true}],['crouch-kick',7,6,11,{low:true,kick:true}],
  ['air-punch',12,5,12,{overhead:true}],['air-kick',12,20,13,{overhead:true,kick:true}]]){
  const recovery=key==='stand-kick'?23:key==='stand-punch'?36:wind;
  registerArnoldMove(key,key,null,[[base,2],[wind,3],[pose,5,{weight:1,...tag}],[recovery,3],[base,4]]);
}
registerArnoldMove('special-punch','烈风拳','arnold-wave',
  [[0,3],[16,7],[17,7,{weight:1,low:true}],[16,5],[0,6]],{projectile:true,shot:{speed:8,radius:18,life:66,ground:true}});
registerArnoldMove('special-back-punch','巨人压杀','arnold-press',
  [[0,4],[18,13,{weight:.22}],[19,22],[19,5,{weight:.78}],[18,5],[0,7]],
  {new69:true,damage69:143,travel69:[[0,0],[4,0],[15,73],[18,75]]});
registerArnoldMove('special-front-kick','黑暗屏障','arnold-barrier',
  [[0,3],[20,5],[22,11,{weight:1,kick:true}],[23,5],[0,6]],
  {new69:true,damage69:130,travel69:[[0,0],[8,12],[20,12]]});
registerArnoldMove('special-kick','灭族切割','arnold-cutter',
  [[0,3],[20,5],[22,5,{weight:.36,kick:true,launchY:-9}],[21,9,{weight:.64,kick:true}],[23,6],[7,5],[0,4]],
  {motion:[[0,0],[7,4],[17,40],[26,42]],height:[[0,0],[8,0],[18,-51],[31,0]],arc70:[8,18,31,51]});
const arnoldRush=[[32,5],[25,7],[40,6,{weight:.10,head:true,stop71:3}]];
for(let n=0;n<10;n++){
  const stride=n%2===0?41:43,plant=n%2===0?42:40;
  arnoldRush.push([stride,5],[plant,6,{weight:n===9?.18:.08,head:true,stop71:n===9?8:1}]);
}
arnoldRush.push([40,4],[25,5],[32,6]);
registerArnoldMove('ultimate','头顶尖尖的','arnold-head',arnoldRush,{confirm:true,motion:[[0,0],[4,0],[14,76],[18,94]]});
ultimateHitOffsets.arnold=arnoldActions.ultimate.events.map(e=>e.start-arnoldActions.ultimate.events[0].start);
ROSTER63[arnoldID]={actions:arnoldActions,frames:arnoldFrames};
function arnoldPicture(id,kind='base'){
  const meta=arnoldFrames[id];
  return {kind,sprite:arnoldArt[meta.sheet],cols:4,rows:meta.sheet==='drive'?3:4,pose:meta.pose,baseline:372,scale:arnoldScale,meta};
}
const originalArnoldVisual=visual58,originalArnoldFrame=getFighterVisualFrame,originalArnoldOffset=fighterVisualOffset;
visual58=function(f){
  if(f.idx!==arnoldID)return originalArnoldVisual(f);
  const s=entry58(f);if(!s)return null;
  const m=arnoldActions[s.key],group=s.aborted?{...m,frames:m.abort_frames,duration:m.abort_duration}:m;
  const slot=core58.frameAt(group,f.total-f.at),part=group.frames[slot];
  return {...arnoldPicture(part.frame,s.key),group,slot,part};
};
getFighterVisualFrame=function(f){
  if(f.idx!==arnoldID)return originalArnoldFrame(f);
  if(f.arnoldEntry!=null)return arnoldPicture(f.arnoldEntry);
  if(f.hitstun>0)return arnoldPicture(14,'hurt');
  if(entry58(f))return visual58(f);
  if(f.guard)return arnoldPicture(f.crouch?6:5,'guard');
  if(f.y<0)return arnoldPicture(12);
  if(f.crouch||f.jumpWindup)return arnoldPicture(7);
  const phase=motion57.wrap(f.photoWalk57?.phase??0);
  return arnoldPicture(32+Math.floor(phase*8/12),f.walkActive?'walk':'base');
};
function arnoldCpuThink(dt,opponent,boss){
  const ai=boss.arnoldBrain??={wait:0,guard:0,low:false,advance:false,longShot:false};
  const gap=Math.abs(opponent.x-boss.x),left=opponent.x<boss.x;
  keys.ArrowLeft=keys.ArrowRight=keys.KeyI=keys.ArrowDown=jumpTap.ArrowUp=false;
  if(ended||boss.hp<=0||boss.stun>0||boss.hitstun>0)return;
  ai.wait-=dt;ai.guard=Math.max(0,ai.guard-dt);
  const confirmed=boss.contact173;
  if(confirmed&&!confirmed.blocked&&confirmed.target===opponent&&boss.energy>=MAX_ENERGY&&
      gap<123&&cancel90(boss,'superBoth')){
    boss.startAttack('superBoth');return;
  }
  if(boss.attack)return;
  if(ai.wait<=0){
    const delay=({easy:235,normal:145,hard:95})[aiDifficulty]??145;
    ai.wait=delay*(.86+Math.random()*.30);ai.advance=gap>92;ai.low=false;
    const incoming=shots58.some(s=>s.target===boss&&!s.packet.event.connected&&(s.x-boss.x)*s.face<0&&Math.abs(s.x-boss.x)<155);
    const elapsed=opponent.total-opponent.at;
    const recovery=opponent.attack&&opponent.hitTimeline?.length&&elapsed>=opponent.hitTimeline.at(-1).end;
    const threat=opponent.attack&&!recovery&&gap<168;
    if(!boss.cool){
      if(incoming){ai.advance=false;boss.startAttack('superFrontKick');}
      else if(opponent.y < -15 && gap<145){ai.advance=false;boss.startAttack('superKick');}
      else if(threat){ai.advance=false;ai.low=!!opponent.crouchAttack;ai.guard=delay+75;}
      else if(gap<126&&boss.energy>=MAX_ENERGY&&(recovery||opponent.hitstun||Math.random()<.65)){boss.startAttack('superBoth');}
      else if(recovery&&gap<132){boss.startAttack('superBackPunch');}
      else if(gap<98){boss.startAttack(Math.random()<.52?'punch':Math.random()<.60?'superBackPunch':'kick');}
      else if(gap>180 && !ai.longShot){boss.startAttack('superPunch');ai.longShot=true;}
      else ai.longShot=false;
    }
  }
  if(ai.guard>0){keys.KeyI=true;keys.ArrowDown=ai.low;}
  else if(ai.advance&&!boss.attack&&gap>81)keys[left?'ArrowLeft':'ArrowRight']=true;
}
fighterVisualOffset=f=>f.idx===arnoldID?0:originalArnoldOffset(f);
function drawArnoldCell(id,x,y,face){
  const v=arnoldPicture(id);
  ctx.save();ctx.translate(x,y);ctx.scale(face*arnoldScale,arnoldScale);
  ctx.drawImage(v.sprite,v.pose%4*512,Math.floor(v.pose/4)*448,512,448,-256,-372,512,448);ctx.restore();
}
function drawArnoldEntry(actor,t){
  const f=actor.f,from=f.face===1?-72:1032;
  const u=Math.min(1,t/1900),x=from+(actor.target-from)*(u<.8?u/.9:1-(1-u)**2/.36);
  const step=Math.floor(Math.abs(x-from)/motion57.stride*8)%8;
  const pose=t<1900?32+step:t<2140?30:t<2500?31:32;
  ctx.save();ctx.fillStyle='#18151645';ctx.beginPath();ctx.ellipse(x,f.floor,31,3,0,0,Math.PI*2);ctx.fill();ctx.restore();
  drawArnoldCell(pose,x,f.floor,f.face);
  if(t<1900){
    const [,py]=arnoldFrames[pose].bounds;
    const eyeX=281,eyeY=py+25;
    ctx.save();ctx.translate(x+(eyeX-256)*arnoldScale*f.face,f.floor+(eyeY-372)*arnoldScale);
    ctx.scale(f.face,1);ctx.strokeStyle='#17171c';ctx.lineCap='round';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-8,-1);ctx.lineTo(5,0);ctx.stroke();
    ctx.fillStyle='#151820';ctx.beginPath();ctx.ellipse(3,1,4.8,2.5,.08,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  if(t>=2140&&t<2750){
    const a=(t-2140)/610,m=arnoldFrames[31],hand=core58.worldTip(m,{x,face:f.face,floor:f.floor,y:0},arnoldScale);
    ctx.save();ctx.translate(hand.x+f.face*110*a,hand.y-70*a+185*a*a);ctx.rotate(f.face*5*a);
    ctx.fillStyle='#161924';ctx.strokeStyle='#c9b5a4';ctx.lineWidth=1.3;
    for(const dx of [-6,6]){ctx.beginPath();ctx.ellipse(dx,0,5,3,.13,0,Math.PI*2);ctx.fill();ctx.stroke();}
    ctx.fillRect(-3,-1,6,1.4);ctx.restore();
  }
}

// Shared hit resolution keeps block, interruption, scaling and the combo counter
// in the same simulation step as the pose. During the carry both roots travel together.
(()=>{
  const hit=Fighter.prototype.hitCheck,space=resolveSpacing,paint=drawHitEffects;
  Fighter.prototype.hitCheck=function(target){
    const cast=entry58(this),m=move66(this);
    if(this.idx!==arnoldID || !m || m.projectile)return hit.call(this,target);
    if(cast.aborted||this.stun||this.hitstun||this.hp<=0||target.hp<=0)return;
    const t=this.total-this.at,e=this.hitTimeline.find(h=>!h.connected&&h.start<=t&&t<h.end);
    if(m.kind==='arnold-barrier'&&t>=8&&t<19){
      for(const shot of shots58){
        if(shot.target!==this||shot.packet.event.connected||Math.abs(shot.x-this.x)>92||Math.abs(shot.y-(this.floor-108))>115)continue;
        shot.owner=this;shot.target=target;shot.face=this.face;shot.vx=Math.abs(shot.vx)*this.face;
        shot.previousX=shot.x;
        const reflected={...this.hitTimeline[0],connected:false,finisher:true};
        shot.packet={...attackPacket58(this,reflected),projectile:true};
      }
    }
    if(!e)return;
    if(m.kind==='arnold-press' && e.finisher && cast.carried!==target)return;
    const tip=limb58(this),point=core58.meleeContact(this,target,tip);
    if(!point)return;
    const headDrive=m.kind==='arnold-head',first=e===this.hitTimeline[0];
    if(headDrive&&!first&&cast.headDrive?.target!==target)return;
    const packet=attackPacket58(this,e),initialHold=m.kind==='arnold-press'&&!e.finisher;
    battle173.offer(this,target,initialHold?'catch':'strike',()=>{
      const was=e.connected;
      connect58(this,target,packet,point);
      if(headDrive&&!was&&e.connected&&first&&target.hitstun>0&&!cast.aborted&&battle173.controlsAllowed(this)){
        cast.headDrive={target,side:this.face,from:target.x,start:t,gap:(target.x-this.x)*this.face};
      }
      if(headDrive&&e.connected&&cast.headDrive){
        target.knock=target.vx=0;
        if(e.finisher)cast.headDrive=null;
      }
      if(!was&&e.connected&&initialHold&&target.hitstun>0&&battle173.controlsAllowed(this)){
        cast.carried=target;cast.carryX=this.x;cast.carrySide=this.face;cast.gap=(target.x-this.x)*this.face;
      }
      if(e.connected&&e.finisher)cast.carried=null;
    });
  };
  resolveSpacing=function(a,b){
    const boss=a.idx===arnoldID?a:b.idx===arnoldID?b:null,cast=boss&&entry58(boss),victim=cast?.carried;
    const drive=cast?.headDrive;
    if(drive&&!cast.aborted&&!boss.stun&&!boss.hitstun&&drive.target.hp>0){
      const t=boss.total-boss.at,age=t-drive.start,side=drive.side,other=drive.target,wall=side===1?905:55;
      // Move from confirmed contact. Both roots share one path even when starting against the wall.
      const travelled=9*Math.max(0,age-2+2*Math.exp(-age/2));
      other.x=drive.from+side*Math.min(Math.abs(wall-drive.from),travelled);
      if(other.x===wall&&cast.wallAt==null){cast.wallAt=t;shake=Math.max(shake,3.4);}
      const gap=drive.gap+(50-drive.gap)*Math.min(1,age/8);
      boss.x=clamp75(other.x-side*gap,55,905);boss.face=side;other.face=-side;
      other.vx=other.knock=0;other.y=Math.min(0,other.y+4);other.vy=0;
      return;
    }
    if(!victim||cast.aborted||boss.stun||boss.hitstun||victim.hitstun<=0)return space(a,b);
    const t=boss.total-boss.at,side=cast.carrySide;
    const x=clamp75(cast.carryX+side*104*clamp75((t-17)/22,0,1),55+(side<0?cast.gap:0),905-(side>0?cast.gap:0));
    boss.x=x;victim.x=x+side*cast.gap;victim.vx=victim.knock=0;victim.face=-side;
  };
  const trail=trail67,charge=charge67,shotPlan=shot67;
  trail67=f=>f.idx===arnoldID?null:trail(f);
  charge67=f=>f.idx===arnoldID?null:charge(f);
  shot67=p=>p.kind==='arnold-wave'?null:shotPlan(p);
  drawHitEffects=function(){
    paint();
    for(const shot of shots58)if(shot.kind==='arnold-wave'){
      const cel=shot.age<8?Math.floor(shot.age/4):1+Math.floor(shot.age/5)%2;
      ink(0,cel,shot.x,shot.owner.floor-1,144,83,shot.face,.70,1);
    }
    for(const impact of fx58)if(impact.moveKind==='arnold-wave'&&impact.age<14){
      const cel=Math.min(3,Math.floor(impact.age/3.5));
      ink(0,cel,impact.x,impact.y+10,125,94,impact.face,.63,.91);
    }
    for(const f of fighters){
      if(f.idx!==arnoldID)continue;
      const s=entry58(f),m=move66(f);if(!m||s.aborted||f.hitstun)continue;
      const t=f.total-f.at,e=f.hitTimeline.find(h=>t>=h.start-1&&t<h.end+2);
      const p=limb58(f);
      if(!p)continue;
      if(m.kind==='arnold-head'&&s.headDrive){
        ink(3,1+Math.floor(t/5)%2,f.x-f.face*12,f.floor,72,23,-f.face,.58,1);
      }
      if(s.wallAt!=null&&t-s.wallAt<16){
        ink(4,Math.floor((t-s.wallAt)/4),f.face===1?949:11,p.y,167,115,f.face,.94,.49);
      }
      if(!e)continue;
      const cel=Math.min(3,Math.floor(Math.max(0,t-e.start)*4/(e.end-e.start+2)));
      if(m.kind==='arnold-cutter')ink(3,cel,p.x+f.face*5,p.y-6,132,127,f.face,.87,.10);
      if(m.kind==='arnold-press'){
        const anchor=e.connected&&f.lastContactPoint?f.lastContactPoint:p;
        ink(1,cel,anchor.x,anchor.y,e.finisher?141:86,e.finisher?91:65,f.face,.46,.5);
      }
      if(m.kind==='arnold-barrier'){
        ctx.save();ctx.filter='hue-rotate(-68deg)';
        ink(2,cel,p.x,p.y,73,136,f.face,.49,.50);
        ctx.globalAlpha=.65;
        ink(2,cel,p.x,p.y,52,114,-f.face,.48,.50);
        ctx.restore();
      }
      if(m.kind==='arnold-head'&&e.connected){
        const contact=f.lastContactPoint;
        const large=e.finisher;
        ink(4,cel,large?contact.x:p.x,large?contact.y:p.y,large?190:63,large?135:49,f.face,.92,.5);
      }
    }
  };
  function ink(row,cell,x,y,w,h,face,anchorX,anchorY){
    const art=arnoldArt.ink;if(!art.naturalWidth)return;
    const [left,top,width,height]=arnoldInkBounds[row*4+cell];
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);
    ctx.drawImage(art,cell*256,row*192,256,192,-w*(left+width*anchorX)/256,-h*(top+height*anchorY)/192,w,h);ctx.restore();
  }
})();
