// Terry's four arcade silhouettes use Fighter 1's own photographic frames.
// The cart, its collision surface and wheel all follow the same stage coordinates.
const terryBody=new Image(), terryEnergy=new Image(), terryCart=new Image(), terryWheel=new Image();
for(const [image,file] of [[terryBody,'stances'],[terryEnergy,'energy'],[terryCart,'cart'],[terryWheel,'wheel']]){
  image.src='./assets/terry/'+file+'.webp';
}
const terryBase=ROSTER63[0], terryFirst=terryBase.frames.length;
const [groundFist,dashFist,flipBoot,upBoot,hopPose,grasp,pushA,pushB,flipUp,flipMid,flipDown,flipEnd,
       risingStart,risingMid,risingTurn,toHop,toLand,toPush,toGround,toDash]=terryTips.map((tip,i)=>{
  const index=terryFirst+i;
  terryBase.frames[index]={tip,source_pose:index,key:[2,3,8,9,10,11,12,13,14].includes(i)?'kick':'punch'};
  return index;
});
function terryMove(key,label,kind,poses,options={}){
  const move=makeMove66(label,kind,poses,{...options,terry:true});
  MOVE66[0][key]=terryBase.actions[key]=move;
  if(KEYS69.includes(key))N69[0][key]=move;
  return move;
}
terryMove('special-punch','能量波','power-wave',[
  [0,2],[38,4],[13,3],[44,2],[toGround,1],[groundFist,9,hit66(1,{launchY:-3.6})],[toGround,2],[44,2],[13,3],[38,3],[0,3]
],{projectile:true,shot:{speed:9,radius:24,life:62,ground:true}});
terryMove('special-back-punch','火焰冲拳','burn-knuckle',[
  [0,2],[38,5],[39,2],[40,1],[toDash,2],[dashFist,11,hit66()],[toDash,3],[41,2],[42,3],[38,3],[0,3]
],{new69:true,damage69:115,travel69:[[0,0],[8,0],[13,51],[20,140],[26,145]],
   height:[[0,0],[8,0],[15,-16],[24,0]],arc70:[8,15,24,16]});
terryMove('special-front-kick','倒跃踢','crack-shoot',[
  [38,2],[8,3],[flipMid,2],[flipBoot,3],[flipDown,3],[33,2],
  [34,7,hit66(1,{kick:true})],[33,2],[32,2],[11,3],[12,3],[0,3]
],{new69:true,damage69:119,travel69:[[0,0],[4,0],[10,58],[17,132],[22,156],[28,160]],
   height:[[0,0],[4,0],[12,-32],[26,0]],arc70:[4,12,26,32]});
terryMove('special-kick','升蹴击','rising-tackle',[
  [13,3],[14,3],[risingStart,4,hit66(.30,{kick:true})],[risingMid,3],
  [upBoot,5,hit66(.38,{kick:true})],[risingTurn,4,hit66(.32,{kick:true,launchY:-4})],
  [risingMid,3],[risingStart,2],[hopPose,3],[13,4],[0,4]
],{motion:[[0,0],[5,0],[13,27],[20,38],[30,39]],
   height:[[0,0],[6,0],[20,-113],[31,0]],arc70:[6,20,31,113]});
