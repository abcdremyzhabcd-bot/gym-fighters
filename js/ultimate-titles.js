// Release lettering is attached to a successful cast, independently of its hit events.
const ultimateTitleArt = new Image();
ultimateTitleArt.src = './assets/ultimate-titles.webp';
const ultimateTitleRows = ['老汉推车','大蛇金盾','无情猛吸','想扔就扔','关门放狗','心跳引力'];
const titleWidth = 168, titleHeight = titleWidth * 128 / 440, titleLife = 120;
const titleFade = 16, titleSweep = 18;
const reducedTitleMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Tint only the opaque lettering so the moving highlight follows individual brushstrokes.
let titleInk = null;
ultimateTitleArt.addEventListener('load', () => {
  titleInk = document.createElement('canvas');
  titleInk.width = ultimateTitleArt.naturalWidth;
  titleInk.height = ultimateTitleArt.naturalHeight;
  const ink = titleInk.getContext('2d');
  ink.drawImage(ultimateTitleArt,0,0);
  ink.globalCompositeOperation = 'source-atop';
  const accents = ['#bcfff2','#fff0a2','#ffec9a','#ffd3a3','#e2ffad','#ffd8dd'];
  accents.forEach((color,row) => {
    ink.fillStyle = color;
    ink.fillRect(0,row*128,titleInk.width,128);
  });
});

function titleHead(f) {
  const visual = getFighterVisualFrame(f);
  const bounds = visual?.sprite?.naturalWidth && getPoseBounds(visual.sprite,visual.cols,visual.rows)[visual.pose];
  const neutral = f.floor + f.y - f.c.hurtHeights58.stand;
  const top = bounds ? f.floor + f.y + (bounds.y - visual.baseline) * visual.scale : neutral;
  let x=f.x+fighterVisualOffset(f)*f.face;
  const cast=entry58(f);
  if(cast?.phone && !cast.aborted){
    // The phone is held above both palms. Reserve that part of the title lane.
    const left=x>=145 && (cast.phone.face>0 || x>canvas.width-145);
    x+=(left?-1:1)*144*clamp75((58-(f.total-f.at))/12,0,1);
  }
  return {x,y:top};
}

const startBeforeTitles = Fighter.prototype.startAttack;
Fighter.prototype.startAttack = function(type,force=false) {
  const previous = entry58(this)?.serial;
  const result = startBeforeTitles.call(this,type,force);
  const cast = entry58(this);
  if (cast?.key === 'ultimate' && cast.serial !== previous) {
    sync75();
    const label = move66(this).label;
    this.ultimateTitle = {...titleHead(this),label,row:ultimateTitleRows.indexOf(label),born:clock75};
    const other = fighters[1-this.player]?.ultimateTitle;
    if (other) {
      // Keep both lanes for these releases even if the fighters briefly pass in height.
      const lower = this.ultimateTitle.y >= other.y ? this.ultimateTitle : other;
      this.ultimateTitle.lowerLane = this.ultimateTitle===lower;
      other.lowerLane = other===lower;
    }
    if (this.c.style === 'hui') {
      const view = titleViews().find(view => view.title === this.ultimateTitle);
      if (view) this.ultimateTitle.fixedRect = view.rect;
    }
  }
  return result;
};

const advanceBeforeTitles = advancePresentation;
advancePresentation = function() {
  advanceBeforeTitles();
  for (const f of fighters) {
    const title = f.ultimateTitle;
    if (!title) continue;
    if (clock75-title.born >= titleLife || f.hp<=0 || ended) {
      f.ultimateTitle = null;
      continue;
    }
    if (title.fixedRect) continue;
    const head = titleHead(f);
    title.x += (head.x-title.x)*.52;
    // Clear an ascending head immediately. Settle gently after a low pose.
    title.y = Math.min(head.y,title.y+(head.y-title.y)*.15);
  }
};

