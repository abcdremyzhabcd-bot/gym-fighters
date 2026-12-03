// Register an independently photographed fighter in the existing seven-slot roster.
const huiIndex=chars.length;
const huiArt={};
for(const name of ['motion','normal','special','card','portrait','step','entry-step']){
  const im=new Image();im.src='./assets/hui/'+name+'.webp';huiArt[name]=im;
}
const huiFrameNames=Object.keys(huiPoses);
const huiIds=Object.fromEntries(huiFrameNames.map((name,id)=>[name,id]));
const huiBaseHeight=rosterStandard*rosterHeight[huiIndex];
let huiScale=huiBaseHeight/huiPoses.stand.bounds[3];
const huiCard='./assets/hui/card.webp',huiPortrait='./assets/hui/portrait.webp';
chars.push({name:'毒舌小精灵-慧',style:'hui',look:'丁香紫洛丽塔洋装',face:'栗棕色短卷发',
  build:'毒舌女王',move:'下前拳 毒舌点穴 · 下后拳 回身锁臂 · 下前腿 贴地滑铲 · 下后腿 垂直飞箭 ｜ 终极：屁拳重击',
  special:'屁拳重击',specialColor:'#c697db',shirt:'#ba90c6',short:'#66395d',hair:'#593d32',
  skin:'#e8ba9d',glasses:false,height:1,bulk:.79,speed:3.5,power:1,cardSrc:huiCard,
  hurtHeights58:{stand:huiBaseHeight,crouch:huiBaseHeight*.62}});
fighterSrcs.push(huiPortrait);faceSrcs.push(huiCard);
fighterIdleImages.push(huiArt.portrait);faceImages.push(huiArt.card);
BODY_NORMAL66[huiIndex]=huiScale/.75;ORIGINS76[huiIndex]={kick:[0,0,0,0],air:[0,0]};
COLORS66[huiIndex]='#c697db';
balance90.light.push(40);balance90.heavy.push(58);balance90.special.push({p:44,k:114,b:118,f:110});
balance90.ultimate.push(280);follow91.push('superPunch');kickRules96.follow.push('superFrontKick');
chars.forEach((c,i)=>c.portraitHeight=portraitHeight(i));
const huiSkill=(name,reach,damage,hits,pose)=>({name,effect:'dash',reach,vertical:150,damage,hits,
  launch:4,timing:[8,6,12],color:'#bc81ce',accent:'#fff0d6',pose});
superMoves.hui={punch:huiSkill('毒舌点穴',175,44,1,6),kick:huiSkill('垂直飞箭',107,114,1,7),
  both:huiSkill('屁拳重击',145,280,10,8)};
ultimateHitOffsets.hui=huiMoves.landings.map(j=>j.impact-huiMoves.landings[0].impact);
const huiKind={'special-punch':'hui-tongue','special-back-punch':'hui-lock',
  'special-front-kick':'hui-slide','special-kick':'hui-arrow',ultimate:'hui-seat'};
const huiOptions={
  'special-kick':{motion:[[0,0],[5,0],[9,15],[16,39],[25,42]],height:[[0,0],[8,0],[17,-58],[27,0]],arc70:[8,17,27,58]},
  'special-front-kick':{new69:true,damage69:110,fx69:'hook',travel69:[[0,0],[5,0],[9,21],[16,85],[22,104],[28,107]]},
  'special-back-punch':{new69:true,damage69:118,fx69:'hook',travel69:[[0,0],[8,25],[23,25]]},
  ultimate:{confirm:true,motion:[[0,0],[3,0],[13,94],[18,94]]}
};
const huiFrames=huiFrameNames.map((key,i)=>({...huiPoses[key],source_pose:i,
  key:/kick|knee|slide|vertical|sweep/.test(key)?'kick':'punch'}));
const huiActions={};MOVE66[huiIndex]={};N69[huiIndex]={};
for(const key of Object.keys(huiMoves.actions)){
  const m=makeMove66(huiMoves.names[key]||key,huiKind[key]||null,huiMoves.compile(key,huiIds),huiOptions[key]||{});
  huiActions[key]=m;
  if(huiKind[key])MOVE66[huiIndex][key]=m;
  if(KEYS69.includes(key))N69[huiIndex][key]=m;
}
ROSTER63[huiIndex]={actions:huiActions,frames:huiFrames};
function huiPicture(name,kind='base'){
  const p=huiPoses[name];
  return {kind,sprite:huiArt[p.sheet],cols:4,rows:4,pose:p.slot,baseline:372,scale:huiScale};
}
const beforeHuiVisual=visual58;
visual58=function(f){
  if(f.idx!==huiIndex)return beforeHuiVisual(f);
  const cast=entry58(f),action=cast&&huiActions[cast.key];
  if(!action)return null;
  const group=cast.aborted?{...action,frames:action.abort_frames,duration:action.abort_duration}:action;
  const slot=core58.frameAt(group,f.total-f.at),part=group.frames[slot],meta=huiFrames[part.frame];
  return {...huiPicture(huiFrameNames[part.frame],cast.key),slot,part,group,meta};
};
const beforeHuiFrame=getFighterVisualFrame;
function huiStep(sheet,phase,kind){
  return {kind,sprite:huiArt[sheet],cols:4,rows:3,pose:Math.floor(motion57.wrap(phase)),baseline:372,scale:huiScale};
}
getFighterVisualFrame=function(f){
  if(f.idx!==huiIndex)return beforeHuiFrame(f);
  if(f.huiEntrance!=null)return huiStep('entry-step',f.huiEntrance,'walk');
  if(f.hitstun>0)return huiPicture('hurt','hurt');
  const v=f.attack&&visual58(f);if(v)return v;
  const phase=f.photoWalk57?.phase??0;
  if(f.guard){
    const guardPhase=f.crouch?(f.lowGuardPhase59??0)*2:phase;
    return huiPicture((f.crouch?'low-guard-':'guard-')+(guardPhase<6?'a':'b'),'guard');
  }
  if(f.y<0)return huiPicture('jump');
  if(f.crouch||f.jumpWindup>0)return huiPicture('crouch');
  return huiStep('step',phase,f.walkActive?'walk':'base');
};
const beforeHuiOffset=fighterVisualOffset;
fighterVisualOffset=function(f){return f.idx===huiIndex?0:beforeHuiOffset(f);};
function huiCell(pose,x,y,face,scale,baseline=372){
  const p=huiPoses[pose],s=huiArt[p.sheet];
  if(!s.naturalWidth)return;
  ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);
  ctx.drawImage(s,p.slot%4*512,Math.floor(p.slot/4)*448,512,448,-256,-baseline,512,448);
  ctx.restore();
}
