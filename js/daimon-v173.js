// Fighter 4's throws and phone share the same stage coordinates as their contact tests.
const daimonArt = {};
for (const [key,file] of Object.entries({poses:'poses.webp',shock:'shock.webp',contact:'contact.webp',phone:'phone.svg'})) {
  daimonArt[key]=new Image();
  daimonArt[key].src='./assets/daimon/'+file;
}
(() => {
  const actor=3, roster=ROSTER63[actor], first=roster.frames.length;
  const poses=daimonTips.map((tip,i)=>{
    const id=first+i;
    roster.frames[id]={tip,source_pose:id,key:i===4?'kick':'punch'};
    return id;
  });
  const [ground,reach,lift,slam,reap,hop,catchHigh,release,reachUp]=poses;
  function move(key,label,kind,frames,options={}) {
    const m=makeMove66(label,'daimon-'+kind,frames,{...options,daimon:true});
    MOVE66[actor][key]=roster.actions[key]=m;
    if(KEYS69.includes(key))N69[actor][key]=m;
    return m;
  }
  const quake=move('special-punch','地雷震','quake',[
    [0,3],[reachUp,2],[catchHigh,3],[release,3],[lift,3],[slam,4],[ground,13,hit66(1,{low:true,stop71:6})],
    [slam,4],[reach,4],[0,5]
  ]);
  const overhead=move('special-back-punch','天地返','overhead',[
    [0,3],[reach,7],[reachUp,4],[catchHigh,4],[release,5],[lift,4],[release,3],[reach,2],[slam,3],
    [ground,8,hit66(1,{stop71:8})],[slam,4],[reach,4],[0,6]
  ],{new69:true,damage69:132,grip:[3,13],stepIn:28,highGrip:true});
  const sweep=move('special-front-kick','超大外刈','reap',[
    [0,3],[reach,7],[reap,8],[slam,3],[ground,7,hit66(1,{stop71:6})],[slam,4],[reach,4],[0,5]
  ],{new69:true,damage69:108,grip:[3,13],stepIn:24});
  const air=move('special-kick','出云投','air',[
    [0,3],[reachUp,3],[catchHigh,7],[release,4],[lift,3],[release,3],[reach,2],[slam,3],
    [ground,8,hit66(1,{stop71:7})],[slam,4],[reach,3],[0,6]
  ],{grip:[3,17],stepIn:23,highGrip:true});
  // Each beat is a separate descent. The final bounce gets a longer wind-up.
  const launch=39, firstSmash=58;
  const periods=[13,12,13,11,12,11,12,14,21], beats=[firstSmash];
  const phoneFrames=[[0,3],[13,3],[hop,12],[13,4],[reach,3],[reachUp,3],[catchHigh,4],
    [lift,7],[release,6],[catchHigh,4],[reach,4],[0,firstSmash-53]];
  for(let i=0;i<10;i++){
    phoneFrames.push([0,3,hit66(i===9?.24:i===0?.12:.08,{stop71:i===9?9:i===0?5:2})]);
    if(i<9){phoneFrames.push([0,periods[i]-3]);beats.push(beats[i]+periods[i]);}
  }
  phoneFrames.push([reach,4],[0,10]);
  const phone=move('ultimate','想扔就扔','phone',phoneFrames,{
    height:[[0,0],[5,0],[12,-41],[21,0]],arc70:[5,12,21,41],confirm:true
  });
  chars[actor].move='下前拳 地雷震 · 下后拳 天地返（高位投） · 下前腿 超大外刈（可抓蹲姿） · 下后腿 出云投（抓站立、对空，可蹲避） ｜ 终极：想扔就扔';
  chars[actor].special=phone.label;
  superMoves.flex.punch.name=quake.label;
  superMoves.flex.kick.name=air.label;
  superMoves.flex.both.name=phone.label;

  // Only Izumo's opening changes with the target's stance. Use the same
  // registered whole-body frame for the picture, palms and carried target.
  function gripFrame(cast,frame,t){
    if(cast?.seekFrame==null || t<3 || t>=17)return frame;
    if(!cast.bind)return cast.seekFrame;
    const ladder=[reach,reachUp,catchHigh,release];
    const advance=Math.max(0,Math.floor((t-cast.bind.t0)/3));
    return ladder[Math.min(3,ladder.indexOf(cast.seekFrame)+advance)];
  }
  const visualBefore=getFighterVisualFrame;
  getFighterVisualFrame=function(f){
    const v=f.idx===actor && move66(f)?.daimon && f.hitstun<=0 ? visual58(f):null;
    if(v?.pose>=first && daimonArt.poses.naturalWidth){
      const frame=gripFrame(entry58(f),v.pose,f.total-f.at);
      return {...v,sprite:daimonArt.poses,cols:3,rows:3,pose:frame-first,baseline:372,
        scale:.75*f.c.height*BODY_NORMAL66[actor]};
    }
    return visualBefore(f);
  };
  const held=new WeakMap();
  // Restore throw bindings after an authoritative presentation snapshot.
  window.daimonView187=()=>{
    for(const f of fighters)held.delete(f);
    for(const owner of fighters){
      const bind=entry58(owner)?.bind;
      if(bind?.target)held.set(bind.target,bind);
    }
  };
  function holder(target){
    const bind=held.get(target);
    if(!bind)return null;
    if(entry58(bind.owner)===bind.cast && !bind.cast.aborted && bind.owner.hp>0 &&
       bind.owner.hitstun<=0 && bind.owner.stun<=0 && target.hp>0 && !ended)return bind;
    held.delete(target);
    return null;
  }
  const startBefore=Fighter.prototype.startAttack;
  Fighter.prototype.startAttack=function(type,force=false){
    if(holder(this))return;
    const previous=entry58(this);
    const result=startBefore.call(this,type,force);
    const cast=entry58(this);
    if(cast!==previous && move66(this)===phone){
      const gap=Math.abs(this.x-fighters[1-this.player].x);
      cast.phone={face:this.face,retreat:gap<=128?0:Math.min(this.face>0?this.x-55:905-this.x,79),applied:0};
      if(gap<=128){this.at-=22;this.cool-=22;}
    }
    return result;
  };
  const updateBefore=Fighter.prototype.update;
  Fighter.prototype.update=function(dt,other,player){
    if(holder(this)){
      // Recovery runs during the get-up, even though the throw controls position.
      this.stun=Math.max(0,this.stun-1);this.hitstun=Math.max(0,this.hitstun-1);
      this.cool=Math.max(0,this.cool-1);
      return;
    }
    const result=updateBefore.call(this,dt,other,player);
    const cast=entry58(this),p=cast?.phone,m=move66(this);
    if(m?.grip && !cast.aborted && !cast.bind && !cast.missedGrip && this.hitstun<=0 && this.stun<=0){
      const t=this.total-this.at;
      const reach=sample70([[0,0],[7,m.stepIn]],t);
      const room=Math.max(0,(other.x-this.x)*this.face-70);
      this.x=clamp75(this.x+this.face*Math.min(room,reach-(cast.stepIn??0)),55,905);
      cast.stepIn=reach;
    }
    if(m?.grip && !cast.bind && !cast.missedGrip && this.total-this.at>=m.grip[1]){
      cast.missedGrip=true;
      if(cast.duckedTarget && this.stun<=0 && this.hitstun<=0 && !cast.aborted){
        cast.duckedTarget.duckMissDaimon=clock75;
      }
      this.at=this.cool=m.frames.at(-2).duration+m.frames.at(-1).duration;
    }
    if(p&&!cast.aborted && this.hitstun<=0 && this.stun<=0){
      const t=this.total-this.at,dist=sample70([[5,0],[21,p.retreat]],t);
      this.x=clamp75(this.x-p.face*(dist-p.applied),55,905);
      p.applied=dist;

    }
    return result;
  };

  // Store the defender's own whole-body registration. Rotate around a point on
  // the torso; all characters keep their normal head and body scale.
  function palm(f,pose,far){
    const index=pose-first;
    return core58.worldTip({tip:far?daimonSupports[index]:daimonTips[index]},f,.75*f.c.height*BODY_NORMAL66[actor]);
  }
  function takeHold(f,b,cast,t) {
    const v=getFighterVisualFrame(b);
    const bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
    if(!bounds?.h)return;
    const root=b.x+fighterVisualOffset(b)*b.face;
    const m=move66(f),airborne=m===air && b.y<-.5;
    const pose=gripFrame(cast,visual58(f).pose,t);
    let pixel,farPalm,nearest=airborne?18:20;
    const ducked=m.highGrip && b.crouch && b.y===0;
    const edge=root+(bounds.x-256)*b.face*v.scale,end=edge+bounds.w*b.face*v.scale;
    // Search each open palm against the actual shirt. An airborne catch can
    // also take the thigh as the jumper passes above the hands.
    for(const far of [false,true]){
      const hand=palm(f,pose,far);
      if(ducked){
        if(hand.x>=Math.min(edge,end)-nearest && hand.x<=Math.max(edge,end)+nearest)cast.duckedTarget=b;
        continue;
      }
      const point=nearestBodyPoint(b,v,hand,bounds,.12,airborne?.91:.75);
      if(!point)continue;
      const dist=Math.hypot(point.x-hand.x,point.y-hand.y);
      if(dist<=nearest){pixel=point;farPalm=far;nearest=dist;}
    }
    if(!pixel || !battle173.canThrow(f,b,m))return;
    return battle173.offer(f,b,'throw',()=>{
const gripX=256+(pixel.x-root)*b.face/v.scale,gripY=v.baseline+(pixel.y-b.floor-b.y)/v.scale;
    const bind={owner:f,target:b,cast,pose:v,face:b.face,axis:f.face,gripX,gripY,bounds,
      x0:pixel.x,y0:pixel.y,t0:t,farPalm};
    if(m===overhead || m===sweep){
      const low=m===sweep;
      const probe=low?{x:f.x,y:b.floor+b.y-18}:
        {x:root+f.face*40,y:b.floor+b.y+(bounds.y+.28*bounds.h-v.baseline)*v.scale};
      const anchor=nearestBodyPoint(b,v,probe,bounds,low?.83:.24,low?.96:.36);
      if(anchor)bind.trailAnchor=[anchor.x-pixel.x,anchor.y-pixel.y];
    }
    cast.bind=bind;held.set(b,bind);
    b.duckMissDaimon=null;
    b.attack='';b.at=b.jumpWindup=0;b.input91=[];b.bufferedAttack='';b.guard=false;
    b.vx=b.vy=b.knock=0;
    return bind;
});
  }
  function throwPicture(f,b,d,t){
    const m=move66(f),impact=m.events[0].start;
    const low=m===sweep,letGo=low?17:m===air?19:26;
    const palmAt=tick=>{
      const part=m.frames[core58.frameAt(m,tick)];
      const frame=gripFrame(d.cast,part.frame,tick);
      const near=daimonTips[frame-first],far=daimonSupports[frame-first];
      const tip=(d.farPalm?far:near).slice();
      if(frame===lift){
        // The torso spans the two supporting palms; keep room for the far
        // palm under the hips instead of balancing the entire body on one hand.
        for(let k=0;k<2;k++)tip[k]+=((far[k]+near[k])/2-tip[k])*.46;
      }
      return core58.worldTip({tip},f,.75*f.c.height*BODY_NORMAL66[actor]);
    };
    const hand=palmAt(Math.min(t,letGo));
    const landX=clamp75(low?hand.x+d.axis*28:f.x+d.axis*122,68,892);
    const press=clamp75((t-d.t0)/3,0,1);
    let x=d.x0+(hand.x-d.x0)*press,y=d.y0+(hand.y-d.y0)*press;
    const endAngle=low?1.73:-2.01;
    const angle=sample70([[d.t0,0],[letGo,low?.72:-1.23],[impact,endAngle],
      [impact+6,low?1.51:-1.59],[m.duration-2,0]],t)*d.axis;
    // The real outline at this angle determines the floor under the body.
    const pts=d.outline??=bodyOutline(d);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    let bottom=-Infinity,contactOffset=0,left=Infinity,right=-Infinity;
    for(const [dx,dy] of pts){
      const edge=dx*sin+dy*cos,side=dx*cos-dy*sin;
      if(edge>bottom){bottom=edge;contactOffset=side;}
      left=Math.min(left,side);right=Math.max(right,side);
    }
    if(t>letGo){
      const u=clamp75((t-letGo)/(impact-letGo),0,1);
      x=hand.x+(landX-hand.x)*u;
      y=hand.y+(b.floor-bottom-hand.y)*u*u;
    }
    x=clamp75(x,4-left,canvas.width-4-right);
    const cy=Math.min(y,b.floor-bottom);
    return {x,y:cy,angle,contactX:x+contactOffset,soleY:cy+bottom};
  }
  function bodyOutline(d){
    const {pose:v}=d,w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    const probe=document.createElement('canvas');
    probe.width=96;probe.height=84;
    const c=probe.getContext('2d',{willReadFrequently:true});
    c.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,0,0,96,84);
    const pix=c.getImageData(0,0,96,84).data,out=[];
    for(let row=0;row<84;row++){
      let left=96,right=-1;
      for(let x=0;x<96;x++)if(pix[4*(96*row+x)+3]>110){left=Math.min(left,x);right=x;}
      if(right>=0)for(const x of [left,right])out.push([((x+.5)*w/96-d.gripX)*v.scale*d.face,
        ((row+.5)*h/84-d.gripY)*v.scale]);
    }
    return out;
  }
  const spacingBefore=resolveSpacing;
  resolveSpacing=function(a,b){
    const victim=holder(a)?a:holder(b)?b:null;
    if(!victim)return spacingBefore(a,b);
    const d=holder(victim),f=d.owner;
    const p=throwPicture(f,victim,d,f.total-f.at);
    const t=f.total-f.at,m=move66(f);
    const settle=clamp75((t-m.events[0].start-6)/Math.max(1,m.duration-m.events[0].start-8),0,1);
    victim.x=clamp75(p.x-settle*(d.gripX-256)*d.pose.scale*d.face,55,905);
    victim.y=Math.min(0,p.soleY-victim.floor);
    victim.vx=victim.vy=victim.knock=0;victim.face=d.face;f.face=d.axis;
  };
  const drawBefore=drawFighter;
  drawFighter=function(f){
    const d=holder(f);
    const landed=d?null:f.daimonLanding;
    if(landed && f.hp<=0){
      drawHeldPose(landed.pose,landed.picture);
      return;
    }
    if(d)return; // The thrower composites the pair in the same order on both sides.
    drawBefore(f);
    const bind=entry58(f)?.bind;
    if(!bind || holder(bind.target)!==bind)return;
    const t=f.total-f.at;
    drawHeldPose(bind,throwPicture(f,bind.target,bind,t));
    const v=getFighterVisualFrame(f),polygon=v.sprite===daimonArt.poses && daimonForearms[v.pose];
    if(!polygon)return;
    ctx.save();ctx.translate(f.x+fighterVisualOffset(f)*f.face,f.floor+f.y);
    ctx.scale(f.face*v.scale,v.scale);ctx.translate(-256,-v.baseline);
    ctx.beginPath();polygon.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.clip();
    ctx.drawImage(v.sprite,v.pose%3*512,Math.floor(v.pose/3)*448,512,448,0,0,512,448);
    ctx.restore();
  };
  function drawHeldPose(d,p){
    const v=d.pose;
    const w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(d.face,1);
    ctx.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,
      -d.gripX*v.scale,-d.gripY*v.scale,w*v.scale,h*v.scale);
    ctx.restore();
  }

  const phoneW=75,phoneH=126;
  function heldPhone(f){
    const i=visual58(f).pose-first,near=daimonTips[i],far=daimonSupports[i];
    const tip=[(near[0]+far[0])/2,(near[1]+far[1])/2];
    const palm=core58.worldTip({tip},f,.75*f.c.height*BODY_NORMAL66[actor]);
    const angle=.14*entry58(f).phone.face;
    return {x:palm.x+Math.sin(angle)*59,y:palm.y-Math.cos(angle)*59,angle};
  }
  function handset(f,t,p=entry58(f).phone){
    const face=p.face;
    if(t<24 || t>beats.at(-1)+11)return null;
    if(t<launch || !p.flight){
      return {...heldPhone(f),alpha:clamp75((t-24)/5,0,1)};
    }
    const q=p.flight;
    let x,y,tilt;
    if(t<=firstSmash){
      const u=clamp75((t-launch)/(firstSmash-launch),0,1);
      x=q.sx+(q.x-q.sx)*u;
      y=q.sy+(q.y-phoneH*.50-q.sy)*u-40*4*u*(1-u);
      tilt=(.14+.22*u)*face;
    }else{
      const i=beats.findIndex(n=>n>=t);
      if(i<0){
        const tail=t-beats.at(-1);
        return {x:q.x+face*tail*2,y:q.y-phoneH*.5-tail*1.7,angle:.36*face,alpha:1-tail/12};
      }
      const u=(t-beats[i-1])/(beats[i]-beats[i-1]),arc=4*u*(1-u);
      const side=i%2?1:-1;
      x=q.x+side*face*(i===9?28:17)*arc;
      y=q.y-phoneH*.50-(i===9?89:43+(i%3)*8)*arc;
      tilt=(.36*side*(1-2*u)+side*.41*arc)*face;
    }
    return {x,y,angle:tilt,alpha:1};
  }
  // Sample the physical lower edge of the rotated backplate on the downbeat.
  const bodyMasks=new WeakMap();
  function coversPoint(f,v,x,y){
    const w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    const key=[v.cols,v.rows,v.pose].join('/');
    let masks=bodyMasks.get(v.sprite);
    if(!masks){masks=new Map();bodyMasks.set(v.sprite,masks);}
    if(!masks.has(key)){
      const tile=document.createElement('canvas');tile.width=96;tile.height=84;
      const c=tile.getContext('2d',{willReadFrequently:true});
      c.drawImage(v.sprite,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,0,0,96,84);
      masks.set(key,c.getImageData(0,0,96,84).data);
    }
    const ix=Math.floor((256+((x-f.x)*f.face-fighterVisualOffset(f))/v.scale)*96/w);
    const iy=Math.floor((v.baseline+(y-f.floor-f.y)/v.scale)*84/h);
    return ix>=0 && ix<96 && iy>=0 && iy<84 && masks.get(key)[4*(96*iy+ix)+3]>96;
  }
  function nearestBodyPoint(f,v,point,bounds,top,bottom,minX=-Infinity,maxX=Infinity){
    const root=f.x+fighterVisualOffset(f)*f.face,base=f.floor+f.y;
    const w=spriteWidth(v.sprite)/v.cols,h=spriteHeight(v.sprite)/v.rows;
    coversPoint(f,v,point.x,point.y); // Populate the shared silhouette cache once per pose.
    const pixels=bodyMasks.get(v.sprite).get([v.cols,v.rows,v.pose].join('/'));
    const a=Math.max(0,Math.floor((bounds.y+top*bounds.h)*84/h));
    const end=Math.min(83,Math.ceil((bounds.y+bottom*bounds.h)*84/h));
    let best=null,min=Infinity;
    for(let j=a;j<=end;j++){
      const y=base+((j+.5)*h/84-v.baseline)*v.scale;
      if((y-point.y)**2>min)continue;
      for(let i=0;i<96;i++){
        if(pixels[4*(j*96+i)+3]<128)continue;
        const x=root+((i+.5)*w/96-256)*v.scale*f.face;
        if(x<minX || x>maxX)continue;
        const dist=(x-point.x)**2+(y-point.y)**2;
        if(dist<min){min=dist;best={x,y};}
      }
    }
    return best;
  }
    function releasePhone(f,b,cast,t) {
    const phoneState=cast.phone;
    const packets=f.hitTimeline.map(e=>({...attackPacket58(f,e),projectile:true}));
    let age=t-1, firstHit=false, done=false, at=null;
    battle173.fly(f,()=>{
      age++;
      at=handset(f,age,phoneState);
      if(done || !at || b.hp<=0)return false;
      const index=packets.findIndex(({event:e})=>!e.connected && age>=e.start && age<e.end);
      if(index<0)return age<packets[0].event.end || firstHit;
      if(index && !firstHit)return false;
      const packet=packets[index],point=phoneContact(at,core58.hurtBox(b),b);
      if(point)battle173.offer(f,b,'object',()=>{
        connect58(f,b,packet,point);
        if(!packet.event.connected)return;
        if(!index){firstHit=b.hitstun>0;done=!firstHit;cast.outcome=firstHit?'hit':'blocked';}
        if(b.hitstun>0)b.daimonPhoneMark={owner:f,cast,index,point,dx:point.x-b.x,dy:point.y-b.floor-b.y,
          born:clock75,start:age,life:index===9?22:periods[index],detached:true};
      });
      return true;
    },()=>{
      if(!at)return;
      ctx.save();ctx.translate(at.x,at.y);ctx.rotate(at.angle);ctx.globalAlpha*=at.alpha;
      ctx.drawImage(daimonArt.phone,-phoneW/2,-phoneH/2,phoneW,phoneH);ctx.restore();
    },()=>at?{kind:'phone',...at}:null);
  }
  (window.netDraw187??={}).phone=p=>{
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha*=p.alpha;
    ctx.drawImage(daimonArt.phone,-phoneW/2,-phoneH/2,phoneW,phoneH);ctx.restore();
  };

  function phoneContact(p,box,b) {
    const cos=Math.cos(p.angle),sin=Math.sin(p.angle);
    const pose=getFighterVisualFrame(b);
    for(const dy of [phoneH*.5-4,phoneH*.5-10,phoneH*.5-17]){
      for(const dx of [0,9,-9,18,-18,26,-26,30,-30]){
        const x=p.x+dx*cos-dy*sin,y=p.y+dx*sin+dy*cos;
        if(x>=box.left && x<=box.right && y>=box.top && y<=box.bottom && coversPoint(b,pose,x,y))return {x,y};
      }
    }
    return null;
  }
  const quakeReach=age=>56+Math.min(9,Math.max(0,age))*18;
  function quakeFront(age){
    const extent=quakeReach(age),tile=Math.min(5,Math.floor(age*6/15));
    const [left,top,width,height]=daimonShockBounds[tile];
    return {extent,tile,left,top,width,height,breadth:Math.min(extent,width*1.03)};
  }
  const hitBefore=Fighter.prototype.hitCheck;
  Fighter.prototype.hitCheck=function(b){
    if(holder(this))return;
    const m=move66(this);
    if(!m?.daimon)return hitBefore.call(this,b);
    const cast=entry58(this),t=this.total-this.at;
    if(m===phone && !cast.aborted && !this.hitstun && !this.stun){
      const p=cast.phone;
      if(t>=launch && t<firstSmash && !p.flight){
        const hand=heldPhone(this),box=core58.hurtBox(b);
        const gap=clamp75((b.x-this.x)*p.face,58,446);
        p.flight={sx:hand.x,sy:hand.y,x:clamp75(this.x+(gap+11)*p.face,41,919),
          y:clamp75(box.top+60,this.floor-174,this.floor-85)};
        releasePhone(this,b,cast,t);
      }
      return;
    }
    if(cast.aborted || this.hitstun>0 || this.stun>0 || this.hp<=0 || b.hp<=0)return;
    const box=core58.hurtBox(b);
    if(m.grip && !cast.bind && t>=m.grip[0] && t<m.grip[1]){
      const grounded=b.y>=-.5 && b.vy>=0;
      if(m===air){
        // Follow the jump itself. A late takeoff can still be waist-high
        // when the default anti-air animation would already be overhead.
        if(grounded || cast.seekFrame!=null){
          const height=-b.y;
          cast.seekFrame=b.crouch?reachUp:height<24?reach:height<52?reachUp:height<85?catchHigh:release;
        }
      }
      // A grounded opponent must be caught on the way up. Once the palms
      // are overhead, the remaining window is for jump interception only.
      const canReach=grounded?!b.jumpWindup && (m!==air || t<11):m===air;
      if(canReach && (b.x-this.x)*this.face>=0)takeHold(this,b,cast,t);
    }
    const e=this.hitTimeline.find(h=>!h.connected && t>=h.start && t<h.end);
    if(!e)return;
    let point;
    if(m.grip){
      const d=holder(b);
      if(!d || d.cast!==cast)return;
      const p=throwPicture(this,b,d,t);
      point={x:p.contactX,y:p.soleY-2};
    }else if(m===quake){
      if(b.y<-.5)return;
      const palm=limb58(this),age=t-e.start,{extent,breadth}=quakeFront(age);
      const v=getFighterVisualFrame(b),bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
      const inner=age<4?0:extent-breadth;
      const side=Math.sign(b.x-palm.x)||this.face;
      for(const sign of [side,-side]){
        const lo=palm.x+sign*inner,hi=palm.x+sign*extent;
        point=nearestBodyPoint(b,v,{x:(lo+hi)/2,y:this.floor},bounds,.94,1,Math.min(lo,hi),Math.max(lo,hi));
        if(point)break;
      }
    }else{
      const p=handset(this,t);
      if(!p || !cast.phone.flight || (e.start>firstSmash && cast.outcome!=='hit'))return;
      point=phoneContact(p,box,b);
    }
    if(point){
      return battle173.offer(this,b,m===phone?'object':'strike',()=>{
connect58(this,b,attackPacket58(this,e),point);
      if(m===phone && e.connected && cast.outcome==='hit'){
        const v=getFighterVisualFrame(b),bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
        const anchor=nearestBodyPoint(b,v,point,bounds,0,1)??point;
        const index=beats.indexOf(e.start);
        b.daimonPhoneMark={owner:this,cast,index,point,dx:anchor.x-b.x,dy:anchor.y-b.floor-b.y,
          start:t,born:clock75,life:index===9?22:periods[index]};
      }
      if(m.grip && e.connected && b.hp<=0){
        b.daimonLanding={pose:cast.bind,picture:throwPicture(this,b,cast.bind,t)};
      }
});
    }
  };

  const oldCharge=charge67,oldTrail=trail67,oldPlan=effectPlan60,oldImpact=impact75;
  effectPlan60=f=>move66(f)?.daimon?null:oldPlan(f);
  charge67=f=>move66(f)?.daimon?null:oldCharge(f);
  trail67=f=>move66(f)?.daimon?null:oldTrail(f);
  const isOwn=r=>r.actor===actor && r.effect.moveKind?.startsWith('daimon-') && !r.effect.blocked;
  impact75=(r,layer)=>isOwn(r)?null:oldImpact(r,layer);
  function groundInk(x,y,w,h,age,life){
    if(age<0||age>=life)return;
    ctx.save();ctx.globalAlpha*=Math.min(1,(life-age)/4);
    const tile=Math.min(5,Math.floor(age*6/life));
    const [left,top,sw,sh]=daimonShockBounds[tile];
    ctx.drawImage(daimonArt.shock,tile*128+left,top,sw,sh,x-w/2,y-h,w,h);
    ctx.restore();
  }
  function spark(x,y,w,h,frame,alpha,rotation=0){
    if(alpha<=0)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha*=Math.min(1,alpha);
    ctx.drawImage(daimonArt.contact,Math.min(5,frame)*88,0,88,88,-w/2,-h/2,w,h);
    ctx.restore();
  }
  // A tapered brush stroke has the same ochre rim and ivory interior as the
  // contact atlas. The caller supplies the direction of the actual motion.
  function brush(x,y,dx,dy,bend,width,alpha){
    const len=Math.hypot(dx,dy);
    if(len<3 || alpha<=0)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    ctx.globalAlpha*=Math.min(1,alpha);ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(-len,0);
    ctx.quadraticCurveTo(-len*.45,bend+width,0,0);
    ctx.quadraticCurveTo(-len*.44,bend-width,-len,0);
    ctx.closePath();ctx.strokeStyle='#764029';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='#ffbd63';ctx.fill();
    ctx.beginPath();ctx.moveTo(-len*.78,bend*.32);
    ctx.quadraticCurveTo(-len*.43,bend+width*.48,-len*.09,bend*.20);
    ctx.strokeStyle='#fff3be';ctx.lineWidth=1.3;ctx.stroke();ctx.restore();
  }
  function trailPoint(d,p){
    const [x,y]=d.trailAnchor,c=Math.cos(p.angle),s=Math.sin(p.angle);
    return {x:p.x+x*c-y*s,y:p.y+x*s+y*c};
  }
  function throwInk(f,m,cast,t){
    const d=cast.bind,axis=f.face;
    if(!d){
      if(m===air && !cast.missedGrip && t>=3 && t<12){
        const hand=palm(f,gripFrame(cast,visual58(f).pose,t),true);
        brush(hand.x+axis*6,hand.y+4,axis*14,-27,axis*4,2.6,.82);
      }
      return;
    }
    if(holder(d.target)!==d || t>=m.events[0].start)return;
    const p=throwPicture(f,d.target,d,t),age=t-d.t0;
    if(age>=0 && age<6){
      const w=m===air?44:32;
      spark(p.x,p.y,w,w*.79,Math.min(4,age),1-age/8);
    }
    if(d.trailAnchor && t>=(m===sweep?10:13)){
      const point=trailPoint(d,p);
      const behind=trailPoint(d,throwPicture(f,d.target,d,Math.max(d.t0,t-4)));
      brush(point.x,point.y,point.x-behind.x,point.y-behind.y,axis*8,4,.94);
    }else if(m===air && age<9){
      brush(p.x+axis*8,p.y-3,axis*18,-(32-age*1.5),axis*6,3.4,1-age/11);
    }else if(m===air && t>=21){
      const from=throwPicture(f,d.target,d,t-2);
      brush(p.x+axis*12,p.y,p.x-from.x,p.y-from.y,axis*3,3,.86);
    }
  }
  function quakeWave(x,y,age){
    if(age<0 || age>=15)return;
    const {extent,breadth,tile,left,top,width,height}=quakeFront(age);
    if(age<4)groundInk(x,y,extent*2,17,age,6);
    if(age<2)return;
    // Each front keeps its original texture proportions as it travels. Its
    // leading edge uses the exact radius tested against the defender's shoes.
    const drawHeight=height*.75;
    ctx.save();ctx.globalAlpha*=Math.min(1,(age-1)/2,(15-age)/4);
    for(const side of [-1,1]){
      const right=side===1;
      ctx.drawImage(daimonArt.shock,tile*128+left+(right?width*.5:0),top,width*.5,height,
        right?x+extent-breadth:x-extent,y-drawHeight,breadth,drawHeight);
    }
    ctx.restore();
  }
  function landingInk(kind,x,y,face,age){
    const fade=Math.max(0,1-age/12),expand=Math.min(1,age/9);
    if(kind==='daimon-quake'){
      if(age<8)spark(x,y-3,36,24,Math.floor(age*.7),fade);
      return;
    }
    if(kind==='daimon-reap'){
      groundInk(x+face*expand*12,y+2,58+54*expand,10,age,12);
      brush(x+face*(21+28*expand),y-3,face*(25+20*expand),-5,face*7,3,fade);
    }else{
      const high=kind==='daimon-air';
      groundInk(x,y+2,(high?65:88)+50*expand,high?17:22,age,14);
      for(const sign of [-1,1]){
        const dx=sign*(high?12:25)*(1+expand),dy=-(high?37:18)*(1+expand*.44);
        brush(x+dx,y+dy,dx*.72,dy*.8,sign*4,3.8,fade);
      }
    }
    if(age<8)spark(x,y-5,kind==='daimon-reap'?46:62,kind==='daimon-air'?48:26,
      Math.min(5,Math.floor(age*.74)),fade);
  }
  function phoneInjury(b){
    const mark=b.daimonPhoneMark;
    if(!mark)return;
    const {owner,cast,index,life}=mark,live=entry58(owner)===cast;
    if(!mark.detached && (!live && index!==9 || owner.stun>0 || owner.hitstun>0 || cast.aborted)){
      b.daimonPhoneMark=null;return;
    }
    const age=live?owner.total-owner.at-mark.start:clock75-mark.born;
    if(age>=life){b.daimonPhoneMark=null;return;}
    if(age<0 || Math.abs(b.x+mark.dx-mark.point.x)>60)return;
    const u=age/life,blend=clamp75(age/3,0,1);
    const x=mark.point.x+(b.x+mark.dx-mark.point.x)*blend;
    const y=mark.point.y+(b.floor+b.y+mark.dy-mark.point.y)*blend;
    const power=index===9?1.43:index===0?1.12:1;
    const fade=index===9?Math.min(1,(life-age)/6):1-.35*u;
    // Flatten the initial flash along the handset edge. Gold splinters stay
    // on the struck body as the handset rises, then the next contact relights it.
    const phase=Math.min(5,Math.floor(u*6));
    const angle=cast.phone.face*(index%2?-.23:.23);
    spark(x,y,(85-34*u)*power,(57-21*u)*power,phase,fade,angle);
    // A shallow pressure ripple spreads from the lower edge across the shirt.
    // Leave the centre open, so the initial star and later fade read separately.
    ctx.save();ctx.translate(x,y);ctx.rotate(angle*.55);ctx.scale(power,power);
    ctx.globalAlpha*=fade*(.85-.22*u);ctx.lineJoin='round';
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      const radius=13+20*u;
      ctx.beginPath();ctx.moveTo(4,8+6*u);
      ctx.quadraticCurveTo(radius*.8,10+10*u,radius+5,-2-6*u);
      ctx.quadraticCurveTo(radius*.9,8+4*u,11,9+5*u);
      ctx.closePath();ctx.strokeStyle='#593529';ctx.lineWidth=2.4;ctx.stroke();
      ctx.fillStyle='#ffc56f';ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  const fxBefore=drawHitEffects;
  drawHitEffects=function(){
    fxBefore();
    for(const f of fighters){
      const m=move66(f),cast=entry58(f);
      if(!m?.daimon || cast.aborted || f.stun>0 || f.hitstun>0)continue;
      const t=f.total-f.at;
      if(m===quake){
        const age=t-m.events[0].start;
        const tip=core58.worldTip({tip:daimonTips[0]},f,.75*f.c.height*BODY_NORMAL66[actor]);
        if(age>=-4 && age<0){
          const hand=limb58(f);
          brush(hand.x,hand.y-4,14*f.face,39,4*f.face,4,.9);
        }
        quakeWave(tip.x,f.floor+1,age);
        if(age>=0 && age<6)spark(tip.x,tip.y,48,29,Math.floor(age*.7),1-age/7);
      }else if(m.grip){
        throwInk(f,m,cast,t);
      }else if(m===phone && cast.phone && !cast.phone.flight){
        const p=handset(f,t);
        if(!p)continue;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha*=p.alpha;
        ctx.drawImage(daimonArt.phone,-phoneW/2,-phoneH/2,phoneW,phoneH);ctx.restore();
      }
    }
    for(const r of impacts75){
      if(!isOwn(r))continue;
      const e=r.effect,age=clock75-r.born;
      if(e.moveKind==='daimon-phone' || age<0)continue;
      landingInk(e.moveKind,e.x,e.y,r.face,age);
    }
    for(const target of fighters){
      phoneInjury(target);
      if(target.duckMissDaimon==null)continue;
      const age=clock75-target.duckMissDaimon;
      if(age>=28 || target.hp<=0){target.duckMissDaimon=null;continue;}
      const v=getFighterVisualFrame(target),bounds=getPoseBounds(v.sprite,v.cols,v.rows)[v.pose];
      if(!bounds?.h)continue;
      const x=target.x+(fighterVisualOffset(target)+(bounds.x+bounds.w/2-256)*v.scale)*target.face;
      const y=target.floor+target.y+(bounds.y-v.baseline)*v.scale-8-Math.min(6,age*.28);
      ctx.save();ctx.font='italic bold 16px Arial, sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
      ctx.globalAlpha*=Math.min(1,(28-age)/8);ctx.lineWidth=3;ctx.strokeStyle='#372c2b';ctx.fillStyle='#fff1c7';
      ctx.strokeText('miss',x,y);ctx.fillText('miss',x,y);ctx.restore();
    }
  };
})();
