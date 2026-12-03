// Fighter 2's KOF '97-inspired move set. Distances and timings are gym game tuning.
const kyoArt=new Image(),kyoBody=new Image();
kyoArt.src='./assets/kyo/flames.webp';kyoBody.src='./assets/kyo/stances.webp';
const kyoFire=new Image();
kyoFire.src='./assets/kyo/arcade-fire.webp';
const kyoActor=1, kyoBase=ROSTER63[kyoActor], firstKyoFrame=kyoBase.frames.length;
const [raise,sweep,rise,grip,toRaise,toSweep,toRise,toGrip]=kyoTips.map((tip,i)=>{
 const index=firstKyoFrame+i;
 kyoBase.frames[index]={tip,source_pose:index,key:'punch'};
 return index;
});
function kyoMove(key,label,kind,poses,options={}){
 const move=makeMove66(label,kind,poses,{...options,kyo:true});
 MOVE66[1][key]=kyoBase.actions[key]=move;
 if(KEYS69.includes(key))N69[1][key]=move;
 return move;
}
kyoMove('special-punch','百十四式·荒咬','aragami',[
 [0,2],[38,4],[39,4],[40,3],[41,7,hit66(1)],[42,4],[39,4],[38,4],[0,3]
],{motion:[[0,0],[5,0],[13,47],[20,51]]});
kyoMove('special-back-punch','百式·鬼烧','oniyaki',[
 [0,2],[14,3],[26,2],[toRise,4,hit66(.38)],[rise,8,hit66(.62)],[toRise,4],[30,4],[14,4],[0,4]
],{new69:true,damage69:114,travel69:[[0,0],[4,0],[13,29],[22,32]],
 height:[[0,0],[5,0],[16,-73],[27,0]],arc70:[5,16,27,73]});
kyoMove('special-front-kick','七十五式·改','double-kick',[
 [0,2],[14,3],[45,4],[46,5,hit66(.44,{kick:true})],[47,4],[32,3],[33,3],
 [34,6,hit66(.56,{kick:true})],[35,3],[36,3],[12,4],[0,4]
],{new69:true,damage69:119,travel69:[[0,0],[4,0],[18,41],[27,44]],
 height:[[0,0],[6,0],[19,-49],[35,0]],arc70:[6,19,35,49]});
kyoMove('special-kick','二百十二式·琴月阳','kototsuki',[
 [0,2],[38,2],[39,4],[40,3],[toGrip,2],[grip,4,hit66(.25,{hold:true})],
 [grip,6],[grip,6,hit66(.75,{ignite:true})],[toGrip,4],[38,6],[0,4]
],{motion:[[0,0],[3,0],[14,100],[22,104]]});
// Normal, unheld Orochinagi from the KOF '97 recording (92.59–94.04).
// One sweep carries the fighter, front of fire and shield into the same impact.
const waveStart=42;
const goldFinal=kyoMove('ultimate','大蛇金盾','orochi-shield',[
 [toRaise,4],[raise,24],[toRaise,5],[38,5],[39,2],[40,5],[toSweep,4],
 [sweep,12,hit66(1,{wave:true,stop71:7,launchY:-5.6})],[sweep,6],[toSweep,5],[38,5],[0,4]
],{motion:[[0,0],[38,0],[43,13],[49,48],[54,65],[64,66]]});
const updateBeforeKyo=Fighter.prototype.update;
Fighter.prototype.update=function(...args){
 const cast=entry58(this);
 const held=this.idx===kyoActor&&this.attack==='superBoth'&&this.total-this.at===27&&
  this.hitstun<=0&&this.stun<=0&&keys[this.player?'KeyL':'KeyH']&&(cast?.heldSteps||0)<96;
 const at=this.at,cool=this.cool;
 const result=updateBeforeKyo.apply(this,args);
 if(held&&cast&&entry58(this)===cast&&this.attack==='superBoth'&&this.at<at){
  this.at=at;this.cool=cool;cast.heldSteps=(cast.heldSteps||0)+1;
 }
 return result;
};
chars[1].move='荒咬 · 鬼烧 · 七十五式·改 · 琴月阳 ｜ 终极：大蛇金盾';
chars[1].special='大蛇金盾';chars[1].specialColor='#e9aa49';
Object.assign(superMoves.step.punch,{name:'百十四式·荒咬'});
Object.assign(superMoves.step.kick,{name:'二百十二式·琴月阳'});
Object.assign(superMoves.step.both,{name:'大蛇金盾'});