const cartStart=32, cartEnd=64;
const shoveCount=10, shovePeriod=12, cartRecovery=cartEnd+shoveCount*shovePeriod;
const pushFrames=[[0,3],[13,3],[toHop,3],[hopPose,8],[toLand,5],[grasp,5],[toPush,3],[pushA,2]];
for(let i=0;i<8;i++)pushFrames.push([i%2?pushB:pushA,4,i===0?hit66(.15,{stop71:5}):null]);
for(let i=0;i<shoveCount;i++){
  const drive=i%2?pushB:pushA,final=i===shoveCount-1;
  pushFrames.push([i%2?pushA:pushB,4],[drive,3],[drive,5,hit66(final?.22:.07,{stop71:final?9:2,launchY:final?-4:0})]);
}
pushFrames.push([pushB,4],[grasp,5],[13,3],[38,3],[0,3]);
const cartMove=terryMove('ultimate','老汉推车','cart-rush',pushFrames,{
  height:[[0,0],[5,0],[12,-48],[22,0]],arc70:[5,12,22,48]
});
// Keep the approach collision open until the first contact or the end of travel.
cartMove.events[0].end=cartEnd;
chars[0].move='能量波 · 火焰冲拳 · 倒跃踢 · 升蹴击 ｜ 终极：老汉推车';
chars[0].special='老汉推车';
Object.assign(superMoves.wrap.punch,{name:'能量波'});
Object.assign(superMoves.wrap.kick,{name:'升蹴击'});
Object.assign(superMoves.wrap.both,{name:'老汉推车'});

