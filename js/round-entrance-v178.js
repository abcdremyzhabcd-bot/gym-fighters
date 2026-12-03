// Match opening is a presentation phase. Combatants stay at their true spawn
// points while these independent actors perform in the same arena coordinates.
const roundEntrance = (() => {
  const danceApproach = 1450, turnIn = 135, turnOut = 175, guardSettle = 130;
  const dancePhrases = [925, 855, 980];
  const danceFinish = danceApproach + turnIn + dancePhrases.reduce((a,b)=>a+b,0) + turnOut;
  const duration = [2520, 3250, danceFinish+guardSettle, 3660, 4010, 1720, 3580, 2790];
  const clamp = x => Math.max(0, Math.min(1,x));
  const smooth = x => {x=clamp(x);return x*x*(3-2*x)};
  const art = new Map();
  const specs = {
    cm300: [464,366,186,351], 'range-rover': [680,310,313,282],
    sprint: [280,318,140,309], 'dance-loop10': [224,320,112,309,4]
  };
  const assets = [null,'cm300','dance-loop10','range-rover','dog','sprint'];
  const suppressed = new Set();
  const controls = new Set('KeyA KeyD KeyW KeyS KeyE KeyF KeyG KeyH ArrowLeft ArrowRight ArrowUp ArrowDown KeyI KeyJ KeyK KeyL Space'.split(' '));
  let scene = null, fightStamp = 0;
  function images(selection) {
    const names = selection.map(i=>assets[i]).filter(Boolean);
    return names.map(name=>{
      if(!art.has(name)){
        const image = new Image();
        image.src = name==='dog'?'./assets/chin/dog.webp':'./assets/entrance/'+name+'.webp';
        art.set(name,image);
      }
      return art.get(name);
    });
  }
  function cancel() {
    scene=null;fightStamp=0;suppressed.clear();
    delete document.body.dataset.opening;
  }
  function start() {
    cancel();
    const actors=fighters.map(f=>{
      const visual=getFighterVisualFrame(f);
      const bounds=getPoseBounds(visual.sprite,visual.cols,visual.rows)[visual.pose];
      const standHeight=bounds.h*visual.scale;
      return {f, proxy:new Fighter(f.x,f.idx,f.face,f.player), target:f.x, height:standHeight};
    });
    scene={actors,age:0,previous:null,entryEnd:Math.max(...fighters.map(f=>duration[f.idx])),digit:0};
    running=false;keys={};jumpTap={};accumulator=0;pauseButton.hidden=true;
    document.body.dataset.opening='entry';
  }
  function sprite(name,pose,x,y,face,scale,alpha=1) {
    const [w,h,ox,oy,cols]=specs[name];
    const sx=cols ? (pose%cols)*w : pose*w, sy=cols ? Math.floor(pose/cols)*h : 0;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(face*scale,scale);
    ctx.drawImage(art.get(name),sx,sy,w,h,-ox,-oy,w,h);ctx.restore();
  }
  function body(actor,x,distance=0,alpha=1) {
    const p=actor.proxy;
    p.x=x;p.walkActive=distance>0;p.walkIntent=p.walkActive;
    p.photoWalk57={phase:motion57.wrap(distance*12/motion57.stride),settling:false};
    p.walkTime=p.photoWalk57.phase;
    ctx.save();ctx.globalAlpha*=alpha;drawGroundShadow(p);drawFighter(p);ctx.restore();
  }
  function shadow(x,y,r,alpha=.28) {
    ctx.save();ctx.fillStyle='rgba(16,13,12,'+alpha+')';ctx.beginPath();
    ctx.ellipse(x,y,r,Math.max(2,r*.042),0,0,2*Math.PI);ctx.fill();ctx.restore();
  }
  // Approximately constant speed, with a short braking section near the mark.
  function travel(t,end) {
    const u=clamp(t/end);
    return u<.8?u/.9:1-(1-u)*(1-u)/.36;
  }
  function travelPath(actor,t,end,clearance,stopOffset=0) {
    const sign=actor.f.face;
    const from=sign===1?-clearance:960+clearance, to=actor.target-sign*stopOffset;
    const x=from+(to-from)*travel(t,end);
    return {x,distance:Math.abs(x-from)};
  }
  function exhaust(actor,t,scale,offset) {
    const sign=actor.f.face;
    for(let i=0;i<17;i++){
      const emitted=(Math.floor(t/46)-i)*46, age=(t-emitted)/775;
      if(emitted<0||emitted>2170||age<0||age>=1)continue;
      const {x}=travelPath(actor,emitted,2110,185,offset);
      const dx=x-sign*(153*scale+35*age),dy=actor.f.floor-52*scale-age*25+Math.sin(emitted*.018)*age*6;
      const radius=(5+19*age)*scale;
      ctx.save();ctx.translate(dx,dy);ctx.scale(1.45,1);ctx.globalAlpha=.65*(1-age);
      const cloud=ctx.createRadialGradient(0,0,0,0,0,radius);
      cloud.addColorStop(0,'#d4cfc7');cloud.addColorStop(.48,'#bcb7adb8');cloud.addColorStop(1,'#85817d00');
      ctx.fillStyle=cloud;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
    }
  }
  function roverWheels(x,y,face,scale,distance) {
    const [,,ox,oy]=specs['range-rover'];
    ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);
    for(const [cx,cy,r] of [[162,225,46],[560,223,46]]){
      ctx.save();ctx.translate(cx-ox,cy-oy);ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.clip();
      ctx.rotate(distance/(r*scale));ctx.drawImage(art.get('range-rover'),cx-r,cy-r,2*r,2*r,-r,-r,2*r,2*r);ctx.restore();
    }
    ctx.restore();
  }
  function vehicle(actor,t) {
    const {f,height,target}=actor,car=f.idx===3;
    const stop=car?2260:2110,scale=car?height/250:height/346;
    const bikeOffset=fighters[1-f.player].idx===3?108:30;
    const nearTarget=f.face===1?target:960-target;
    const nearParking=car?Math.max(7+309*scale,Math.min(953-356*scale,nearTarget-75)):nearTarget-bikeOffset;
    const parkingSpot=f.face===1?nearParking:960-nearParking;
    const parked=travelPath(actor,t,stop,car?367:185,(target-parkingSpot)*f.face);
    const facing=f.face, floor=f.floor-(car?9:0);
    const name=car?'range-rover':'cm300',exit=t-stop;
    const standAt=car?690:590, fade=1-smooth((exit-standAt-70)/305);
    if(!car)exhaust(actor,t,scale,bikeOffset);
    if(fade>0){
      shadow(parked.x+facing*(car?8:34),floor,scale*(car?271:193),.30*fade);
      const pose=exit<90?0:exit<standAt?1:2;
      sprite(name,pose,parked.x,floor,facing,scale,fade);
      if(car&&t<stop)roverWheels(parked.x,floor,facing,scale,parked.distance);
    }
    if(exit>=standAt){
      const u=travel(exit-standAt,duration[f.idx]-stop-standAt);
      const x=parked.x+(target-parked.x)*u;
      body(actor,x,u<1?Math.abs(x-parked.x):0,clamp((exit-standAt+15)/95));
    }
  }
  function dog(actor,x,t,distance) {
    const {f}=actor, released=t>=2440;
    const dx=x+f.face*(101+Math.max(0,t-2440)*.50);
    const frame=Math.floor((distance+Math.max(0,t-2440)*.50)/20)%4;
    const y=f.floor, scale=.49, collarX=dx+f.face*29, collarY=y-32;
    if(!released){
      const handX=x+f.face*32,handY=y-actor.height*.69;
      ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(handX,handY);
      ctx.quadraticCurveTo((handX+collarX)*.5,collarY+7,collarX,collarY);
      ctx.lineWidth=3.4;ctx.strokeStyle='#332720';ctx.stroke();
      ctx.lineWidth=1.25;ctx.strokeStyle='#d9ae72';ctx.stroke();ctx.restore();
    }
    shadow(dx,y+1,34,.22);
    ctx.save();ctx.translate(dx,y);ctx.scale(f.face*scale,scale);
    ctx.drawImage(art.get('dog'),frame*224,0,224,164,-112,-155,224,164);ctx.restore();
  }
  function dancer(actor,t) {
    const {f,target}=actor,scale=actor.height/300;
    if(t<danceApproach){
      const {x,distance}=travelPath(actor,t,danceApproach,69);
      body(actor,x,distance);
      return;
    }
    if(t>=danceFinish){body(actor,target);return;}
    let beat=t-danceApproach-turnIn, pose=0;
    if(beat>=0){
      pose=11;
      for(const length of dancePhrases){
        if(beat<length){
          pose=1+Math.floor(beat*10/length);
          break;
        }
        beat-=length;
      }
    }
    shadow(target,f.floor+1,28,.27);
    sprite('dance-loop10',pose,target,f.floor,f.face,scale);
  }
  function pedestrian(actor,t) {
    const {f}=actor, idx=f.idx, walking=idx===0||idx===4;
    if(idx===huiIndex){
      const end=duration[idx]-220,step=travelPath(actor,t,end,86);
      const phase=motion57.wrap(step.distance*12/motion57.stride);
      const plant=Math.round(phase/6)*6;
      const settle=Math.min(1,Math.max(0,(t-end)/140));
      actor.proxy.huiEntrance=phase+(plant-phase)*settle;
      body(actor,step.x,t<end?step.distance:0);return;
    }
    if(idx===7){drawArnoldEntry(actor,t);return;}
    if(idx===2){dancer(actor,t);return;}
    const end=idx===4?2440:duration[idx]-(walking?0:210);
    const {x,distance}=travelPath(actor,t,end,idx===4?175:100);
    if(walking){
      body(actor,x,t<end?distance:0);
      if(idx===4)dog(actor,x,t,distance);
      return;
    }
    const fade=smooth((t-end)/210);
    if(fade<1){
      const beat=distance/55,slot=Math.floor(beat)%4;
      const arc=Math.sin(Math.PI*(beat%1))*4;
      shadow(x,f.floor+1,28,.27*(1-fade));
      sprite('sprint',slot,x,f.floor-arc,f.face,actor.height/287,1-fade);
    }
    if(fade>0)body(actor,x,0,fade);
  }
  function callout(label,phase,alpha=1) {
    ctx.save();ctx.translate(480,195);ctx.globalAlpha=alpha;
    const size=1+.16*(1-clamp(phase/.14))**2;ctx.scale(size,size);ctx.transform(1,0,-.09,1,0,0);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='1000 82px Impact,"Arial Black",sans-serif';
    ctx.strokeStyle='#211b1e';ctx.lineWidth=10;ctx.strokeText(label,3,5);
    ctx.fillStyle='#ef734e';ctx.fillText(label,3,5);
    ctx.lineWidth=4;ctx.strokeText(label,0,0);ctx.fillStyle='#fff1cc';ctx.fillText(label,0,0);ctx.restore();
  }
  function render() {
    arena();
    const {actors,age,entryEnd}=scene;
    for(const a of actors)if(a.f.idx===1||a.f.idx===3)vehicle(a,age);
    for(const a of actors)if(a.f.idx!==1&&a.f.idx!==3)pedestrian(a,age);
    hud();
    if(age>=entryEnd){
      const time=(age-entryEnd)/1000;
      callout(String(Math.max(1,3-Math.floor(time))),time%1);
    }
  }
  function frame(t) {
    if(!scene)return false;
    if(screen108!=='fight'||ended){cancel();return false}
    if(!document.hidden && scene.previous!==null){
      const dt=Math.max(0,t-scene.previous);
      // A slow first paint must not skip the approach or jump across several dance poses.
      scene.age+=scene.age<danceFinish && scene.actors.some(a=>a.f.idx===2)?Math.min(dt,48):dt;
    }
    scene.previous=document.hidden?null:t;
    const count=scene.age-scene.entryEnd;
    if(!scene.readyCall && count>=-1560 && count<=-1200)scene.readyCall=arenaAudio.ready();
    if(count>=3000){
      scene=null;delete document.body.dataset.opening;
      running=true;paused=false;keys={};jumpTap={};accumulator=0;last=t;resetRound72(t);
      pauseButton.hidden=false;fightStamp=t;arenaAudio.countdown(0);draw();return true;
    }
    if(count>=0){
      document.body.dataset.opening='countdown';
      const digit=3-Math.floor(count/1000);
      if(digit!==scene.digit){scene.digit=digit;arenaAudio.countdown(digit)}
    }
    render();return true;
  }
  function block(event) {
    if(!controls.has(event.code))return;
    if(event.type==='keyup'){
      if(!suppressed.delete(event.code))return;
    }else if(scene){suppressed.add(event.code)}
    else if(!suppressed.has(event.code)||!event.repeat){suppressed.delete(event.code);return}
    event.preventDefault();event.stopImmediatePropagation();
  }
  document.addEventListener('visibilitychange',()=>{if(scene)scene.previous=null});
  window.addEventListener('blur',()=>suppressed.clear());
  function go() {
    const t=(performance.now()-fightStamp)/1000;
    if(fightStamp&&running&&!ended&&t>=0&&t<.47)callout('FIGHT!',t,clamp((.47-t)/.15));
  }
  return {images,start,cancel,render,frame,go,block,get active(){return !!scene},
    capture187(){return {scene,goAge:fightStamp?performance.now()-fightStamp:null};},
    restore187(state,extra=0){scene=state?.scene??null;if(scene)scene.age+=extra;
      fightStamp=state?.goAge==null?0:performance.now()-state.goAge-extra;
      if(scene)document.body.dataset.opening=scene.age>=scene.entryEnd?'countdown':'entry';
      else delete document.body.dataset.opening;}
  };
})();
const frameBeforeEntrance=runRoundFrame72,drawBeforeEntrance=draw;
runRoundFrame72=function(t){if(!roundEntrance.frame(t))frameBeforeEntrance(t)};
draw=function(){if(roundEntrance.active){roundEntrance.render();return}drawBeforeEntrance();roundEntrance.go()};
const beginBeforeEntrance=begin;
begin=async function(...args){
  const previous=fighters;
  await beginBeforeEntrance(...args);
  if(ready108 && fighters!==previous && running && !ended)roundEntrance.start();
};
