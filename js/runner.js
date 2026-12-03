/* Register a complete-person fighter with the existing combat, hit-confirm and combo systems. */
const runnerIndex=chars.length;
const runnerFile=name=>name==='card-6'?'./assets/portraits-v154/card-6.webp':'./assets/runner/'+name+'.webp';
function runnerImage(name){const image=new Image();image.src=runnerFile(name);return image}
const runnerWalk=runnerImage('movement'),runnerAttack=runnerImage('attack');
poseBounds.set(runnerWalk,new Map([['4x4',runnerBounds[1]]]));
poseBounds.set(runnerAttack,new Map([['8x8',runnerBounds[0]]]));
chars.push({name:'小北田共',style:'runner',look:'深蓝竞速背心 · 珊瑚橙跑鞋',face:'黑色短发',build:'憋说话 跑就完了',move:'招牌：心跳引力',special:'心跳引力',specialColor:'#ff875c',shirt:'#182d40',short:'#172237',hair:'#191819',skin:'#cf9c7a',glasses:false,height:1.025,bulk:.76,speed:3.5,power:1,hurtHeights58:{stand:221,crouch:139}});
fighterSrcs.push(runnerFile('neutral'));faceSrcs.push(runnerFile('card-6'));
fighterIdleImages.push(runnerImage('neutral'));faceImages.push(runnerImage('card-6'));
superMoves.runner={
 punch:{name:'起跑抢道',effect:'dash',reach:148,vertical:120,damage:108,hits:1,launch:5,timing:[7,5,12],color:'#ff875c',accent:'#fff6d6',pose:6},
 kick:{name:'急停铲步',effect:'sweep',reach:168,vertical:160,damage:118,hits:1,launch:6,timing:[8,5,15],color:'#ff875c',accent:'#fff6d6',pose:7},
 both:{name:'心跳引力',effect:'dash',reach:165,vertical:168,damage:282,hits:10,launch:9,timing:[8,91,15],color:'#ff875c',accent:'#fff6d6',pose:8}
};
ultimateHitOffsets.runner=[0,6,13,20,27,34,42,51,60,70];
BODY_NORMAL66[runnerIndex]=291/300;
const runnerScale=f=>.75*f.c.height*BODY_NORMAL66[runnerIndex];
ORIGINS76[runnerIndex]={kick:[0,0,0,0],air:[0,0]};
COLORS66[runnerIndex]='#ff875c';
balance90.light.push(40);balance90.heavy.push(58);balance90.special.push({p:110,k:116,b:108,f:119});balance90.ultimate.push(282);
follow91.push('superPunch');kickRules96.follow.push('superFrontKick');
const runnerFrames=runnerTips.map((tip,i)=>({tip,source_pose:i,key:[4,5,6,7,10,14,20,21,22,26].includes(i)?'kick':'punch'}));
const runnerActions={};
function runnerMove(key,label,kind,poses,options={}){
 const move=makeMove66(label,kind,poses,options);runnerActions[key]=move;return move;
}
const normalRunnerMoves=[
 ['stand-punch',0,33,1,2,0,false,false],['stand-kick',4,35,5,4,0,true,false],
 ['crouch-punch',8,37,9,11,8,false,true],['crouch-kick',38,39,10,38,11,true,true],
 ['air-punch',40,41,13,40,12,false,false],['air-kick',42,43,14,42,12,true,false]
];
for(const [key,ready,wind,peak,recover,end,kick,low] of normalRunnerMoves){
 runnerMove(key,key,null,[[ready,2],[wind,kick?3:2],[peak,kick?5:4,hit66(1,{kick,low})],[wind,3],[recover,3],[end,2]]);
}
MOVE66[runnerIndex]={};
function runnerSpecial(key,label,kind,poses,opts={}){
 const move=runnerMove(key,label,kind,poses,opts);
 MOVE66[runnerIndex][key]=move;
 return move;
}
runnerSpecial('special-punch','起跑抢道','rush',[[0,2],[20,3],[27,3],[24,3],[17,4],[18,6,hit66()],[19,4],[23,3],[20,2],[0,2]],
 {motion:[[0,0],[8,0],[19,84],[32,84]],shoulder:[286,186]});
runnerSpecial('special-kick','急停铲步','track-slide',[[0,2],[20,2],[24,2],[25,4],[26,7,hit66(1,{kick:true,low:true})],[25,3],[27,3],[20,3],[0,3]],
 {motion:[[0,0],[4,12],[12,69],[18,82],[29,82]]});