const visualBeforeTerry=getFighterVisualFrame;
getFighterVisualFrame=function(f){
  const v=f.idx===0&&move66(f)?.terry&&f.hitstun<=0?visual58(f):null;
  if(v&&v.pose>=terryFirst&&terryBody.naturalWidth)return {...v,sprite:terryBody,cols:4,rows:5,
    pose:v.pose-terryFirst,baseline:372,scale:.75*f.c.height*BODY_NORMAL66[0]};
  return visualBeforeTerry(f);
};
const startBeforeTerry=Fighter.prototype.startAttack;
Fighter.prototype.startAttack=function(type,force=false){
  const previous=entry58(this);
  const result=startBeforeTerry.call(this,type,force);
  const s=entry58(this);
  if(s!==previous&&move66(this)===cartMove){
    const room=this.face===1?this.x-55:905-this.x;
    const gap=Math.abs(this.x-fighters[1-this.player].x);
    s.cart={face:this.face,retreat:Math.min(room,Math.max(65,Math.min(206,433-gap))),last:0,travel:0};
  }
  return result;
};
const stepBeforeTerry=Fighter.prototype.update;
Fighter.prototype.update=function(dt,other,player){
  const result=stepBeforeTerry.call(this,dt,other,player);
  const cart=entry58(this)?.cart;
  if(!cart||this.hitstun>0||this.stun>0)return result;
  const t=this.total-this.at;
  const cast=entry58(this);
  const follow=t>=cartEnd&&t<cartRecovery;
  const release=cart.blocked||(follow&&(!cart.target||cart.target!==other||other.hp<=0||other.hitstun<=0));
  if(release&&t<cartRecovery){
    if(!cart.blocked&&!cart.target)cast.outcome='whiff';
    advanceCartTo(this,cartRecovery,t);
    return result;
  }
  if(cart.target&&t<cartEnd){
    advanceCartTo(this,cartEnd,t);
    return result;
  }
  if(follow&&cart.target){
    const c=terryCartGeometry(this,t);
    const box=core58.hurtBox(other),near=cart.face>0?box.left:box.right;
    const distanceToRail=(near-c.nose)*cart.face+cart.depth;
    if(distanceToRail>34||box.bottom<c.top+12*c.unit||box.top>c.top+214*c.unit){
      advanceCartTo(this,cartRecovery,t);
      return result;
    }
    const u=(t-cartEnd)/(cartRecovery-cartEnd-1);
    const wanted=cart.carryDistance*(u*u*(3-2*u)),dx=wanted-cart.carryApplied;
    cart.carryApplied=wanted;
    const x=this.x;
    this.x=clamp75(x+cart.face*dx,55,905);
    cart.travel+=(this.x-x)*cart.face;
    const pressure=Math.max(0,(this.x-x)*cart.face-distanceToRail);
    other.x=clamp75(other.x+cart.face*pressure,55,905);
    return result;
  }
  if(t>=cartRecovery)return result;
  const retreat=sample70([[5,0],[22,cart.retreat]],t);
  const travel=sample70([[cartStart,0],[42,47],[58,207],[cartEnd,224]],t);
  const desired=-retreat+travel;
  let delta=desired-cart.last;
  if(delta>0){
    const room=Math.max(0,(other.x-this.x)*cart.face-64);
    delta=Math.min(delta,room);
  }
  const before=this.x;
  this.x=clamp75(this.x+delta*cart.face,55,905);
  if(t>=cartStart)cart.travel+=(this.x-before)*cart.face;
  cart.last=desired;
  return result;
};
function advanceCartTo(f,destination,t){
  f.at-=destination-t;
  f.cool=Math.max(0,f.cool-(destination-t));
}
function cartLean(t){
  if(t>=cartEnd&&t<cartRecovery){
    return sample70([[0,9],[4,-3],[7,12],[10,14],[12,9]],(t-cartEnd)%shovePeriod);
  }
  return sample70([[cartStart,0],[cartStart+6,9],[cartRecovery,9],[cartRecovery+8,0]],t);
}
const offsetBeforeTerry=fighterVisualOffset;
fighterVisualOffset=function(f){
  const offset=offsetBeforeTerry(f);
  return entry58(f)?.cart?offset+cartLean(f.total-f.at):offset;
};
function terryCartGeometry(f,t){
  const cart=entry58(f).cart,scale=.75*f.c.height*BODY_NORMAL66[0];
  // Both push poses were registered at the same near/far grip. Keep the axle level.
  const grip=f.x+cart.face*(74*scale+cartLean(t)),unit=146*scale/248;
  const x=grip-cart.face*17*unit,top=f.floor-374*unit;
  return {cart,unit,x,top,nose:x+cart.face*675*unit,bed:x+cart.face*227*unit,
    y:top+102*unit,alpha:clamp75((t-19)/8,0,1)*clamp75((cartRecovery+8-t)/7,0,1)};
}
const hitBeforeTerry=Fighter.prototype.hitCheck;
Fighter.prototype.hitCheck=function(target){
  const g=move66(this);
  if(!g?.terry)return hitBeforeTerry.call(this,target);
  const s=entry58(this),t=this.total-this.at;
  if(!s||s.aborted||this.stun>0||this.hitstun>0||target.hp<=0)return;
  const event=this.hitTimeline.find(e=>!e.connected&&!e.spawned&&t>=e.start&&t<e.end);
  if(!event)return;
  const tip=limb58(this),face=this.face,box=core58.hurtBox(target);
  if(g.projectile){
    event.spawned=true;
    const packet=attackPacket58(this,event),q=g.shot;
    packet.projectile=true;packet.releaseFace=face;
    shots58.push({owner:this,target,packet,x:tip.x,previousX:tip.x,y:this.floor-29,face,
      vx:face*q.speed,radius:q.radius,age:0,max:q.life,born:sim58,motion66:true,ground:true,kind:g.kind});
    return;
  }
  let point;
  if(g===cartMove){
    if(s.cart.travel+cartLean(t)<3)return;
    if(event.start>=cartEnd&&s.cart.target!==target)return;
    const c=terryCartGeometry(this,t),near=face>0?box.left:box.right;
    const far=face>0?box.right:box.left;
    const inside=(c.nose-near)*face>=-3 && (far-c.x)*face>=0;
    const railOnly=(far-c.bed)*face<0;
    // In a corner an opponent can already stand alongside the wooden rail.
    const y1=c.top+(railOnly?90:12)*c.unit,y2=c.top+(railOnly?144:214)*c.unit;
    if(inside&&box.bottom>=y1&&box.top<=y2){
      point={x:clamp75(c.nose,box.left,box.right),y:clamp75(c.y,Math.max(y1,box.top),Math.min(y2,box.bottom))};
      const blocked=GuardCore59.canBlock(this,target,{});
      const packet=attackPacket58(this,event);
      if(blocked){
        // A guard ends this cast on the first contact; charge its original one-hit chip.
        packet.base90/=event.weight;packet.damage/=event.weight;
      }
      return battle173.offer(this,target,'strike',()=>{
connect58(this,target,packet,point);
      if(!event.connected)return;
      if(blocked){s.cart.blocked=true;s.outcome='blocked';target.stun=Math.min(target.stun,8);}
      else if(!s.cart.target){
        s.cart.target=target;s.cart.depth=(c.nose-near)*face;
        s.cart.carryDistance=face>0?905-target.x:target.x-55;s.cart.carryApplied=0;
      }
});
      return;
    }
  }else{
    const sc=.75*this.c.height*BODY_NORMAL66[0];
    let origin={x:tip.x-face*59*sc,y:tip.y+8*sc};
    if(g.kind==='rising-tackle'){
      origin=core58.worldTip({tip:[312,267]},this,sc);
    }else if(g.kind==='crack-shoot'){
      origin=core58.worldTip({tip:[277,218]},this,sc);
    }
    point=segmentBox73(origin,tip,box)||kyoOverlap(target,tip.x,tip.y,19,18);
    if(!point&&s.lastTerryTip?.event===event.start){
      point=segmentBox73(s.lastTerryTip,tip,box);
    }
    s.lastTerryTip={...tip,event:event.start};
  }
  if(point)connect58(this,target,attackPacket58(this,event),point);
};