const visualBeforeKyo=getFighterVisualFrame;
getFighterVisualFrame=function(f){
 const pose=f.idx===kyoActor&&f.attack&&f.hitstun<=0?visual58(f):null;
 if(pose&&pose.pose>=firstKyoFrame&&pose.group.kyo){
  if(kyoBody.naturalWidth)return {...pose,sprite:kyoBody,cols:4,rows:2,pose:pose.pose-firstKyoFrame,
    baseline:372,scale:.75*f.c.height*BODY_NORMAL66[1]};
  return {...pose,sprite:corrected105[1].combat,cols:7,rows:7,pose:38,scale:.75*f.c.height*BODY_NORMAL66[1]};
 }
 return visualBeforeKyo(f);
};
function waveGeometry(f,t){
 const age=t-waveStart;
 const index=clamp75(Math.floor(age<=7?age*9/7:9+(age-7)*.85),0,kyoCrests.length-1);
 const [left,top,right,bottom,coreX,coreY]=kyoCrests[index];
 const scale=1.65*f.c.height, base=f.floor+f.y;
 return {index,scale,x:f.x+f.face*(left+right)*scale/2,y:base+(top+bottom)*scale/2,
  w:(right-left)*scale,h:(bottom-top)*scale,coreX:f.x+f.face*coreX*scale,coreY:base+coreY*scale};
}
function kyoOverlap(target,x,y,rx,ry){
 const b=core58.hurtBox(target),px=clamp75(x,b.left,b.right),py=clamp75(y,b.top,b.bottom);
 return ((px-x)/rx)**2+((py-y)/ry)**2<=1?{x:px,y:py}:null;
}
function kyoStrike(f,event,t){
 const tip=limb58(f),kind=move66(f).kind;
 if(event.wave)return waveGeometry(f,t);
 if(kind==='oniyaki')return {x:f.x+f.face*40,y:f.floor+f.y-122,w:110,h:135};
 if(kind==='kototsuki'&&event.ignite){
  const grabbed=entry58(f).gripped;
  if(!grabbed)return null;
  const box=core58.hurtBox(grabbed);
  return {x:grabbed.x,y:box.top+(box.bottom-box.top)*.34,w:92,h:95};
 }
 return {...tip,w:kind==='aragami'?86:46,h:kind==='aragami'?54:40};
}
const hitBeforeKyo=Fighter.prototype.hitCheck;
Fighter.prototype.hitCheck=function(target){
 const g=move66(this);
 if(!g?.kyo)return hitBeforeKyo.call(this,target);
 const s=entry58(this),t=this.total-this.at;
 if(!s||s.aborted||this.stun>0||this.hitstun>0||target.hp<=0)return;
 const event=this.hitTimeline.find(e=>!e.connected&&t>=e.start&&t<e.end);
 if(!event)return;
 const shape=kyoStrike(this,event,t);
 if(!shape)return;
 if(g.kind==='aragami'&&!s.fistTip)s.fistTip={x:shape.x,y:shape.y};
 let p=kyoOverlap(target,shape.x,shape.y,shape.w*.44,shape.h*.43);
 if(!p&&g.kind==='double-kick'){
  // At close range the boot passes the far edge of the torso while the
  // visible lower leg is still across it. Sweep from shin to boot.
  const length=Math.min(62,Math.max(0,(shape.x-this.x)*this.face*.57));
  const shin={x:shape.x-this.face*length,y:shape.y+8};
  p=segmentBox73(shin,shape,core58.hurtBox(target));
 }
 if(!p)return;
 const blocked=GuardCore59.canBlock(this,target,{low:false,overhead:false});
 if(event.ignite&&(s.gripped!==target||target.hitstun<=0))return;
 return battle173.offer(this,target,'strike',()=>{
connect58(this,target,attackPacket58(this,event),p);
 if(event.connected&&event.hold&&!blocked&&battle173.controlsAllowed(this))s.gripped=target;
});
};
const kyoTrailBefore=trail67,kyoChargeBefore=charge67,kyoImpactBefore=impact75;
trail67=function(f){return move66(f)?.kyo?null:kyoTrailBefore(f)};
charge67=function(f){return move66(f)?.kyo?null:kyoChargeBefore(f)};
impact75=function(record,layer){
 if(record.actor===1&&record.effect.action!=='special-front-kick'&&(record.effect.action==='ultimate'||record.effect.action?.startsWith('special-'))&&!record.effect.blocked)return null;
 return kyoImpactBefore(record,layer);
};
function drawGoldShield(x,y,size,alpha){
 if(!kyoArt.naturalWidth||alpha<=0)return;
 const w=135*size,h=146.25*size;
 ctx.save();ctx.globalAlpha*=alpha;
 // Position follows the attack direction; the inscription always faces the reader.
 ctx.drawImage(kyoArt,0,320,320,320,x-w/2,y-h/2,w,h);
 ctx.restore();
}
function drawFireFrame(name,index,x,y,scale,face,alpha=1){
 if(!kyoFire.naturalWidth||alpha<=0)return;
 const track=kyoFireTracks[name];
 const [tile,dx,dy]=track[clamp75(Math.floor(index),0,track.length-1)];
 const [sx,sy,w,h]=kyoFireRects[tile];
 ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);ctx.globalAlpha*=Math.min(1,alpha);
 ctx.drawImage(kyoFire,sx,sy,w,h,dx,dy,w,h);ctx.restore();
}
function drawKyo(f){
 const g=move66(f),s=entry58(f);
 if(!g?.kyo||s.aborted||f.stun>0||f.hitstun>0)return;
 const t=f.total-f.at,tip=limb58(f),face=f.face;
 if(g===goldFinal){
  if(t>=4&&t<29){
   drawFireFrame('ignition',Math.floor((t+(s.heldSteps||0))/3)%3,tip.x,tip.y,1.25,face);
   // The activation flash contracts around the raised palm.
   if(t<22){
    const u=(t-4)/18,rad=34*(1-u)+2;
    ctx.save();ctx.translate(tip.x,tip.y);ctx.globalAlpha=.83*Math.sin(Math.PI*u);
    ctx.strokeStyle='#b6ddff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,rad,0,2*Math.PI);ctx.stroke();
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4+.18;ctx.beginPath();
     ctx.moveTo(Math.cos(a)*rad*.54,Math.sin(a)*rad*.54);
     ctx.lineTo(Math.cos(a)*(rad+10),Math.sin(a)*(rad+10));ctx.stroke();
    }
    ctx.restore();
   }
  }
  if(t>=waveStart&&t<waveStart+36){
   const q=waveGeometry(f,t),age=t-waveStart,fade=clamp75((36-age)/8,0,1);
   drawFireFrame('wave',q.index,f.x,f.floor+f.y,q.scale,face,fade);
   // Finish opening the shield on the first active frame, before hit-stop.
   const firstContact=goldFinal.events[0].start-waveStart;
   const growth=clamp75((age-1)/(firstContact-1),0,1);
   const size=growth*growth*(3-2*growth)*fade;
   if(size>0){
    // Ring the shield with hot colour from the same arcade flame palette.
    const frame=2+Math.floor(age/2)%3;
    const [tile,dx,dy]=kyoFireTracks.fist[frame];
    const [, ,w,h]=kyoFireRects[tile];
    const scale=3.18*f.c.height*size;
    drawFireFrame('fist',frame,q.coreX-face*(dx+w/2)*scale,q.coreY-(dy+h/2)*scale,scale,face,fade);
    drawGoldShield(q.coreX,q.coreY,size,fade);
   }
  }
  return;
 }
 const first=g.events[0].start,last=g.events.at(-1).start;
 if(g.kind==='aragami'&&t>=first&&t<first+16){
  const anchor=s.fistTip||tip;
  drawFireFrame('fist',(t-first)*.5,anchor.x,anchor.y,1.16,face);
 }else if(g.kind==='oniyaki'&&t>=first&&t<first+23){
  drawFireFrame('rise',(t-first)*.52,f.x,f.floor+f.y,1.5*f.c.height,face);
 }else if(g.kind==='kototsuki'&&s.gripped&&t>=last&&t<last+18){
  const q=kyoStrike(f,g.events.at(-1),t);
  if(q)drawFireFrame('grip',(t-last)*.84,q.x,q.y,1.24,face);
 }
}
const effectsBeforeKyo=drawHitEffects;
drawHitEffects=function(){
 effectsBeforeKyo();
 ctx.save();ctx.beginPath();ctx.rect(0,105,960,417);ctx.clip();
 for(const f of fighters)drawKyo(f);
 ctx.restore();
};
