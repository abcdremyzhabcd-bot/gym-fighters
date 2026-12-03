/* Sweep the rendered limb from its wind-up to its contact pose once per strike. */
const hitBeforeRunner=Fighter.prototype.hitCheck;
Fighter.prototype.hitCheck=function(target){
 if(this.idx!==runnerIndex)return hitBeforeRunner.call(this,target);
 const state=entry58(this);
 if(!state||state.aborted||this.hitstun>0||this.stun>0||target.hp<=0)return;
 if(state.key==="ultimate")return runnerHeartContact(this,target,state);
 const time=this.total-this.at;
 const event=this.hitTimeline.find(e=>!e.connected&&time>=e.start&&time<e.end);
 if(!event)return;
 const action=runnerActions[state.key],tip=limb58(this);
 const wind=action.frames[core58.frameAt(action,Math.max(0,event.start-1))];
 const from=core58.worldTip(runnerFrames[wind.frame],this,runnerScale(this));
 const last=this.runnerSweep;
 const same=last?.serial===state.serial&&last.start===event.start&&last.tick===sim58-1;
 const previous=same?last:{tip:from,targetX:target.x,targetY:target.y};
 let point=contact73(this,target,tip,event,previous);
 this.runnerSweep={serial:state.serial,start:event.start,tick:sim58,tip,targetX:target.x,targetY:target.y};
 if(!point&&action.shoulder&&(target.x-this.x)*this.face>0){
  const shoulder=core58.worldTip({tip:action.shoulder},this,runnerScale(this));
  point=segmentBox73(shoulder,tip,core58.hurtBox(target));
 }
 if(point)connect58(this,target,attackPacket58(this,event),point);
};
const trackFX=runnerImage('track-fx');
const beforeTrackFX=bitmap75;
bitmap75=function(packet){
 if(packet?.actor!==runnerIndex||packet.contact||!trackFX.naturalWidth)return beforeTrackFX(packet);
 const fit=fit87(packet);if(!fit?.tip)return;
 const group=runnerFXFrames[fit.name];if(!group)return beforeTrackFX(packet);
 const [slot,ax,ay]=group[Math.max(0,Math.min(group.length-1,Math.floor(fit.frame)))];
 ctx.save();ctx.beginPath();ctx.rect(0,105,960,417);ctx.clip();
 ctx.translate(fit.tip.x,fit.tip.y);ctx.scale(fit.face||1,1);ctx.rotate(fit.angle||0);
 ctx.globalAlpha=fit.alpha??1;ctx.drawImage(trackFX,slot%6*144,Math.floor(slot/6)*144,144,144,-ax/256*fit.w,-ay/256*fit.h,fit.w,fit.h);ctx.restore();
};