N69[runnerIndex]={
 'special-back-punch':runnerSpecial('special-back-punch','弯道超越','track-corner',
 [[0,2],[20,4],[23,2],[21,4,hit66(.43)],[23,3],[20,2],[22,5,hit66(.57)],[21,2],[23,2],[0,3]],
 {new69:true,damage69:108,fx69:'hook',travel69:[[0,0],[6,0],[17,25],[23,45],[29,45]]}),
 'special-front-kick':runnerSpecial('special-front-kick','跨栏膝撞','track-hurdle',
 [[0,2],[20,2],[28,2],[29,4],[30,7,hit66(1,{kick:true,overhead:true})],[29,3],[31,5],[23,4],[0,2]],
 {new69:true,damage69:119,fx69:'dive',travel69:[[0,0],[4,0],[14,80],[22,116],[31,116]],height:[[0,0],[5,0],[12,-38],[22,0]],arc70:[5,13,23,40]})
};
// Each planted foot sends one visible pulse. The last pass releases the heart.
const runnerBeatCount=9;
// Each hop cell has an intact original exposure as its loading fallback.
const hopFallback=[0,0,20,20,20,40,40,40,42,42,40,45,45,20,20,53];
const hopHold=2, hopDuration=hopFallback.length*hopHold;
const hopTakeoff=6, hopApex=15, hopLanding=24, hopHeight=46;
const hopTriggerGap=112, hopTargetGap=184, hopMaxTravel=96;
const runnerHop=runnerImage('backhop');
poseBounds.set(runnerHop,new Map([['4x4',backhopBounds]]));
const heartPoses=[...hopFallback.map(pose=>[pose,hopHold]),[53,3],[45,3]];
for(let beat=0;beat<runnerBeatCount;beat++){
 const far=beat%2===1,phase=far?48:44;
 const pulse=hit66(.065,{beat,fx:'rush',stop71:1});
 heartPoses.push([phase,3,pulse],[phase+1,3],[phase+2,3],[phase+3,3]);
}
heartPoses.push([46,3],[45,2],[0,2],[33,12,hit66(.415,{heart:true,fx:'bolt',stop71:8})],[0,4],[53,4]);
const runnerFinal=runnerSpecial('ultimate','心跳引力','heart-run',heartPoses,{
 confirm:true, arc70:[hopTakeoff,hopApex,hopLanding,hopHeight],
 height:[[0,0],[hopTakeoff,0],[hopApex,-hopHeight],[hopLanding,0]]
});
runnerFinal.abort_frames=[{frame:45,duration:3,start:0},{frame:54,duration:5,start:3}];
ROSTER63[runnerIndex]={actions:runnerActions,frames:runnerFrames};
const startBeforeRunnerHop=Fighter.prototype.startAttack;
Fighter.prototype.startAttack=function(type,force=false){
 const previous=entry58(this);
 const result=startBeforeRunnerHop.call(this,type,force);
 const cast=entry58(this);
 if(this.idx!==runnerIndex||cast?.key!=='ultimate'||cast===previous)return result;
 this.jumpWindup=0;
 const other=fighters[1-this.player];
 const gap=other?Math.abs(other.x-this.x):Infinity;
 if(gap>hopTriggerGap||Math.abs(other.y-this.y)>100){
  // Both branches share the same hit events. Start the direct cast at the
  // original first running pose, with its original remaining cooldown.
  this.at-=hopDuration;
  this.cool-=hopDuration;
  return result;
 }
 const face=Math.sign(other.x-this.x)||this.face;
 this.face=this.motionAttack66.face=face;
 const room=face>0?this.x-55:905-this.x;
 cast.backhop={face,distance:Math.max(0,Math.min(room,hopMaxTravel,hopTargetGap-gap)),applied:0};
 return result;
};
const updateBeforeRunnerHop=Fighter.prototype.update;
Fighter.prototype.update=function(dt,other,player){
 const result=updateBeforeRunnerHop.call(this,dt,other,player);
 const cast=entry58(this),hop=cast?.backhop;
 if(!hop||hop.applied>=hop.distance||cast.aborted||this.hitstun>0||this.stun>0)return result;
 const progress=Math.max(0,Math.min(1,(this.total-this.at-hopTakeoff)/(hopLanding-hopTakeoff)));
 const desired=hop.distance*progress*progress*(3-2*progress);
 this.x=Math.max(55,Math.min(905,this.x-hop.face*(desired-hop.applied)));
 hop.applied=desired;
 return result;
};
const runnerVisualBefore=visual58;
visual58=function(f){
 if(f.idx!==runnerIndex)return runnerVisualBefore(f);
 const s=entry58(f);if(!s)return null;
 const action=runnerActions[s.key];if(!action)return null;
 const group=s.aborted?{...action,frames:action.abort_frames,duration:action.abort_duration}:action;
 const slot=core58.frameAt(group,f.total-f.at),part=group.frames[slot];
 if(s.backhop&&!s.aborted&&slot<hopFallback.length&&runnerHop.naturalWidth){
  return {kind:s.key,sprite:runnerHop,cols:4,rows:4,pose:slot,scale:runnerScale(f),
          baseline:372,slot,group,part,meta:runnerFrames[part.frame]};
 }
 return {kind:s.key,sprite:runnerAttack,cols:8,rows:8,pose:part.frame,scale:runnerScale(f),baseline:372,slot,group,part,meta:runnerFrames[part.frame]};
};
const groundedWalk=runnerImage('grounded-walk');
poseBounds.set(groundedWalk,new Map([['4x3',groundedBounds]]));
const priorRunnerFrame=getFighterVisualFrame;
const beforeRunnerWalk=Fighter.prototype.updateLocomotion;
Fighter.prototype.updateLocomotion=function(previousX){
 beforeRunnerWalk.call(this,previousX);
 if(this.idx!==runnerIndex)return;
 const lowered=this.crouch||this.jumpWindup>0||(this.attack&&entry58(this)?.key?.startsWith('crouch-'));
 this.runnerLowering=Math.max(0,Math.min(6,(this.runnerLowering||0)+(lowered?1:-1)));
 if(!this.guard){
  this.runnerGuardPhase=0;
  return;
 }
 const distance=(this.x-previousX)*this.face;
 if(this.y===0&&this.hitstun<=0&&Math.abs(distance)>.025){
  const stride=this.crouch?32:54;
  this.runnerGuardPhase=(((this.runnerGuardPhase||0)+distance*4/stride)%4+4)%4;
 }
};
getFighterVisualFrame=function(f){
 if(f.idx!==runnerIndex)return priorRunnerFrame(f);
 const hit=f.hitstun>0,attack=!hit&&visual58(f);
 if(attack)return attack;
 const guardPhase=Math.floor(f.runnerGuardPhase||0);
 let pose=12;
 if(hit)pose=15;
 else if(f.guard){
  const level=f.runnerLowering||0;
  if(level>0&&level<5){
   const intermediate=level<3?0:20;
   return {kind:'guard',sprite:runnerAttack,cols:8,rows:8,pose:intermediate,scale:runnerScale(f),baseline:372};
  }
  pose=(level>=5?8:4)+guardPhase;
 }
 else if(f.y<0)pose=14;
 else if(f.crouch||f.jumpWindup>0||f.runnerLowering>0){
  // Keep the low idle and the start/end of a crouching strike on the same
  // camera and stance, including when holding down through the recovery.
  if(f.runnerLowering>0&&f.runnerLowering<5)
   return {kind:'base',sprite:runnerAttack,cols:8,rows:8,pose:f.runnerLowering<3?0:20,scale:runnerScale(f),baseline:372};
  if(f.runnerLowering===5)pose=8;
  else return {kind:'base',sprite:runnerAttack,cols:8,rows:8,pose:8,scale:runnerScale(f),baseline:372};
 }
 else if(groundedWalk.naturalWidth){
  const cell=Math.floor(motion57.wrap(f.photoWalk57?.phase??0));
  return {kind:f.walkActive?'walk':'base',sprite:groundedWalk,cols:4,rows:3,
          pose:cell,scale:runnerScale(f),baseline:372};
 }
 return {kind:hit?'hurt':f.guard?'guard':f.walkActive?'walk':'base',sprite:runnerWalk,cols:4,rows:4,pose,scale:runnerScale(f),baseline:372};
};
chars.forEach((c,i)=>{
  c.cardSrc='./assets/portraits-v154/card-'+(i+1)+'.webp';
  faceSrcs[i]=c.cardSrc;
  if(i!==runnerIndex)faceImages[i].src=c.cardSrc;
});
