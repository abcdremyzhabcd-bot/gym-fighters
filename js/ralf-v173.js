// Intact photographs use the original fighter's registration and contact coordinates.
const ralfArt = {};
for (const name of ['poses','bursts','seal']) {
  ralfArt[name] = new Image();
  ralfArt[name].src = './assets/ralf/'+name+'.webp';
}
const ralfBase = ROSTER63[2], firstRalfPose = ralfBase.frames.length;
const [coil,straight,tuck,dive,boot,scentLow,scentUp,inhale,halfStraight,halfDive,
       toScent,scentForward,halfInhale,halfBoot,toCoil,toTuck,lowToForward,forwardToUp,
       lowQuarter,lowThreeQuarter,midQuarter,midThreeQuarter,highQuarter,highThreeQuarter] = ralfTips.map((tip,i) => {
  const index = firstRalfPose+i;
  ralfBase.frames[index] = {tip,source_pose:index,key:i===4?'kick':'punch'};
  return index;
});
function ralfMove(key,label,kind,poses,options={}) {
  const move = makeMove66(label,kind,poses,{...options,ralf:true});
  MOVE66[2][key] = ralfBase.actions[key] = move;
  if (KEYS69.includes(key)) N69[2][key] = move;
  return move;
}
ralfMove('special-punch','机炮拳','ralf-vulcan',[
  [0,2],[toCoil,2],[coil,3],[halfStraight,2],[straight,3,hit66(.22)],
  [halfStraight,2],[3,2],[4,3,hit66(.22)],[3,2],[coil,2],
  [halfStraight,2],[straight,3,hit66(.24)],[halfStraight,2],[39,2],[40,5,hit66(.32)],
  [41,3],[38,3],[0,3]
],{motion:[[0,0],[6,0],[12,12],[29,22]]});
ralfMove('special-back-punch','格林机关炮','ralf-gatling',[
  [38,3],[toCoil,2],[coil,5],[halfStraight,2],[straight,5,hit66(.29)],
  [39,3],[40,4,hit66(.28)],[41,3],[toTuck,3],[tuck,6,hit66(.43,{launchY:-4})],
  [toTuck,3],[13,3],[38,3],[0,3]
],{new69:true,damage69:115,travel69:[[0,0],[7,0],[15,73],[23,94],[34,104]],
   height:[[0,0],[26,0],[35,-25],[41,0]],arc70:[26,35,41,25]});
ralfMove('special-front-kick','拉尔夫踢','ralf-kick',[
  [0,2],[13,3],[toTuck,3],[tuck,3],[halfBoot,3],[boot,9,hit66(1,{kick:true})],
  [halfBoot,3],[tuck,3],[toTuck,3],[13,3],[0,3]
],{new69:true,damage69:118,travel69:[[0,0],[6,0],[14,55],[24,143],[32,151]],
   height:[[0,0],[5,0],[16,-30],[32,0]],arc70:[5,16,32,30]});
ralfMove('special-kick','急降下爆弹拳','ralf-bomb',[
  [0,2],[13,4],[toTuck,3],[tuck,7],[halfDive,4],[dive,8,hit66(1,{stop71:7})],
  [14,3],[13,4],[38,3],[0,4]
],{motion:[[0,0],[6,0],[15,22],[21,68],[28,115]],
   height:[[0,0],[5,0],[15,-83],[28,0]],arc70:[5,15,28,83]});

const leapEndRalf = 25;
const drainPoses = [[0,2],[13,3],[toTuck,3],[tuck,8],[toTuck,4],[13,3],[0,2],
  [toScent,2],[scentUp,2],[forwardToUp,2],[scentForward,2],[lowToForward,2],[lowQuarter,2]];