const connectBeforeTerry=connect58;
connect58=function(f,target,packet,point){
  const wasConnected=packet.event.connected;
  const result=connectBeforeTerry(f,target,packet,point);
  if(wasConnected||!packet.event.connected||f.idx!==0)return result;
  const wave=packet.moveKind==='power-wave',punch=packet.moveKind==='burn-knuckle';
  if(!wave&&!punch)return result;
  const record=impacts75.at(-1);
  if(!record||record.serial!==packet.serial||record.effect.blocked)return result;
  record.face=packet.releaseFace??record.face;
  record.life=wave?17:13;
  hitStop=Math.max(hitStop,wave?7:9);
  shake=Math.max(shake,wave?4:5);
  target.hitReaction=wave?2:0;
  return result;
};
const chargeBeforeTerry=charge67,trailBeforeTerry=trail67,shotBeforeTerry=shot67;
const impactBeforeTerry=impact75;
function terryImpact(record){
  const e=record.effect;
  return record.actor===0&&!e.blocked&&(e.action==='ultimate'||e.action?.startsWith('special-'));
}
impact75=(record,layer)=>terryImpact(record)?null:impactBeforeTerry(record,layer);
charge67=f=>move66(f)?.terry?null:chargeBeforeTerry(f);
trail67=f=>move66(f)?.terry?null:trailBeforeTerry(f);
shot67=p=>p.kind==='power-wave'?null:shotBeforeTerry(p);
function terryTile(id,x,y,w,h,face,alpha=1){
  if(!terryEnergy.naturalWidth)return;
  ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.globalAlpha*=alpha;
  ctx.drawImage(terryEnergy,id%6*128,Math.floor(id/6)*152,128,152,-w/2,-h,w,h);
  ctx.restore();
}
// Trim the transparent packing margin when specifying a visible extent.
const terryInkRects=[[42,99,44,51],[28,99,71,51],[35,92,58,58],[37,100,54,50],
  [37,111,53,39],[11,60,105,90],[9,54,109,96],[9,52,110,98],[8,49,112,101],
  [13,49,102,101],[12,48,104,102],[32,129,63,21],[44,98,39,52],[42,116,44,34],
  [45,118,37,32],[40,113,47,37],[44,105,40,45],[41,86,45,64],[21,13,84,137]];