function titleViews() {
  if (ended) return [];
  const views = [];
  const spacing = 6;
  const occupied = comboViews93().filter(v=>v.visible).map(v=>v.bounds);
  const showing = fighters.filter(f=>f.ultimateTitle && f.hp>0)
    .sort((a,b)=>Number(!!b.ultimateTitle.lowerLane)-Number(!!a.ultimateTitle.lowerLane));
  for (const f of showing) {
    if (f.ultimateTitle.fixedRect) occupied.push(f.ultimateTitle.fixedRect);
  }
  for (const f of showing) {
    const title = f.ultimateTitle;
    const age = clock75-title.born;
    const fixed = f.c.style === 'hui';
    const scale = fixed || reducedTitleMotion.matches ? 1 :
      age < 5 ? .85 + age*.05 : 1 + .10*Math.max(0,1-(age-5)/7);
    const w = titleWidth*scale, h = titleHeight*scale;
    const alpha = clamp75((titleLife-age)/titleFade,0,1);
    if (title.fixedRect) {
      views.push({title,rect:title.fixedRect,alpha,w,h,age,owner:f.player});
      continue;
    }
    const stageWidth = fixed ? 960 : canvas.width;
    const x = clamp75(title.x-w/2,5,stageWidth-5-w);
    const y = Math.max(90,title.y-h-9-Math.max(0,age-(titleLife-titleFade))*.25);
    const xs = [x], ys = [y];
    for (const box of occupied) {
      xs.push(box.left-w-spacing,box.right+spacing);
      ys.push(box.top-h-spacing);
    }
    let best = null, bestScore = Infinity;
    for (const candidateX of xs) for (const candidateY of ys) {
      const left = clamp75(candidateX,5,stageWidth-5-w);
      const top = clamp75(candidateY,90,y);
      const rect = {left,top,right:left+w,bottom:top+h};
      const overlap = occupied.reduce((sum,b)=>sum+
        Math.max(0,Math.min(rect.right,b.right)-Math.max(left,b.left))*
        Math.max(0,Math.min(rect.bottom,b.bottom)-Math.max(top,b.top)),0);
      const score = overlap*10000 + (left-x)**2 + (top-y)**2;
      if (score < bestScore) { best = rect; bestScore = score; }
    }
    occupied.push(best);
    views.push({title,rect:best,alpha,w,h,age,owner:f.player});
  }
  return views;
}

// A new hit counter has a fixed anchor for its whole chain. If a release
// already occupies that space, choose the nearest free side once, at birth.
const anchorBeforeTitles = anchorPopup93;
anchorPopup93 = function(chain) {
  const anchor = anchorBeforeTitles(chain);
  if (!fighters.some(f=>f.ultimateTitle)) return anchor;
  const titles = titleViews().map(view=>view.rect);
  const occupied = comboViews93().filter(v=>v.visible && v.slot!==chain.slot).map(v=>v.bounds);
  const boxes = [...titles,...occupied].filter(r=>r.bottom>=anchor.y-106 && r.top<=anchor.y+5);
  const xs = [anchor.x,...boxes.flatMap(r=>[r.left-83,r.right+151])];
  let best = Infinity;
  const initial = anchor.x;
  for (const candidate of xs) {
    const x = clamp75(candidate,popupStyle93.minX,popupStyle93.maxX);
    const overlap = boxes.reduce((sum,r)=>sum+Math.max(0,Math.min(x+77,r.right)-Math.max(x-145,r.left)),0);
    const score=overlap*1000+Math.abs(x-initial);
    if (score<best) {best=score;anchor.x=x;}
  }
  return anchor;
};

const effectsBeforeTitles = drawHitEffects;
drawHitEffects = function() {
  effectsBeforeTitles();
  if (!fighters.some(f=>f.ultimateTitle)) return;
  for (const {title,rect,alpha,w,h,age} of titleViews()) {
    ctx.save();
    if (title.fixedRect) {
      // The arena shakes on impact. Keep the lettering in screen space at the canvas scale.
      const {a,b,c,d} = ctx.getTransform();
      ctx.setTransform(a,b,c,d,0,0);
    }
    ctx.globalAlpha = alpha;
    if (title.row>=0 && ultimateTitleArt.complete && ultimateTitleArt.naturalWidth) {
      ctx.drawImage(ultimateTitleArt,0,title.row*128,440,128,rect.left,rect.top,w,h);
      if(titleInk && age<titleSweep && !reducedTitleMotion.matches){
        const lead=rect.left-w*.18+w*1.45*age/(titleSweep-1);
        ctx.save();
        ctx.beginPath();ctx.moveTo(lead,rect.top);ctx.lineTo(lead+w*.19,rect.top);
        ctx.lineTo(lead+w*.06,rect.bottom);ctx.lineTo(lead-w*.13,rect.bottom);ctx.closePath();ctx.clip();
        ctx.globalAlpha=alpha*.88;
        ctx.drawImage(titleInk,0,title.row*128,440,128,rect.left,rect.top,w,h);
        ctx.restore();
      }
    } else {
      ctx.font='bold italic 32px "KaiTi",serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
      ctx.lineWidth=5;ctx.strokeStyle='#211b26';ctx.fillStyle='#fff2d4';
      const x=rect.left+w/2, y=rect.top+h/2;
      ctx.strokeText(title.label,x,y);ctx.fillText(title.label,x,y);
    }
    ctx.restore();
  }
};