// Keep the feet planted as the hips unfold. The intake travels up the other body
// in one pass. Each energy packet has its own contact and HP transfer.
const breathBeats=[[scentLow,scentLow],[scentLow,lowQuarter],[lowToForward,lowThreeQuarter],
  [scentForward,midQuarter],[forwardToUp,midThreeQuarter],[scentUp,highQuarter],
  [highQuarter,halfInhale],[halfInhale,highThreeQuarter],[highThreeQuarter,inhale],[inhale,inhale]];
for (const [i,[head,between]] of breathBeats.entries()) {
  drainPoses.push([head,6,hit66(i===9?.235:.085,{seal:i,stop71:i===9?7:i===0?3:1})],[between,5]);
}
drainPoses.push([highThreeQuarter,3],[halfInhale,3],[highQuarter,3],[scentUp,3],[toScent,4],[0,4]);
const drainMove = ralfMove('ultimate','无情猛吸','ralf-drain',drainPoses,{
  confirm:true,height:[[0,0],[5,0],[13,-53],[22,0]],arc70:[5,13,22,53]
});
drainMove.abort_frames=[scentLow,lowToForward,scentForward,forwardToUp,scentUp,toScent,0].map((frame,i)=>({frame,start:2*i,duration:2}));
drainMove.abort_duration=14;
chars[2].move='机炮拳 · 格林机关炮 · 拉尔夫踢 · 急降下爆弹拳 ｜ 终极：无情猛吸';
chars[2].special='无情猛吸';
Object.assign(superMoves.flash.punch,{name:'机炮拳'});
Object.assign(superMoves.flash.kick,{name:'急降下爆弹拳'});
Object.assign(superMoves.flash.both,{name:'无情猛吸'});