function terryInk(tile,x,y,w,h,face,ax,ay,angle=0,alpha=1){
  if(!terryEnergy.naturalWidth||alpha<=0)return;
  const [l,top,sw,sh]=terryInkRects[tile];
  ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.rotate(angle);ctx.globalAlpha*=alpha;
  ctx.drawImage(terryEnergy,tile%6*128+l,Math.floor(tile/6)*152+top,sw,sh,-ax*w,-ay*h,w,h);
  ctx.restore();
}
// Near and far palm centres in complete 512×448 body exposures.
const cartHands=new Map([[grasp,[329,239,353,228]],[toPush,[326,234,351,225]],
  [pushA,[325,230,350,225]],[pushB,[333,228,352,224]]]);
function cartHandle(f,t,c,far){
  const phase=visual58(f).part.frame,points=cartHands.get(phase)??cartHands.get(grasp);
  const i=far?2:0,sc=.75*f.c.height*BODY_NORMAL66[0],face=c.cart.face;
  const hx=f.x+face*(cartLean(t)+(points[i]-256)*sc),hy=f.floor+(points[i+1]-372)*sc;
  const sx=c.x+face*(far?253:236)*c.unit,sy=c.top+(far?112:124)*c.unit;
  const angle=Math.atan2(sy-hy,(sx-hx)*face),reach=Math.hypot(sx-hx,sy-hy);
  const tail=far?5:7,thickness=far?5.2:6.3;
  ctx.save();ctx.translate(hx,hy);ctx.scale(face,1);ctx.rotate(angle);
  ctx.globalAlpha*=c.alpha*(far?.89:1);
  ctx.drawImage(terryCart,0,0,216,32,-tail,-thickness/2,reach+tail,thickness);
  ctx.restore();
  return {hx,hy,angle,thickness,tail};
}
function drawTerryCart(f,t){
  if(t<20||t>=cartRecovery+8||!terryCart.naturalWidth)return;
  const c=terryCartGeometry(f,t),{cart,unit,x,top,alpha}=c;
  cartHandle(f,t,c,true);const near=cartHandle(f,t,c,false);
  ctx.save();ctx.translate(x,top);ctx.scale(cart.face*unit,unit);ctx.globalAlpha*=alpha;
  ctx.drawImage(terryCart,225,36,459,342,225,36,459,342);
  if(terryWheel.naturalWidth){
    ctx.translate(446,256);ctx.rotate(cart.travel/(117*unit));
    ctx.drawImage(terryWheel,-116.5,-118,233,236);
  }
  ctx.restore();
  return {near,alpha,face:cart.face,closed:t>=30&&t<cartRecovery+4};
}
// Props sit behind the hands. Release and hit art are composited above both actors.
const drawBeforeTerry=drawFighter;
drawFighter=function(f){
  const held=move66(f)===cartMove&&entry58(f)?.cart&&f.stun<=0&&f.hitstun<=0&&drawTerryCart(f,f.total-f.at);
  drawBeforeTerry(f);
  if(held?.closed){
    // The near palm occludes the rail. A small end-grain rim remains in front
    // of the wrist, so the hand visibly wraps around the handle on either side.
    const h=held.near;
    ctx.save();ctx.translate(h.hx,h.hy);ctx.scale(held.face,1);ctx.rotate(h.angle);
    ctx.globalAlpha*=held.alpha;ctx.drawImage(terryCart,0,1,16,28,-h.tail,-h.thickness/2,3.4,h.thickness);
    ctx.restore();
  }
};
const effectsBeforeTerry=drawHitEffects;
drawHitEffects=function(){
  effectsBeforeTerry();
  for(const p of shots58){
    if(p.kind!=='power-wave')continue;
    const track=terryTracks.wave,phase=p.age<6?Math.floor(p.age/2):5+Math.floor(p.age/3)%3;
    const build=Math.min(1,(p.age+2)/7);
    terryInk(track[phase],p.x+p.face*p.radius,p.owner.floor,81+39*build,44+29*build,p.face,.98,1);
  }
  for(const f of fighters){
    const g=move66(f),s=entry58(f);
    if(!g?.terry||s.aborted||f.stun>0||f.hitstun>0)continue;
    const t=f.total-f.at,tip=limb58(f),age=t-g.events[0].start;
    if(g.kind==='power-wave'&&age>=0&&age<9){
      terryInk(terryTracks.wave[Math.min(8,age)],f.x+f.face*97,f.floor,84,52,f.face,.68,1,0,Math.min(1,(9-age)/3));
    }else if(g.kind==='burn-knuckle'&&age>=0&&age<11){
      const tile=terryTracks.knuckle[Math.floor(age/2)%6];
      terryInk(tile,tip.x+f.face*6,tip.y,81,55,f.face,.85,.50);
    }else if(g.kind==='crack-shoot'&&t>=7&&t<22){
      const u=clamp75((t-7)/8,0,1);
      terryInk(terryTracks.arc[0],tip.x,tip.y,64+34*u,83+30*u,f.face,.93,.90,
        -.38+.45*u,Math.min(1,(22-t)/3));
    }else if(g.kind==='rising-tackle'&&t>=6&&t<24){
      const u=clamp75((t-6)/7,0,1),fade=Math.min(1,(24-t)/4);
      // Short vertical air cuts stay below the ascending shoe, open in the middle.
      terryInk(terryTracks.arc[0],tip.x+f.face*4,tip.y,28+6*u,50+52*u,f.face,.84,.04,.13,fade);
      terryInk(terryTracks.arc[0],tip.x-f.face*8,tip.y+12,19,38+38*u,-f.face,.85,.03,.2,.72*fade);
      terryInk(terryTracks.knuckle[Math.floor((t-6)/3)%6],tip.x,tip.y+7,53+25*u,30,f.face,.88,.5,-Math.PI/2,.87*fade);
      if(t<14)terryInk(terryTracks.wave[Math.min(7,t-6)],f.x,f.floor,65,26,f.face,.58,1,0,(14-t)/8);
    }else if(g===cartMove&&t>=cartStart&&t<cartRecovery){
      const c=terryCartGeometry(f,t);
      terryTile(terryTracks.wave[2+Math.floor(t/3)%3],c.x+f.face*431*c.unit,f.floor,50,54,f.face,.83);
    }
  }
  for(const record of impacts75){
    if(!terryImpact(record))continue;
    const age=Math.max(0,clock75-record.born),e=record.effect;
    if(e.moveKind==='power-wave'){
      if(age>=record.life)continue;
      const tile=terryTracks.wave[age<2?4:age<5?6:age<8?7:age<11?8:9];
      terryInk(tile,e.x,record.floor,90+Math.min(age,6)*5,80+Math.min(age,6)*6,record.face,.56,1,0,Math.min(1,(record.life-age)/5));
      continue;
    }
    if(e.moveKind==='burn-knuckle'){
      if(age>=record.life)continue;
      const fade=Math.min(1,(record.life-age)/4),tile=terryTracks.knuckle[age<2?5:age<5?0:age<8?3:1];
      terryInk(tile,e.x,e.y,age<3?90:112,age<3?86:65,record.face,.67,.49,-.09,fade);
      terryInk(terryTracks.wave[age<3?2:8],e.x,e.y,40,59,record.face,.48,.96,1.05,fade*.92);
      continue;
    }
    const life=e.final?17:8;
    if(age>=life)continue;
    const size=(e.final?108:53)*(1+.28*age/life);
    const fade=Math.min(1,(life-age)/4);
    ctx.save();ctx.translate(e.x,e.y);ctx.scale(record.face,1);
    // Opposing tips of the same arcade wave make the contact radiate from one point.
    for(const angle of [-1.28,.9,2.95]){
      ctx.save();ctx.rotate(angle);
      const tile=terryTracks.wave[age<2?2:age<5?6:age<9?8:9];
      terryTile(tile,0,3,size,size,1,fade);ctx.restore();
    }
    ctx.restore();
  }
};
