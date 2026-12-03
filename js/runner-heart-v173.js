/* The track is fixed in world coordinates. Each landing pulses once, followed by a heart projectile. */
const heartRange=300,heartStopGap=74;
function chest124(f){
 const box=core58.hurtBox(f);
 return {x:f.x,y:box.top+(box.bottom-box.top)*.42};
}
function heartPath124(f,time){
 const launch=runnerFinal.events.at(-1).start,age=time-launch;
 const hand={x:f.x+f.face*25,y:f.floor-134+f.y};
 return {x:hand.x+f.face*Math.max(0,age)*15,y:hand.y,age,launch};
}
function runnerHeartContact(f,target,state){
 const t=f.total-f.at;
 if(state.lastHeartTime===t)return;
 state.lastHeartTime=t;
 const gap=(target.x-f.x)*f.face;
 const event=f.hitTimeline.find(e=>!e.connected&&t>=e.start&&t<e.end);
 if(event?.heart){
   if(!state.releasedHeart && state.captured===target)releaseHeart(f,target,state,event);
   return;
 }
 if(event&&gap>=16&&gap<=heartRange&&Math.abs(chest124(target).y-chest124(f).y)<110){
  const point=chest124(target);
  const packet=attackPacket58(f,event);
  const blocked=GuardCore59.canBlock(f,target,{low:false,overhead:false});
  return battle173.offer(f,target,'strike',()=>{
connect58(f,target,packet,point);
  if(event.connected&&!blocked&&!state.aborted){
   state.captured=target;
   state.pulse={time:t,point,beat:event.beat};
  }
});
 }
 if(state.captured!==target||state.aborted||target.hp<=0||t>=runnerFinal.events.at(-1).start)return;
 const distance=Math.min(3.1,Math.max(0,(target.x-f.x)*f.face-heartStopGap));
 target.x-=f.face*distance;
 target.knock=target.vx=0;
}
const trackTrailBefore124=trail67,trackChargeBefore124=charge67,trackImpactBefore124=impact75;
function isHeartRun(f){return f.idx===runnerIndex&&entry58(f)?.key==='ultimate'}
const trackStreaks124={
 'special-punch':{name:'thrust',w:186,h:106,angle:-.08},
 'special-back-punch':{name:'swipe',w:158,h:138,angle:-.12},
 'special-kick':{name:'sweep',w:239,h:112,angle:.03},
 'special-front-kick':{name:'thrust',w:178,h:146,angle:-.52}
};
const normalStrike126=key=>/^(?:stand|air|crouch)-(?:punch|kick)$/.test(key);
trail67=function(f){
 if(isHeartRun(f)||normalStrike126(entry58(f)?.key))return null;
 const state=entry58(f),style=f.idx===runnerIndex&&trackStreaks124[state?.key];
 if(!style)return trackTrailBefore124(f);
 if(f.stun>0||f.hitstun>0||state.aborted)return null;
 const t=f.total-f.at,e=runnerActions[state.key].events.findLast(event=>t>=event.start&&t<event.end+4);
 if(!e)return null;
 const age=t-e.start, tail=Math.max(0,t-e.end+1);
 if(!tail)state.streakTip=limb58(f);
 if(!state.streakTip)return null;
 // The painted edge peaks during the active pose and remains where it struck.
 const frame=style.name==='sweep'?Math.min(4,1+Math.floor(age/2)):Math.min(3,Math.floor(age/3));
 return {actor:runnerIndex,tip:state.streakTip,face:f.face,tier:1,frame,alpha:1-tail*.18,runnerStreak:style};
};
const defaultTrackFit124=fit87;
fit87=function(p){
 return p?.runnerStreak?{...p.runnerStreak,tip:p.tip,face:p.face,frame:p.frame,alpha:p.alpha}:defaultTrackFit124(p);
};
charge67=function(f){return isHeartRun(f)||normalStrike126(entry58(f)?.key)?null:trackChargeBefore124(f)};
impact75=function(record,layer){
 if(normalStrike126(record.key)||normalStrike126(record.effect.action))return null;
 if(record.actor===runnerIndex&&record.effect.action==='ultimate'&&!record.effect.blocked)return null;
 const p=trackImpactBefore124(record,layer);
 if(!p||record.effect.blocked||layer!=='front')return p;
 // Raise the contrast at contact without enlarging the silhouette of beams,
 // ground waves, shields, or the space in which a move can actually connect.
 if(record.key==='ultimate')return {...p,contactZoom126:record.effect.final?1.34:1.18};
 if(record.key?.startsWith('special-'))return {...p,contactZoom126:1.16};
 return p;
};
const beforeContactZoom126=bitmap75;
bitmap75=function(p){
 if(!p?.contactZoom126||!p.tip)return beforeContactZoom126(p);
 ctx.save();
 try{
  ctx.beginPath();ctx.rect(0,105,960,417);ctx.clip();
  ctx.translate(p.tip.x,p.tip.y);ctx.scale(p.contactZoom126,p.contactZoom126);
  ctx.translate(-p.tip.x,-p.tip.y);
  return beforeContactZoom126(p);
 }finally{ctx.restore()}
};
const heartFX=runnerImage('heart-fx');
function heartTile(frame,x,y,w,h,face=1,opacity=1,anchor=.5){
 if(!heartFX.complete||!heartFX.naturalWidth||opacity<=0)return;
 ctx.save();
 ctx.translate(x,y);ctx.scale(face,1);ctx.globalAlpha=opacity;
 ctx.drawImage(heartFX,frame%3*192,Math.floor(frame/3)*192,192,192,-w*anchor,-h/2,w,h);
 ctx.restore();
}
function heartLinkPoint(from,to,bow,u){
 return {x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u+4*u*(1-u)*bow};
}
function paintHeartRibbon(from,to,bow,thickness){
 // Bend the actual dry-brush trail from the finisher atlas along the pull.
 const strips=12, stripWidth=12;
 let a=from;
 for(let i=0;i<strips;i++){
  const b=heartLinkPoint(from,to,bow,(i+1)/strips);
  const dx=b.x-a.x,dy=b.y-a.y;
  ctx.save();
  ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));
  ctx.drawImage(heartFX,34+i*stripWidth,68,stripWidth,54,
                0,-thickness/2,Math.hypot(dx,dy)+.45,thickness);
  ctx.restore();
  a=b;
 }
}
function paintFlyingHeart(point,width,face){
 // The projectile's two pale brush highlights stay legible even at HUD scale.
 ctx.save();ctx.translate(point.x,point.y);ctx.scale(face,1);
 ctx.drawImage(heartFX,215,247,159,83,-width*.72,-width*.26,width,width*83/159);
 ctx.restore();
}
function drawHeartLink127(origin,target,t,first,beat){
 if(!heartFX.naturalWidth)return;
 const span=Math.abs(target.x-origin.x), face=origin.x>=target.x?1:-1;
 const pulse=.5+.5*Math.cos((t-first)*Math.PI/6);
 const bow=Math.min(29,span*.19)+pulse*2;
 const close=span<95;
 paintHeartRibbon(target,origin,-bow,14+pulse*3);
 paintHeartRibbon(target,origin,bow,close?9:12);
 for(const lane of [-1,1]){
  const count=close?1:2;
  for(let i=0;i<count;i++){
   const u=((t-first)/30+i/count+(lane<0?0:.28))%1;
   const fade=Math.min(1,u*9,(1-u)*9);
   ctx.save();ctx.globalAlpha*=fade;
   paintFlyingHeart(heartLinkPoint(target,origin,bow*lane,u),(lane<0?40:32)+pulse*2,face);
   ctx.restore();
  }
 }
 paintFlyingHeart(origin,37+pulse*7+beat*.4,face);
}
function drawHeart124(f){
 const state=entry58(f);
 if(!isHeartRun(f)||!state||state.aborted||f.stun>0)return;
 const t=f.total-f.at, first=runnerFinal.events[0].start, end=runnerFinal.events.at(-1).start;
 if(t<hopDuration)return;
 const origin=chest124(f);
 origin.x+=f.face*22;
 if(t<first){
  const size=41+(t-hopDuration)*6;
  heartTile(3,origin.x,origin.y,size,size,f.face);
  return;
 }
 if(t<end){
  if(!state.captured)return;
  drawHeartLink127(origin,chest124(state.captured),t,first,state.pulse.beat??0);
  return;
 }
 if(state.releasedHeart && !state.heartImpact)return;
 if(!state.heartImpact){
  const shot=heartPath124(f,t);
  if(shot.age<12)heartTile(3+Math.min(2,Math.floor(shot.age/2)),shot.x,shot.y,122,101,f.face,1,.72);
  return;
 }
 const impact=state.heartImpact,age=Math.max(0,clock75-impact.displayTick);
 if(age>=26)return;
 const x=impact.x+f.face*12,y=impact.y-2;
 const burst=176+Math.min(age,4)*14;
 if(age>=4)heartTile(8,x,y,burst+age*2.4,burst+age*1.7,f.face,Math.min(.84,(26-age)/14));
 if(age<18)heartTile(7,x,y,burst,burst*.91,f.face,Math.min(1,(18-age)/7));
 if(age>=18)heartTile(3,x,y,58,54,f.face,(26-age)/10,.70);
}