function victimOfRalf(target,owner) {
  if(!owner||owner.hp<=0||owner.stun>0||owner.hitstun>0||target.hp<=0)return null;
  const cast=entry58(owner);
  return cast?.drain?.victim===target && !cast.aborted ? cast.drain : null;
}
const visualBeforeRalf=getFighterVisualFrame;
getFighterVisualFrame=function(f) {
  const lock=victimOfRalf(f,fighters[1-f.player]);
  if(lock?.pose)return lock.pose;
  const v=f.idx===2 && move66(f)?.ralf && f.hitstun<=0 ? visual58(f) : null;
  if(v && v.pose>=firstRalfPose && ralfArt.poses.naturalWidth) {
    return {...v,sprite:ralfArt.poses,cols:4,rows:6,pose:v.pose-firstRalfPose,scale:.75*f.c.height*BODY_NORMAL66[2]};
  }
  return visualBeforeRalf(f);
};
// Cache the bound pose in a cool ink palette, preserving its original alpha.
function tintRalfCapture(pose) {
  const {sprite,cols,rows}=pose;
  const w=spriteWidth(sprite)/cols,h=spriteHeight(sprite)/rows;
  const plate=document.createElement('canvas');
  plate.width=Math.ceil(w/2);plate.height=Math.ceil(h/2);
  const c=plate.getContext('2d',{willReadFrequently:true});
  c.drawImage(sprite,pose.pose%cols*w,Math.floor(pose.pose/cols)*h,w,h,0,0,plate.width,plate.height);
  const pixels=c.getImageData(0,0,plate.width,plate.height),a=pixels.data;
  const stops=[[23,23,55],[53,54,105],[93,106,169],[146,174,219],[220,240,252]];
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;
    const luma=(a[i]*.27+a[i+1]*.60+a[i+2]*.13)*4/255;
    const lo=Math.min(3,Math.floor(luma)),p=luma-lo;
    for(let ch=0;ch<3;ch++)a[i+ch]=stops[lo][ch]+p*(stops[lo+1][ch]-stops[lo][ch]);
  }
  c.putImageData(pixels,0,0);
  plate.networkTint187={sprite,cols,rows,pose:pose.pose};
  return {plate,w,h};
}
window.tintRalfCapture187=tintRalfCapture;
const drawBeforeRalfBind=drawFighter;
drawFighter=function(f){
  const lock=victimOfRalf(f,fighters[1-f.player]);
  if(!lock?.tint)return drawBeforeRalfBind(f);
  const {plate,w,h}=lock.tint,{scale,baseline}=lock.pose;
  ctx.save();ctx.translate(lock.rootX,f.floor+f.y);ctx.scale(lock.targetFace,1);
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(plate,-256*scale,-baseline*scale,w*scale,h*scale);
  ctx.restore();
};
const startBeforeRalf=Fighter.prototype.startAttack;
Fighter.prototype.startAttack=function(type,force=false) {
  if(victimOfRalf(this,fighters[1-this.player]))return;
  const previous=entry58(this);
  const result=startBeforeRalf.call(this,type,force);
  const cast=entry58(this);
  if(cast!==previous && move66(this)===drainMove) {
    const other=fighters[1-this.player],gap=Math.abs(other.x-this.x);
    const direct=gap<=131;
    cast.drain={advance:direct?0:Math.min(215,gap-103),applied:0,victim:null,index:-1,face:this.face};
    if(direct){this.at-=leapEndRalf;this.cool-=leapEndRalf;}
  }
  return result;
};
const updateBeforeRalf=Fighter.prototype.update;
Fighter.prototype.update=function(dt,other,player) {
  if(victimOfRalf(this,other)){
    this.vx=this.vy=this.knock=0;
    return;
  }
  const result=updateBeforeRalf.call(this,dt,other,player);
  const cast=entry58(this),drain=cast?.drain;
  if(!drain||cast.aborted||this.hitstun>0||this.stun>0)return result;
  const t=this.total-this.at;
  if(drain.index===9 && t-drain.pulse>=11)drain.victim=null;
  if(drain.advance && t<=leapEndRalf){
    const wanted=sample70([[5,0],[22,drain.advance]],t);
    const room=Math.max(0,(other.x-this.x)*drain.face-74);
    this.x=clamp75(this.x+drain.face*Math.min(room,wanted-drain.applied),55,905);
    drain.applied=wanted;
  }
  return result;
};
function sealPathRalf(target,pose) {
  // Take ten cross-sections of the actual frozen sprite once at capture. An
  // attack hitbox alone has no information about the location of a shoe or face.
  const {sprite,cols,rows,scale,baseline}=pose;
  const w=spriteWidth(sprite)/cols,h=spriteHeight(sprite)/rows;
  const probe=document.createElement('canvas');
  probe.width=128;probe.height=112;
  const c=probe.getContext('2d',{willReadFrequently:true});
  c.drawImage(sprite,pose.pose%cols*w,Math.floor(pose.pose/cols)*h,w,h,0,0,128,112);
  const pixels=c.getImageData(0,0,128,112).data;
  const rowsAt=Array.from({length:112},(_,y)=>{
    const xs=[];
    for(let x=0;x<128;x++)if(pixels[(y*128+x)*4+3]>125)xs.push(x);
    return xs;
  });
  const top=rowsAt.findIndex(xs=>xs.length),bottom=rowsAt.findLastIndex(xs=>xs.length);
  const root=target.x+fighterVisualOffset(target)*target.face;
  const box=core58.hurtBox(target);
  let prevX=70;
  return Array.from({length:10},(_,i)=>{
    if(top<0)return {x:target.x,y:box.bottom-12-(box.bottom-box.top-27)*i/9};
    const y=Math.round(bottom-(bottom-top)*(.033+i*.099));
    const xs=rowsAt[y];
    // Pick an opaque pixel near the middle of this body slice; favour the
    // forward shoe on the first one, so the stamp never floats between feet.
    const middle=i===0?(xs.at(-1)??prevX)-3:xs.length?(xs[0]+xs.at(-1))*.5:prevX;
    const x=xs.reduce((best,v)=>Math.abs(v-middle)<Math.abs(best-middle)?v:best,xs[0]??prevX);
    prevX=x;
    return {x:root+((x+.5)*w/128-256)*scale*target.face,y:target.floor+target.y+((y+.5)*h/112-baseline)*scale};
  });
}
const checkBeforeRalf=Fighter.prototype.hitCheck;
Fighter.prototype.hitCheck=function(other) {
  const move=move66(this);
  if(!move?.ralf)return checkBeforeRalf.call(this,other);
  const cast=entry58(this),t=this.total-this.at;
  if(cast.aborted||this.stun>0||this.hitstun>0||other.hp<=0)return;
  const e=this.hitTimeline.find(h=>!h.connected&&t>=h.start&&t<h.end);
  if(!e)return;
  const tip=limb58(this),box=core58.hurtBox(other),face=this.face;
  if(move===drainMove) {
    const d=cast.drain;
    if(!d)return;
    if(e.seal===0){
      // Check capture range and height before attaching the first seal to the target.
      const chest=this.floor+this.y-114;
      if((other.x-this.x)*face<0 || !segmentBox73({x:this.x,y:chest},{x:this.x+face*138,y:chest},box))return;
    }else if(!victimOfRalf(other,this))return;
    if(!d.path){
      d.pose=getFighterVisualFrame(other);
      d.path=sealPathRalf(other,d.pose);
      d.rootX=other.x+fighterVisualOffset(other)*other.face;
      d.targetFace=other.face;
    }
    const point=d.path[e.seal];
    return battle173.offer(this,other,'strike',()=>{
const before=other.hp,packet=attackPacket58(this,e);
    connect58(this,other,packet,point);
    if(!e.connected||cast.outcome==='blocked'||cast.aborted)return;
    if(e.seal===0){
      d.tint=tintRalfCapture(d.pose);
      d.bindStart=t;
      d.center={x:(d.path[4].x+d.path[5].x)/2,y:(d.path[4].y+d.path[5].y)/2};
      d.glyphSize=clamp75((d.path[0].y-d.path[9].y)*.46,60,88);
    }
    battle173.heal(this,Math.max(0,before-other.hp));
    if(!battle173.controlsAllowed(this))return;
    d.victim=other;
    other.vx=other.vy=other.knock=0;
    d.index=e.seal;d.point=point;d.pulse=t;
});
    return;
  }
  const inner={x:tip.x-face*47,y:tip.y+9};
  let point=segmentBox73(inner,tip,box)||kyoOverlap(other,tip.x,tip.y,17,19);
  if(!point&&cast.lastRalf?.start===e.start)point=segmentBox73(cast.lastRalf,tip,box);
  cast.lastRalf={...tip,start:e.start};
  if(point)connect58(this,other,attackPacket58(this,e),point);
};

