// Chin's bottle and the schnauzer use stage coordinates for both drawing and contact.
(() => {
  const actor=4,roster=ROSTER63[actor],first=roster.frames.length;
  const art={};
  for(const name of ['stances','dog','release','u8','brew-fx']){
    art[name]=new Image();art[name].src='./assets/chin/'+name+'.webp';
  }
  const [drink,extend,coil,raise,tuck,punch,recline,kick,roll1,roll2,roll3]=chinTips.map((tip,i)=>{
    const frame=first+i;roster.frames[frame]={tip,source_pose:frame,key:i===7?'kick':'punch'};
    return frame;
  });
  function move(key,label,kind,frames,options={}){
    const g=makeMove66(label,'chin-'+kind,frames,{...options,chin:true});
    roster.actions[key]=MOVE66[actor][key]=g;
    if(KEYS69.includes(key))N69[actor][key]=g;
    return g;
  }
  const willow=move('special-punch','柳燐蓬莱','willow',[
    [0,2],[drink,4],[coil,4],[extend,4,hit66(.42)],[coil,3],[raise,6,hit66(.58,{stop71:5})],[coil,3],[drink,4],[0,3]
  ],{motion:[[0,0],[5,0],[14,30],[22,41]]});
  const throwRange=315, releaseTick=12, emptyTicks=7, recoverTick=54;
  const whip=move('special-back-punch','醉投啤酒瓶','throw',[
    [0,2],[drink,4],[coil,4],[extend,2],[extend,recoverTick-releaseTick,hit66()],[coil,4],[drink,4],[0,3]
  ],{new69:true,damage69:111});
  const roll=move('special-front-kick','回转的空突拳','roll',[
    [drink,3],[13,3],[tuck,3],[roll1,3],[roll2,3],[roll3,3],[tuck,2],[punch,7,hit66(1,{stop71:6})],[coil,3],[drink,4],[0,3]
  ],{new69:true,damage69:117,travel69:[[0,0],[5,0],[18,99],[24,119]],height:[[0,0],[6,0],[13,-28],[21,0]],arc70:[6,13,21,28]});
  const moon=move('special-kick','望月醉·龙蛇反蹦','moon',[
    [drink,3],[13,3],[recline,7],[kick,8,hit66(1,{low:true,kick:true,stop71:5})],[recline,5],[13,4],[drink,3],[0,3]
  ],{motion:[[0,0],[6,0],[16,24],[22,27]]});
  const runStart=26,windup=73;
  const dogFrames=[[0,2],[13,3],[25,4],[32,6],[25,4],[13,4],[drink,3],[coil,5],[extend,6],[drink,windup-runStart-11]];
  const bites=[];
  for(const [i,period] of [11,12,10,13,11,12,11,10,13,17].entries()){
    const start=dogFrames.reduce((n,a)=>n+a[1],0);
    const close=start+Math.floor(period*.54);
    bites.push({start,close,end:start+period});
    // The dog performs each bite. Hold the summoner's hand steady from beat
    // to beat, and lift the bottle once to signal the final bite.
    const lead=i===9?coil:drink, contact=i===9?raise:drink;
    dogFrames.push([lead,close-start],[contact,3,hit66(i===9?.19:.09,{bite:i,stop71:i===9?7:2})],[contact,start+period-close-3]);
  }
  dogFrames.push([coil,4],[drink,5],[0,5]);
  const pack=move('ultimate','关门放狗','pack',dogFrames,{confirm:true,height:[[0,0],[4,0],[12,-45],[22,0]],arc70:[4,12,22,45]});
  chars[actor].move='下前拳 柳燐蓬莱 · 下后拳 醉投啤酒瓶（中距离，碎瓶后补瓶） · 下前腿 回转的空突拳 · 下后腿 望月醉·龙蛇反蹦 ｜ 终极：关门放狗';
  chars[actor].special=pack.label;
  const supers=superMoves[chars[actor].style];
  supers.punch.name=willow.label;supers.kick.name=moon.label;supers.both.name=pack.label;

  const oldVisual=getFighterVisualFrame;
  getFighterVisualFrame=function(f){
    if(f.idx===actor && f.hitstun<=0 && move66(f)?.chin){
      const v=visual58(f);
      if(v?.pose>=first){
        const scale=.75*f.c.height*BODY_NORMAL66[actor];
        if(move66(f)===whip && entry58(f)?.bottle && f.total-f.at<recoverTick && art.release.naturalWidth){
          return {...v,sprite:art.release,cols:1,rows:1,pose:0,baseline:372,scale};
        }
        if(art.stances.naturalWidth)return {...v,sprite:art.stances,cols:4,rows:3,pose:v.pose-first,baseline:372,scale};
        return {...v,sprite:corrected105[actor].combat,cols:7,rows:7,pose:0,baseline:372,scale};
      }
    }
    return oldVisual(f);
  };
  const startBefore=Fighter.prototype.startAttack;
  Fighter.prototype.startAttack=function(type,force=false){
    if(move66(this)===whip && this.total-this.at<recoverTick)return;
    if(this.idx===actor && type==='superBackPunch' && this.bottleDebris?.age<emptyTicks)return;
    const prior=entry58(this),out=startBefore.call(this,type,force),cast=entry58(this);
    if(prior!==cast && move66(this)===pack){
      const face=this.face;
      cast.dog={face,retreat:Math.min(73,face>0?this.x-55:905-this.x),applied:0,run:0};
    }
    return out;
  };
  function skip(f,t,to){const n=to-t;f.at-=n;f.cool=Math.max(0,f.cool-n);}
  const updateBefore=Fighter.prototype.update;
  Fighter.prototype.update=function(dt,other,player){
    const out=updateBefore.call(this,dt,other,player);
    const cast=entry58(this),d=cast?.dog;
    if(this.idx===actor){
      if(this.bottleDebris && ++this.bottleDebris.age>=emptyTicks)this.bottleDebris=null;
    }
    if(move66(this)===whip && cast && !cast.aborted && this.hitstun<=0 && this.stun<=0){
      const t=this.total-this.at;
      if(!cast.bottle && t>=releaseTick && t<recoverTick)releaseBottle(this,other,cast);
      if(cast.bottle?.brokenAt!==undefined && !this.bottleDebris && t<recoverTick)skip(this,t,recoverTick);
    }
    if(!d||cast.aborted||this.stun>0||this.hitstun>0)return out;
    const t=this.total-this.at;
    if(t<runStart){
      const shift=sample70([[4,0],[22,d.retreat]],t);
      this.x=clamp75(this.x-d.face*(shift-d.applied),55,905);d.applied=shift;
    }else if(t<=windup){
      if(d.x===undefined)d.x=this.x+d.face*14;
      const jawY=this.floor-21+(chinJawY[6]-155)*dogScale;
      const leg=nearestLeg(other,other.x-d.face*6,jawY,65);
      const approach=((leg?.x??other.x)-d.x)*d.face-26;
      const delta=clamp75(approach,0,9);
      d.x+=d.face*delta;d.run+=delta;
      if(approach<=9 && t<windup)skip(this,t,windup);
    }
    return out;
  };
  // One set of sampled opaque pixels per body pose, shared across bite beats.
  const masks=new WeakMap();
  function nearestLeg(b,x,y,radius){
    const v=getFighterVisualFrame(b),im=v.sprite,w=spriteWidth(im)/v.cols,h=spriteHeight(im)/v.rows;
    if(!w || !h)return null;
    let poses=masks.get(im);if(!poses){poses=new Map();masks.set(im,poses);}
    const key=[v.cols,v.rows,v.pose].join('/');
    let points=poses.get(key);
    if(!points){
      const c=document.createElement('canvas');c.width=80;c.height=70;
      const g=c.getContext('2d',{willReadFrequently:true});
      g.drawImage(im,v.pose%v.cols*w,Math.floor(v.pose/v.cols)*h,w,h,0,0,80,70);
      const pixels=g.getImageData(0,0,80,70).data;points=[];
      for(let j=0;j<70;j++)for(let i=0;i<80;i++)if(pixels[(j*80+i)*4+3]>145)points.push([(i+.5)*w/80-256,(j+.5)*h/70-v.baseline]);
      poses.set(key,points);
    }
    let best=null,min=radius*radius;const root=b.x+fighterVisualOffset(b)*b.face;
    for(const [dx,dy] of points){
      const px=root+dx*v.scale*b.face,py=b.floor+b.y+dy*v.scale,dist=(px-x)**2+(py-y)**2;
      if(dist<min){min=dist;best={x:px,y:py};}
    }
    return best;
  }
  function releaseBottle(f,b,cast){
    const origin=core58.worldTip({tip:[402,156]},f,.75*f.c.height*BODY_NORMAL66[actor]);
    const face=f.face, available=Math.max(1,throwRange-Math.abs(f.x-origin.x));
    const bottle={x:origin.x,y:origin.y,face};
    cast.bottle=f.releasedBottle=bottle;
    const packet={...attackPacket58(f,f.hitTimeline[0]),projectile:true};
    let age=-1;
    battle173.fly(f,()=>{
      age++;
      const u=Math.min(1,age*10/available),previous={x:bottle.x,y:bottle.y};
      bottle.x=clamp75(origin.x+face*available*u,12,948);
      bottle.y=origin.y+(f.floor-15-origin.y)*u*u-100*u*(1-u);
      const box=core58.hurtBox(b);
      const point=segmentBox73(previous,bottle,{left:box.left-8,right:box.right+8,top:box.top-11,bottom:box.bottom+11});
      if(!point && u<1 && bottle.x>12 && bottle.x<948)return true;
      if(point)battle173.offer(f,b,'object',()=>connect58(f,b,packet,point));
      bottle.brokenAt=age; f.releasedBottle=null;
      f.bottleDebris={x:point?.x??bottle.x,y:point?.y??bottle.y,face,age:0};
      return false;
    },()=>{
      if(!art.u8.naturalWidth)return;
      ctx.save();ctx.translate(bottle.x,bottle.y);ctx.scale(face,1);ctx.rotate(68*Math.PI/180+.24*age);
      ctx.drawImage(art.u8,-7,-23,14,46);ctx.restore();
    },()=>({kind:'bottle',x:bottle.x,y:bottle.y,face,age}));
  }
  (window.netDraw187??={}).bottle=p=>{
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.face,1);ctx.rotate(68*Math.PI/180+.24*p.age);
    ctx.drawImage(art.u8,-7,-23,14,46);ctx.restore();
  };

  const dogScale=.60;
  function dogPose(f,other,t){
    const d=entry58(f)?.dog;
    if(!d || d.x===undefined || t<runStart || t>bites.at(-1).end+8)return null;
    const beat=bites.find(a=>t>=a.start&&t<a.end),i=bites.indexOf(beat);
    let tile,x=d.x,ground=f.floor,alpha=1;
    if(t<windup){tile=Math.floor(d.run/16)%4;alpha=clamp75((t-runStart+1)/4,0,1);}
    else if(beat){
      const u=(t-beat.start)/(beat.end-beat.start);
      const lunge=sample70([[beat.start,0],[beat.close,26],[beat.close+2,27],[beat.end,0]],t);
      tile=t<beat.close?(u<.2?4:5):u<.82?6:7;
      x+=d.face*lunge;
      ground-=Math.sin(Math.PI*u)*(i===9?42:21+(i%3)*7);
    }else{tile=7;alpha=clamp75(1-(t-bites.at(-1).end)/8,0,1);}
    let y=ground+(chinJawY[tile]-155)*dogScale;
    if(beat && t>=beat.close && t<beat.close+3){
      const target=nearestLeg(other,x,y,17);
      if(target){x=target.x;y=target.y;return {tile,x,y,alpha,contact:target};}
    }
    return {tile,x,y,alpha};
  }
  const checkBefore=Fighter.prototype.hitCheck;
  Fighter.prototype.hitCheck=function(other){
    const g=move66(this);
    if(!g?.chin)return checkBefore.call(this,other);
    const cast=entry58(this),t=this.total-this.at;
    if(cast.aborted||this.stun>0||this.hitstun>0||this.hp<=0||other.hp<=0)return;
    const e=this.hitTimeline.find(v=>!v.connected&&t>=v.start&&t<v.end);
    if(!e)return;
    let point;
    if(g===pack){
      if(e.bite>0 && cast.outcome!=='hit')return;
      point=dogPose(this,other,t)?.contact;
    }else if(g===whip){
      return;
    }else{
      const tip=limb58(this),scale=.75*this.c.height*BODY_NORMAL66[actor];
      const prev=g.frames[g.frames.findIndex(v=>v.start===e.start)-1];
      const from=core58.worldTip(roster.frames[prev.frame],this,scale);
      point=segmentBox73(from,tip,core58.hurtBox(other))||kyoOverlap(other,tip.x,tip.y,14,13);
    }
    if(point)connect58(this,other,attackPacket58(this,e),point);
  };
  const oldPlan=effectPlan60,oldCharge=charge67,oldTrail=trail67,oldImpact=impact75;
  effectPlan60=f=>move66(f)?.chin?null:oldPlan(f);
  charge67=f=>move66(f)?.chin?null:oldCharge(f);
  trail67=f=>move66(f)?.chin?null:oldTrail(f);
  const own=r=>r.actor===actor && r.effect.moveKind?.startsWith('chin-') && !r.effect.blocked;
  impact75=(r,layer)=>own(r)?null:oldImpact(r,layer);
  // Pixel pivots on the packed sheet: break point, bottle mouth, toe, jaw and floor.
  const brewPivots=[[88,64],[72,68],[16,83],[148,66],[88,64],[88,94],[80,66]];
  function brew(row,frame,x,y,w,h,face=1,angle=0){
    const sheet=art['brew-fx'];
    if(!sheet.naturalWidth)return;
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.rotate(angle);
    ctx.imageSmoothingEnabled=row!==0;
    const [px,py]=brewPivots[row];
    ctx.drawImage(sheet,176*clamp75(Math.floor(frame),0,7),128*row,176,128,-w*px/176,-h*py/128,w,h);
    ctx.restore();
  }
  const sprayMasks=new Map();
  function sprayTip(f,phase){
    const tip=core58.worldTip({tip:[366,55]},f,.75*f.c.height*BODY_NORMAL66[actor]);
    return {x:tip.x+f.face*20*Math.sin(Math.PI*phase),y:tip.y+38*(1-phase)};
  }
  chinBottleSweep173=function(f,b,t,e){
    const u=(t-e.start)/(e.end-e.start),tip=sprayTip(f,u);
    const frame=Math.min(7,Math.floor(8*u)),sheet=art['brew-fx'];
    if(!sheet.naturalWidth)return null;
    if(!sprayMasks.has(frame)){
      const c=document.createElement('canvas');c.width=44;c.height=32;
      const g=c.getContext('2d',{willReadFrequently:true});
      g.drawImage(sheet,176*frame,256,176,128,0,0,44,32);
      const alpha=g.getImageData(0,0,44,32).data,points=[];
      for(let y=0;y<32;y++)for(let x=0;x<44;x++)if(alpha[(y*44+x)*4+3]>128){
        const dx=((x+.5)*4-16)*84/176,dy=((y+.5)*4-83)*51/128;
        points.push([dx*Math.cos(.79)-dy*Math.sin(.79),dx*Math.sin(.79)+dy*Math.cos(.79)]);
      }
      sprayMasks.set(frame,points);
    }
    for(const [dx,dy] of sprayMasks.get(frame)){
      const point=nearestLeg(b,tip.x+f.face*dx,tip.y+dy,4);
      if(point)return point;
    }
    return null;
  };
  const effectsBefore=drawHitEffects;
  drawHitEffects=function(){
    effectsBefore();
    for(const f of fighters){
      const burst=f.chinSplash;
      if(burst){
        const age=clock75-burst.born;
        if(age>=0 && age<14){
          brew(1,Math.floor(age*8/14),burst.x,burst.y,burst.ground?122:110,burst.ground?63:86,burst.face,burst.ground?-.26:0);
        }
      }
      if(f.bottleDebris){
        const p=f.bottleDebris;brew(1,p.age,p.x,p.y,80,62,p.face);
      }
      const g=move66(f),cast=entry58(f);
      if(!g?.chin||cast.aborted||f.stun>0||f.hitstun>0)continue;
      const t=f.total-f.at,face=f.face;
      if(g===pack){
        const d=dogPose(f,fighters[1-f.player],t);
        if(!d || !art.dog.naturalWidth)continue;
        ctx.save();ctx.translate(d.x,d.y);ctx.scale(cast.dog.face*dogScale,dogScale);
        ctx.globalAlpha*=d.alpha;
        ctx.drawImage(art.dog,d.tile%4*224,Math.floor(d.tile/4)*164,224,164,-203,-chinJawY[d.tile],224,164);ctx.restore();
      }else{
        if(g===roll && ((t>=5 && t<=14)||(t>=20 && t<=28))){
          const age=t<15?t-5:t-20;
          brew(5,age*.8,f.x-face*(20+age),f.floor-1,99,50,face);
        }
        const e=g.events.find(v=>t>=v.start&&t<v.end);
        if(!e)continue;
        const phase=t-e.start,scale=.75*f.c.height*BODY_NORMAL66[actor];
        if(g===willow){
          const upward=e!==g.events[0];
          const tip=upward?sprayTip(f,phase/(e.end-e.start)):core58.worldTip({tip:[435,142]},f,scale);
          brew(2,phase*8/(e.end-e.start),tip.x,tip.y,84,51,upward?face:-face,upward?.79:-.13);
        }else if(g===moon){
          const tip=core58.worldTip(roster.frames[kick],f,scale);
          brew(3,phase,tip.x,tip.y,79,36,face,-.12);
        }
      }
    }
    for(const r of impacts75){
      if(!own(r))continue;
      const e=r.effect,age=clock75-r.born;
      if(age<0||age>10)continue;
      if(e.moveKind==='chin-throw')continue; // The bottle itself breaks once on contact.
      const bite=e.moveKind==='chin-pack',frame=Math.floor(age*.76),size=bite?(e.final?116:58):75;
      brew(bite?(e.final?0:4):6,frame,e.x,e.y,size,size*.79,r.face);
    }
  };
})();
