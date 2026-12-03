// Figures stand at the foot of the rear mirror in the 960 × 522 arena.
const gallery = (() => {
  const atlas = new Image();
  atlas.src = './assets/gallery/spectators.webp?v=158-still';
  const gestures = new Image(), phone = new Image(), shake = new Image();
  gestures.src = './assets/gallery/gestures.webp';
  shake.src = './assets/gallery/shake.webp';
  phone.src = './assets/daimon/phone.svg';
  // Cross the centre quickly, hold each large reversal, then settle with a smaller swing.
  const shakeFrames = [3,2,1,0,0,1,2,3,4,5,6,6,5,4,3,2,1,1,2,3,4,3];
  const shakeFrameMs = 34;
  const strips = {1:[0,64],3:[64,124],4:[188,108]};
  // Phone centre relative to the spectator's feet, in the 184-pixel source scale.
  const handPath = [[62,-96],[64,-102],[64,-112],[62,-124],[57,-133],[58,-138],
                    [67,-133],[75,-121],[77,-109],[71,-100],[66,-98]];
  // The marked strip is the standing area on the floor. Height projects above it.
  const zone = {left:227, right:755};
  const heights = rosterHeight.map((_,i)=>116*portraitHeight(i));
  // Left/right of the foot pivot at arena scale, across the idle animation.
  // The cyclist's right side also covers the phone's landing and bounce.
  const extents = [[21,18],[16,18],[38,36],[48,84],[40,32],[24,23],[24,24]].map(([left,right],i)=>{
    const scale=heights[i]/[100,103,110,114,97,116,113][i];
    return [left*scale,right*scale];
  });
  const panelEdges = [185, 270, 517, 679, 802];
  let round, actors = [], time = 0, last = null;

  function newRound() {
    round = fighters;
    const resting = chars.map((_, index) => index).filter(id => !chars[id].boss && !fighters.some(f => f.idx === id));
    for (let i = resting.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [resting[i], resting[j]] = [resting[j], resting[i]];
    }
    const groupSize = Math.random() < .5 ? 2 : 3;
    const groupStart = Math.floor(Math.random() * (resting.length - groupSize + 1));
    const gaps=resting.map((id,slot)=>{
      if(!slot)return 0;
      const together=slot>groupStart && slot<groupStart+groupSize;
      return together?4+Math.random()*10:23+Math.random()*27;
    });
    const bodyWidth=resting.reduce((sum,id)=>sum+extents[id][0]+extents[id][1],0);
    const gapScale=Math.min(1,(zone.right-zone.left-bodyWidth)/Math.max(1,gaps.reduce((a,b)=>a+b,0)));
    let width = 0;
    actors = resting.map((id, slot) => {
      width += gaps[slot]*gapScale;
      const [left,right] = extents[id];
      const x = width + left;
      width = x + right;
      const foot = id<2 ? 313 : 323;
      return {
        id, x,
        y: foot + Math.random()*(id<2 ? 4 : 11),
        offset: Math.random()*6500, interval: 6900+Math.random()*2600,
      };
    });
    const start = zone.left + Math.random() * (zone.right - zone.left - width);
    actors.forEach(actor => { actor.x += start; });
    actors.sort((a,b) => a.y - b.y);
    time = 0;
    last = null;
  }

  function pose(actor, now=time) {
    const age = now + actor.offset, phase = age % actor.interval;
    let frame = 0, lift = 0, gesture = -1, phoneAge = -1;
    switch (actor.id) {
      case 0:
        if (phase < 1500) frame = phase < 180 || phase > 1290 ? 1 : 2;
        break;
      case 1:
        if (phase < shakeFrames.length * shakeFrameMs)
          gesture = shakeFrames[Math.floor(phase / shakeFrameMs)];
        break;
      case 2: {
        const hop = phase < 480 ? phase / 480 : 0;
        frame = hop ? 3 : [0,1,0,2][Math.floor(age / 170) % 4];
        lift = 9 * 4 * hop * (1-hop);
        break;
      }
      case 3:
        if (phase<2050) {
          phoneAge=phase;
          if (phase<525) gesture=Math.min(5,Math.floor(phase/86));
          else if (phase<735) gesture=6+Math.min(2,Math.floor((phase-525)/70));
          else if (phase<940) gesture=9+Math.min(1,Math.floor((phase-735)/96));
        }
        break;
      case 4:
        frame = [0,1,2,1][Math.floor(age / 175) % 4];
        if (phase<1780) {
          const reach=Math.min(1,phase/550,(1780-phase)/540);
          gesture=Math.round(10*reach*reach*(3-2*reach));
        }
        break;
      case 6: frame=phase<1150?1:0;break;
      case 5:
        if (phase < 2430) frame = [1,2,3,2][Math.floor(phase / 135) % 4];
        break;
    }
    return {frame,lift,gesture,phoneAge};
  }

  function tossedPhone(age,gesture) {
    if (age<155 || !phone.complete || !phone.naturalWidth) return;
    const release=665, impact=1200;
    let x,y,angle,opacity=1;
    if (age<release) {
      [x,y]=handPath[gesture];
      angle=-.22;
      opacity=Math.min(1,(age-155)/90);
    }else if (age<impact) {
      const u=(age-release)/(impact-release);
      x=handPath[7][0]+41*u;
      y=handPath[7][1]*(1-u*u)-10*u*(1-u);
      angle=-.22+u*4.55;
    }else{
      const u=Math.min(1,(age-impact)/265);
      x=handPath[7][0]+41+7*u;
      y=-4-7*Math.sin(u*Math.PI);
      angle=4.33+.35*u;
      opacity=Math.min(1,(2050-age)/400);
    }
    ctx.save();
    ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=opacity;
    ctx.drawImage(phone,-4.6,-8,9.2,16);
    ctx.restore();
  }

  function sprite(a,pose,x,y,h,reflected) {
    const {frame,gesture,phoneAge}=pose;
    if(a.id===huiIndex){
      ctx.save();ctx.filter=reflected?'saturate(.53) brightness(.74)':'saturate(.87) brightness(.9)';
      const name=frame?'gesture':'gallery';
      huiCell(name,x,y,1,h/huiPoses.gallery.bounds[3]);ctx.restore();return;
    }
    const row=(a.id+(reflected?6:0))*208;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(h/184,h/184);
    const sheet = a.id===1 ? shake : gestures;
    const active=gesture>=0 && sheet.complete && sheet.naturalWidth;
    const cut=active ? strips[a.id][1] : 0;
    // The hand passes in front of the phone while holding it.
    if (a.id===3 && phoneAge>=0 && phoneAge<665 && active) tossedPhone(phoneAge,gesture);
    ctx.drawImage(atlas,frame*208,row+cut,208,208-cut,-104,cut-196,208,208-cut);
    if (active) {
      const stride = a.id===1 ? 64 : 296;
      const top=strips[a.id][0]+(reflected?stride:0);
      ctx.drawImage(sheet,gesture*208,top,208,cut,-104,-196,208,cut);
    }
    if (a.id===3 && phoneAge>=665) tossedPhone(phoneAge,gesture);
    ctx.restore();
  }

  function draw() {
    if (!atlas.complete || !atlas.naturalWidth || fighters.length !== 2 || screen108 !== 'fight') return;
    if (round !== fighters) newRound();
    const now = performance.now();
    if (last !== null && !paused && !ended && !document.hidden) time += Math.min(100, now-last);
    last = now;
    const poses = actors.map(actor => pose(actor));
    ctx.save();
    ctx.beginPath();
    for (let i=1;i<panelEdges.length;i++) {
      ctx.rect(panelEdges[i-1]+1.5,158,panelEdges[i]-panelEdges[i-1]-3,131);
    }
    ctx.clip();
    ctx.globalAlpha *= .32;
    actors.forEach((a,i)=>{
      const depth = a.y - 291, x = a.x + (480-a.x) * depth / 215;
      sprite(a,poses[i],x,291-depth*.60-poses[i].lift*.88,heights[a.id]*.86,true);
    });
    ctx.restore();
    actors.forEach((a,i)=>{
      const {frame,lift} = poses[i];
      ctx.save();
      ctx.fillStyle = 'rgba(16,15,16,'+(.29-lift*.012)+')';
      ctx.beginPath();
      ctx.ellipse(a.x,a.y,heights[a.id]*(a.id===3?.39:.17),2,0,0,Math.PI*2);
      ctx.fill();
      sprite(a,poses[i],a.x,a.y-lift,heights[a.id],false);
      ctx.restore();
    });
  }
  function drawCelebration(id,ms,x,y,h) {
    const dancer = id === 2;
    const actor = {id,offset:dancer?520:0,interval:dancer?1170:2300};
    const frame = pose(actor,ms);
    const lift = frame.lift*h/184;
    ctx.save();ctx.fillStyle='rgba(20,16,18,.23)';ctx.beginPath();
    ctx.ellipse(x,y,h*.12,3,0,0,2*Math.PI);ctx.fill();ctx.restore();
    sprite(actor,frame,x,y-lift,h,false);
  }
  return {draw,drawCelebration,atlas,
    capture187(){if(round!==fighters)newRound();return {actors,time};},
    restore187(state){round=fighters;actors=state.actors;time=state.time;last=performance.now();}
  };
})();
