// The builder fills in back X, back Y and projected length relative to standing height.
const proneAnchors={"1": [0.36, 0.1962, 0.97], "2": [0.36, 0.2037, 0.97], "3": [0.36, 0.2012, 0.97], "4": [0.35, 0.1782, 0.97], "5": [0.36, 0.2014, 0.98], "6": [0.355, 0.2391, 0.98], "7": [0.36, 0.2938, 0.98]};
const proneArt=Object.fromEntries(Object.entries(proneAnchors).map(([number,anchor])=>{
  const image=new Image();
  image.src='./assets/hui/prone-'+number+'.webp';
  return [Number(number)-1,{image,anchor}];
}));
// All contact points are in the 960-wide arena, using the displayed pose.
(() => {
  const masks=new WeakMap();
  function mask(v){
    let bank=masks.get(v.sprite);
    if(!bank)masks.set(v.sprite,bank=new Map());
    const key=[v.cols,v.rows,v.pose].join(':');
    if(bank.has(key))return bank.get(key);
    const w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    const tile=document.createElement('canvas');tile.width=128;tile.height=112;
    const g=tile.getContext('2d',{willReadFrequently:true});
    g.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,0,0,128,112);
    const pixels=g.getImageData(0,0,128,112).data,outline=[];
    for(let y=0;y<112;y++){
      let left=128,right=-1;
      for(let x=0;x<128;x++)if(pixels[4*(128*y+x)+3]>140){left=Math.min(x,left);right=x;}
      if(right>=0)for(const x of [left,right])outline.push([(x+.5)*w/128,(y+.5)*h/112]);
    }
    const data={pixels,w,h,outline};
    bank.set(key,data);return data;
  }
  function nearest(f,from,to,radius){
    const v=getFighterVisualFrame(f),m=mask(v);
    const root=f.x+fighterVisualOffset(f)*f.face,base=f.floor+f.y;
    const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;
    let best=null,dist=radius*radius,along=Infinity;
    const xs=[from.x,to.x].map(x=>256+(x-root)*f.face/v.scale);
    const minX=Math.max(0,Math.floor((Math.min(...xs)-radius/v.scale)*128/m.w));
    const maxX=Math.min(127,Math.ceil((Math.max(...xs)+radius/v.scale)*128/m.w));
    for(let j=0;j<112;j++){
      const y=base+((j+.5)*m.h/112-v.baseline)*v.scale;
      if(y<Math.min(from.y,to.y)-radius||y>Math.max(from.y,to.y)+radius)continue;
      for(let i=minX;i<=maxX;i++){
        if(m.pixels[(j*128+i)*4+3]<140)continue;
        const x=root+((i+.5)*m.w/128-256)*v.scale*f.face;
        const u=len?clamp75(((x-from.x)*dx+(y-from.y)*dy)/len,0,1):0;
        const d=(x-from.x-u*dx)**2+(y-from.y-u*dy)**2;
        if(d<dist || (d===dist && u<along)){dist=d;along=u;best={x,y};}
      }
    }
    return best;
  }
  function victim(f){
    const grab=f.huiVictim;
    if(!grab)return null;
    if(grab.round===fighters && entry58(grab.owner)===grab.cast && !grab.cast.aborted &&
        grab.owner.stun<=0 && grab.owner.hitstun<=0)return grab;
    delete f.huiVictim;
    return null;
  }
  function freezePose(f){
    const v=getFighterVisualFrame(f),bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
    return {v,bounds,face:f.face,rootX:f.x,x:f.x+fighterVisualOffset(f)*f.face,y:f.floor+f.y};
  }
  function sealedPose(f){
    return f.huiSeal?.round===fighters && !victim(f) ? f.huiSeal.pose : null;
  }
  const livePicture=getFighterVisualFrame,liveOffset=fighterVisualOffset;
  getFighterVisualFrame=f=>sealedPose(f)?.v??livePicture(f);
  fighterVisualOffset=function(f){
    const pose=sealedPose(f);
    return pose?(pose.x-f.x)*pose.face:liveOffset(f);
  };
  function recoveryPose(f,crouch){
    const proxy=Object.create(f);
    Object.assign(proxy,{attack:'',at:0,huiEntrance:null,walkActive:false,guard:false,crouch,
      y:0,hitstun:0,stun:0,jumpWindup:0,land:0,knock:0});
    return freezePose(proxy);
  }
  function interrupt(f){
    f.vx=f.vy=f.knock=f.jumpWindup=f.at=0;f.attack='';f.guard=false;
    f.crouchAttack=f.airAttack=false;f.bufferedAttack='';f.input91=[];f.landing98=[];
    f.jumpBuffer98=null;f.queue90=null;
  }
  function catchTarget(f,b,cast,t){
    const hand=limb58(f);
    const contact=nearest(b,{x:hand.x-f.face*16,y:hand.y+2},hand,9);
    if(!contact || (b.x-f.x)*f.face<0)return;
    if(b.guard){if(!cast.guardSound){cast.guardSound=true;arenaAudio.guard(b);}if(cast.key==='ultimate')abortUltimate58(f,'blocked');return;}
    return battle173.offer(f,b,'catch',()=>{
const grab={owner:f,target:b,round:fighters,cast,t0:t,axis:f.face,pose:freezePose(b),
      bx:b.x,ax:f.x,ground:b.floor,contact};
    if(cast.key==='ultimate' && proneArt[b.idx]?.image.naturalWidth){
      grab.kneel=recoveryPose(b,true);
      grab.stand=recoveryPose(b,false);
    }
    b.huiVictim=cast.huiHold=grab;cast.outcome='hit';
    interrupt(b);
});
  }
  function ease(t){t=clamp75(t,0,1);return t*t*(3-2*t);}
  function groundedBack(d){
    const art=proneArt[d.target.idx];
    if(!art?.image.naturalWidth)return null;
    const [backX,backY,length]=art.anchor;
    const width=rosterStandard*rosterHeight[d.target.idx]*length;
    const height=width*art.image.naturalHeight/art.image.naturalWidth;
    const leftReach=width*(d.axis>0?backX:1-backX);
    const x=clamp75(d.ax+d.axis*53,4+leftReach,956-width+leftReach);
    return {image:art.image,width,height,backX,x,y:d.ground-height*(1-backY)};
  }
  function standUp(d,back,t,up){
    const age=t-up,progress=ease(age/14);
    const pose=age<=9?d.kneel:d.stand,v=pose.v,b=pose.bounds;
    const ox=b.x+b.w*.5,oy=b.y+b.h;
    const angle=-d.axis*(age<=9?.80*(1-ease(age/10)):.12*(1-progress));
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const outline=mask(v).outline.map(([x,y])=>{
      const dx=(x-ox)*pose.face*v.scale,dy=(y-oy)*v.scale;
      return [dx*cos-dy*sin,dx*sin+dy*cos];
    });
    const offset=(ox-256)*pose.face*v.scale;
    const start=back.x+d.axis*back.width*.19;
    const end=clamp75(d.ax+d.axis*((d.owner.c.bulk+d.target.c.bulk)*39+7),55,905)+offset;
    const cx=clamp75(start+(end-start)*progress,4-Math.min(...outline.map(p=>p[0])),956-Math.max(...outline.map(p=>p[0])));
    return {cx,cy:d.ground-Math.max(...outline.map(p=>p[1])),angle,localX:ox,localY:oy,
      picture:pose,releaseOffset:offset,contactY:back.y};
  }
  function choreography(d){
    const f=d.owner,t=f.total-f.at,ult=d.cast.key==='ultimate',v=d.pose.v,b=d.pose.bounds;
    const down=ult?23:19,up=ult?huiMoves.landings.at(-1).impact+8:24;
    const fall=ease((t-d.t0)/Math.max(1,down-d.t0)),rise=ease((t-up)/(ult?14:10));
    const tilt=fall*(1-rise);
    const back=ult?groundedBack(d):null;
    if(back && t>=down && t<=up){
      return {cx:back.x,contactY:back.y,releaseOffset:0,back};
    }
    if(back && t>up && d.kneel)return standUp(d,back,t,up);
    const angle=d.axis*(ult?-Math.PI/2:-1.37)*tilt;
    const localX=b.x+b.w*.5,localY=b.y+b.h*.53;
    const rootX=d.pose.x+(localX-256)*d.pose.face*v.scale;
    const rootY=d.pose.y+(localY-v.baseline)*v.scale;
    const c=Math.cos(angle),s=Math.sin(angle);
    const edges=mask(v).outline.map(([x,y])=>{
      const dx=(x-localX)*d.pose.face*v.scale,dy=(y-localY)*v.scale;
      return [dx*c-dy*s,dx*s+dy*c];
    });
    const endX=clamp75(d.ax+d.axis*((f.c.bulk+d.target.c.bulk)*39+7),55,905);
    const offset=(localX-256)*d.pose.face*v.scale;
    const landingX=back?.x??(d.ax+d.axis*(ult?53:75));
    const desired=rootX+(landingX-rootX)*fall;
    const cx=clamp75(desired+(endX+offset-desired)*rise,
      4-Math.min(...edges.map(p=>p[0])),956-Math.max(...edges.map(p=>p[0])));
    const cy=rootY+(d.ground-Math.max(...edges.map(p=>p[1]))-rootY)*tilt;
    const torso=edges.filter(p=>Math.abs(p[0])<9);
    const contactY=cy+(torso.length?Math.min(...torso.map(p=>p[1])):0);
    return {cx,cy,angle,localX,localY,tilt,contactY,releaseOffset:offset*(1-tilt)};
  }
  function tongue(f,t){
    const mouth=core58.worldTip({tip:huiPoses.tongue.tip},f,huiScale);
    const length=huiMoves.tongueLength(t), sag=length*.052;
    return {mouth,tip:{x:mouth.x+f.face*length,y:mouth.y+length*.20},length,sag};
  }
  const beforeStart=Fighter.prototype.startAttack;
  Fighter.prototype.startAttack=function(...args){
    if(victim(this)||this.huiSeal?.round===fighters)return;
    return beforeStart.apply(this,args);
  };
  const beforeUpdate=Fighter.prototype.update;
  Fighter.prototype.update=function(dt,b,player){
    if(victim(this)||this.huiSeal?.round===fighters){
      this.vx=this.vy=this.knock=0;
      this.stun=Math.max(0,this.stun-1);this.hitstun=Math.max(0,this.hitstun-1);this.cool=Math.max(0,this.cool-1);
      return;
    }
    return beforeUpdate.call(this,dt,b,player);
  };
  const beforeSpacing=resolveSpacing;
  resolveSpacing=function(a,b){
    const hold=victim(a)||victim(b);
    if(hold){
      const p=choreography(hold);hold.target.x=clamp75(p.cx-p.releaseOffset,55,905);
      hold.target.face=hold.pose.face;hold.owner.face=hold.axis;
      hold.target.y=0;hold.target.vx=hold.target.vy=hold.target.knock=0;return;
    }
    const result=beforeSpacing(a,b);
    if(!a.huiSeal&&!b.huiSeal)return result;
    for(const [target,other] of [[a,b],[b,a]]){
      const pose=sealedPose(target);
      if(!pose)continue;
      // Redirect contact separation to the mobile fighter. Preserve the exact
      // world-space silhouette used for the next punch or kick.
      other.x=clamp75(other.x-(target.x-pose.rootX),55,905);
      target.x=pose.rootX;target.face=pose.face;target.y=pose.y-target.floor;
      target.knock=target.vx=target.vy=0;
    }
    return result;
  };
  const beforeCheck=Fighter.prototype.hitCheck;
  Fighter.prototype.hitCheck=function(b){
    if(victim(this)||this.huiSeal?.round===fighters)return;
    const f=this,cast=entry58(f),m=move66(f);
    if(f.idx!==huiIndex||!cast||!['hui-seat','hui-lock','hui-tongue'].includes(m?.kind))return beforeCheck.call(f,b);
    if(cast.aborted||f.stun>0||f.hitstun>0||f.hp<=0||b.hp<=0)return;
    const t=f.total-f.at,hold=cast.huiHold;
    if(m.kind!=='hui-tongue' && !hold){
      if(t>=3&&t<17)catchTarget(f,b,cast,t);
      if(t>=17 && m.kind==='hui-seat')abortUltimate58(f,'whiff');
      return;
    }
    const e=f.hitTimeline.find(h=>!h.connected&&t>=h.start&&t<h.end);
    if(!e)return;
    const packet=attackPacket58(f,e);
    if(m.kind==='hui-tongue'){
      const path=tongue(f,t),prior=tongue(f,Math.max(9,t-1));
      const p=nearest(b,prior.tip,path.tip,5);
      if(!p || (b.x-f.x)*f.face<=0)return;
      const blocked=GuardCore59.canBlock(f,b,{low:false,overhead:false});
      const picture=freezePose(b),delayed=Math.round(packet.base90??packet.damage);
      if(!blocked){packet.base90=packet.damage=0;packet.launch=0;}
      return battle173.offer(f,b,'strike',()=>{
if(!blocked&&!battle173.controlsAllowed(f)){packet.base90=packet.damage=delayed;}
      connect58(f,b,packet,p);
      if(e.connected&&!blocked&&battle173.controlsAllowed(f)){
        huiMoves.seal(b,fighters,elapsed,delayed,picture);
        interrupt(b);b.knock=0;
      }
});
      return;
    }
    if(victim(b)!==hold)return;
    const p=choreography(hold);
    if(m.kind==='hui-seat' && (huiMoves.seatHeight(t)>0||huiMoves.landings[e.beat]?.impact!==e.start))return;
    return battle173.offer(f,b,'strike',()=>{
connect58(f,b,packet,{x:p.cx,y:p.contactY});
    if(e.connected){b.knock=0;cast.huiImpact={x:p.cx,y:p.contactY,t,size:e.finisher?104:65};}
});
  };
  const beforePresentation=advancePresentation;
  advancePresentation=function(){
    const r=beforePresentation();
    for(const f of fighters)if(f.huiSeal)huiMoves.advanceSeal(f,fighters,elapsed);
    return r;
  };
  function drawPose(d,x,y,ox,oy,angle,tint){
    const v=d.v,w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d.face*v.scale,v.scale);
    if(tint){
      const key=tint==='red'?'#e54d59':'#41a783';
      const cached=mask(v);
      if(!cached[key]){
        const tile=document.createElement('canvas');tile.width=w;tile.height=h;
        const g=tile.getContext('2d');
        g.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,0,0,w,h);
        g.globalCompositeOperation='source-atop';g.globalAlpha=.58;g.fillStyle=key;g.fillRect(0,0,w,h);
        cached[key]=tile;
      }
      ctx.drawImage(cached[key],-ox,-oy);
    }else ctx.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,-ox,-oy,w,h);
    ctx.restore();
  }
  const beforeDraw=drawFighter;
  drawFighter=function(f){
    if(victim(f))return;
    const seal=f.huiSeal;
    if(seal?.round===fighters){
      const d=seal.pose;drawPose(d,d.x,d.y,256,d.v.baseline,0,Math.floor((seal.until-elapsed)/12)%2?'red':'green');return;
    }
    const d=entry58(f)?.huiHold;
    if(!d||victim(d.target)!==d)return beforeDraw(f);
    const p=choreography(d);
    if(p.back){
      const back=p.back;
      ctx.save();ctx.translate(back.x,d.ground);ctx.scale(d.axis,1);
      ctx.drawImage(back.image,-back.width*back.backX,-back.height,back.width,back.height);
      ctx.restore();
    }else drawPose(p.picture||d.pose,p.cx,p.cy,p.localX,p.localY,p.angle);
    const t=f.total-f.at;
    ctx.save();
    if(d.cast.key==='ultimate'){
      const seat=huiPoses.seat,offset=(seat.tip[0]-256)*huiScale*f.face;
      const weight=ease((t-16)/16)*(1-ease((t-huiMoves.landings.at(-1).impact-6)/14));
      const rise=huiMoves.seatHeight(t);
      ctx.translate((p.cx-f.x-offset)*weight,((p.contactY+2-f.floor)-(seat.tip[1]-372)*huiScale)*weight-rise);
    }
    beforeDraw(f);ctx.restore();
  };
  const beforePlan=effectPlan60,beforeCharge=charge67,beforeTrail=trail67;
  const own=f=>f.idx===huiIndex;
  effectPlan60=f=>own(f)?null:beforePlan(f);
  charge67=f=>own(f)?null:beforeCharge(f);trail67=f=>own(f)?null:beforeTrail(f);
  const beforeImpact=impact75;
  impact75=(r,layer)=>r.actor===huiIndex?null:beforeImpact(r,layer);
  function burst(p,size,age){
    if(age<0||age>=13 || !daimonArt.contact.naturalWidth)return;
    ctx.save();ctx.globalAlpha=Math.min(1,(13-age)/5);
    const k=Math.min(5,Math.floor(age/2));
    ctx.drawImage(daimonArt.contact,k*88,0,88,88,p.x-size/2,p.y-size*.45,size,size*.9);ctx.restore();
  }
  // Draw in shoe-local coordinates so the leading edge stays on the raised sole
  // in either facing direction, including during hitstop and in the corner.
  const slideStroke=new Path2D('M 0 0 Q -23 8 -97 1 Q -70 9 -36 10 L -51 12 Q -16 13 0 4 Z');
  const slideCore=new Path2D('M -3 2 Q -32 8 -77 5 Q -30 12 -3 4 Z');
  const riseStroke=new Path2D('M 0 0 Q -8 35 -57 78 Q -27 65 -10 43 L -18 58 Q -1 40 0 0 Z');
  const riseCore=new Path2D('M -2 9 Q -16 48 -46 70 Q -18 56 -2 17 Z');
  function kickTrail(f,m,t){
    const e=m.events[0],slide=m.kind==='hui-slide';
    const age=t-e.start;
    if(slide && age>=-3 && t<e.end+5){
      // The debris is left at floor height behind the supporting hand.
      ctx.save();
      ctx.translate(f.x-6*f.face,f.floor-1);ctx.scale(f.face,1);
      ctx.globalAlpha*=Math.min(1,(age+4)/4,(e.end+5-t)/6);
      const u=Math.max(0,age+2);
      for(let j=0;j<4;j++){
        const q=(u+3*j)%13/13;
        ctx.fillStyle=j%2?'#cfabc8':'#f7e7ce';
        ctx.beginPath();ctx.moveTo(-8-49*q,-2-12*Math.sin(q*Math.PI));
        ctx.lineTo(-18-58*q,-1-9*Math.sin(q*Math.PI));
        ctx.lineTo(-11-48*q,-1-7*Math.sin(q*Math.PI));ctx.closePath();ctx.fill();
      }
      ctx.restore();
    }
    if(age<0 || t>=e.end)return;
    const shoe=limb58(f);
    const growth=.54+.46*ease((age+1)/5);
    ctx.save();ctx.translate(shoe.x,shoe.y);ctx.scale(f.face*growth,growth);
    ctx.globalAlpha*=Math.min(1,(e.end-t+1)/4);
    const outline=slide?slideStroke:riseStroke;
    ctx.lineJoin='round';ctx.strokeStyle='#512f53';ctx.lineWidth=2.6;ctx.stroke(outline);
    ctx.fillStyle=slide?'#ce8dad':'#af8de0';ctx.fill(outline);
    ctx.fillStyle='#fff0d7';ctx.fill(slide?slideCore:riseCore);
    if(!slide){
      ctx.strokeStyle='#e9c5e4';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(-10,8);ctx.quadraticCurveTo(-19,38,-39,52);ctx.stroke();
    }
    ctx.restore();
  }
  function kickContact(record){
    const e=record.effect,age=Math.max(0,clock75-record.born);
    if(age>=12)return;
    if(e.blocked){
      ctx.save();ctx.translate(e.x,e.y);ctx.scale(record.face,1);
      ctx.globalAlpha*=1-age/12;ctx.lineWidth=3;ctx.strokeStyle='#d4f1ff';
      ctx.beginPath();ctx.ellipse(2,0,8+age,16+age,-.12,-1.35,1.35);ctx.stroke();ctx.restore();
      return;
    }
    const slide=record.key==='special-front-kick';
    ctx.save();ctx.translate(e.x,e.y);ctx.scale(record.face,1);
    ctx.rotate(slide?-.12:-.98);ctx.scale(1.18,.75);
    burst({x:0,y:0},slide?76:94,age);ctx.restore();
  }
  const beforeFx=drawHitEffects;
  drawHitEffects=function(){
    beforeFx();
    for(const f of fighters){
      if(f.huiSeal?.round===fighters){
        const d=f.huiSeal.pose,x=d.x+(d.bounds.x+d.bounds.w/2-256)*d.v.scale*d.face;
        const y=d.y+(d.bounds.y+d.bounds.h*.50-d.v.baseline)*d.v.scale;
        ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
        ctx.font='900 46px KaiTi,serif';ctx.lineWidth=6;ctx.strokeStyle='#38233c';ctx.fillStyle='#fff1bf';
        ctx.strokeText('定',x,y);ctx.fillText('定',x,y);ctx.restore();
      }
      const m=move66(f),cast=entry58(f);if(!own(f)||!m||cast.aborted)continue;
      const t=f.total-f.at;
      if(m.kind==='hui-tongue'){
        const {mouth,tip,length,sag}=tongue(f,t);if(length<1)continue;
        ctx.save();ctx.lineCap='round';
        for(const [colour,width] of [['#612e49',8],['#e67593',5],['#ffc0c2',1.3]]){
          ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(mouth.x,mouth.y);
          ctx.quadraticCurveTo((mouth.x+tip.x)/2,(mouth.y+tip.y)/2+sag,tip.x,tip.y);ctx.stroke();
        }
        ctx.restore();
      }
      if(cast.huiImpact)burst(cast.huiImpact,cast.huiImpact.size,t-cast.huiImpact.t);
      if(m.kind==='hui-slide'||m.kind==='hui-arrow')kickTrail(f,m,t);
    }
    for(const record of impacts75)
      if(record.actor===huiIndex && ['special-front-kick','special-kick'].includes(record.key))kickContact(record);
  };
})();