const oldChargeRalf=charge67,oldTrailRalf=trail67,oldImpactRalf=impact75;
const planBeforeRalf=effectPlan60;
effectPlan60=f=>move66(f)?.ralf?null:planBeforeRalf(f);
charge67=f=>move66(f)?.ralf?null:oldChargeRalf(f);
trail67=f=>move66(f)?.ralf?null:oldTrailRalf(f);
const isRalfImpact=r=>r.actor===2 && r.effect.moveKind?.startsWith('ralf-') && !r.effect.blocked;
impact75=(r,layer)=>isRalfImpact(r)?null:oldImpactRalf(r,layer);
function ralfBurst(x,y,size,phase,alpha=1) {
  if(!ralfArt.bursts.naturalWidth||alpha<=0)return;
  ctx.save();ctx.globalAlpha*=Math.min(1,alpha);
  ctx.drawImage(ralfArt.bursts,Math.min(5,Math.floor(phase))*96,0,96,96,x-size/2,y-size/2,size,size);
  ctx.restore();
}
function ralfDrainFx(f,d,t) {
  if(d.index<0||!d.tint||!ralfArt.seal.naturalWidth)return;
  const age=t-d.pulse,final=d.index===9;
  if(!d.victim&&(!final||age>17))return;
  const next=d.path[Math.min(9,d.index+1)],progress=clamp75(age/11,0,1);
  const p={x:d.point.x+(next.x-d.point.x)*progress,y:d.point.y+(next.y-d.point.y)*progress};
  const nose=limb58(f);
  nose.x+=fighterVisualOffset(f)*d.face;
  const dx=nose.x-p.x,dy=nose.y-p.y,len=Math.hypot(dx,dy);
  const fade=final?Math.max(0,1-age/18):1,life=t-d.bindStart;
  const frame=Math.floor(life*.8)%12,pulse=Math.max(0,1-age/9);
  ctx.save();ctx.globalAlpha*=fade;
  // Orient the wide mouth at the source; the entire narrowing loop points into the nose.
  if(len>1){
    const depth=clamp75(len*.59,27,66)*(1+.14*pulse);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(dy,dx));
    ctx.drawImage(ralfArt.seal,frame%4*192+6,Math.floor(frame/4)*96,180,96,0,-depth/2,len,depth);
    ctx.restore();
    const u=clamp75(age/10,0,1);
    ralfBurst(p.x+dx*u,p.y+dy*u,(final?71:51)*(1-.61*u),Math.min(3,age/3),1-u*.7);
  }
  if(d.victim){
    const size=d.glyphSize*(1+.06*Math.max(0,1-life/7));
    const {x,y}=d.center;
    // At point-blank range the bowed face can cross the near edge of the
    // lettering. Keep that small part of the face in front of the gold ink.
    ctx.beginPath();ctx.rect(0,0,canvas.width,canvas.height);
    ctx.ellipse(nose.x-11*d.face,nose.y-8,14,12,0,0,Math.PI*2);
    ctx.clip('evenodd');
    if(life<9||final&&age<7)ralfBurst(x,y,size*2.25,Math.min(4,(final?age:life)/2),.82);
    ctx.globalAlpha=1;
    ctx.drawImage(ralfArt.seal,0,288,96,96,x-size/2,y-size/2,size,size);
  }
  ctx.restore();
}
const effectsBeforeRalf=drawHitEffects;
drawHitEffects=function() {
  effectsBeforeRalf();
  for(const f of fighters){
    const g=move66(f),cast=entry58(f);
    if(!g?.ralf||cast.aborted||f.stun>0||f.hitstun>0)continue;
    const t=f.total-f.at;
    if(g===drainMove){if(cast.drain)ralfDrainFx(f,cast.drain,t);continue;}
    const e=g.events.find(h=>t>=h.start-1&&t<h.end+1);
    if(!e)continue;
    const tip=limb58(f),age=Math.max(0,t-e.start);
    if(g.kind==='ralf-kick'){
      terryInk(terryTracks.arc[0],tip.x,tip.y,69,28,f.face,.98,.55,-.12,.85);
    }else if(g.kind==='ralf-bomb'){
      ralfBurst(tip.x,tip.y,91+age*4,Math.min(3,age/2));
    }else{
      if(g.kind==='ralf-gatling'){
        terryInk(terryTracks.wave[2],tip.x,tip.y,46,24,f.face,.95,.55,-.13,.80);
      }else{
        ralfBurst(tip.x,tip.y,61,Math.min(3,age/2));
      }
    }
  }
  for(const r of impacts75){
    if(!isRalfImpact(r)||r.effect.moveKind==='ralf-drain')continue;
    const e=r.effect,a=clock75-r.born;
    if(a<0||a>=14)continue;
    const size=e.moveKind==='ralf-bomb'?151:e.moveKind==='ralf-vulcan'?78:107;
    ralfBurst(e.x,e.y,size+Math.min(5,a)*3,Math.min(5,a/2.5),(14-a)/7);
    if(e.moveKind==='ralf-bomb'){
      for(const k of [-1,1])ralfBurst(e.x+k*(12+a*1.25),e.y-6-a,size*.56,Math.min(5,a/2.5),(14-a)/9);
    }
  }
};