const baseHeartEffects124=drawHitEffects;
drawHitEffects=function(){
 baseHeartEffects124();
 for(const f of fighters)if(isHeartRun(f))drawHeart124(f);
};

function releaseHeart(f,target,state,event){
 const packet={...attackPacket58(f,event),projectile:true};
 const face=f.face,origin=heartPath124(f,event.start);
 let age=-1,x=origin.x;
 state.releasedHeart=true;
 battle173.fly(f,()=>{
   age++;x=origin.x+face*15*age;
   const box=core58.hurtBox(target);
   if(Math.max(x,x-face*15)+15>=box.left && Math.min(x,x-face*15)-15<=box.right &&
      origin.y>=box.top-16 && origin.y<=box.bottom+16){
     const point={x:clamp75(x,box.left,box.right),y:clamp75(origin.y,box.top,box.bottom)};
     battle173.offer(f,target,'object',()=>{
       connect58(f,target,packet,point);
       if(event.connected)state.heartImpact={...point,time:event.start+age,displayTick:clock75};
     });
     return false;
   }
   return age<12;
 },()=>heartTile(3+Math.min(2,Math.floor(age/2)),x,origin.y,122,101,face,1,.72),
 ()=>({kind:'heart',x,y:origin.y,face,age}));
}
(window.netDraw187??={}).heart=p=>heartTile(3+Math.min(2,Math.floor(p.age/2)),p.x,p.y,122,101,p.face,1,.72);
