// Read the resolved cast, after collision. Feedback outlives a short whiff
// recovery, but belongs to the fighter instance and does not cross rounds.
const hitCheckBeforeMiss127=Fighter.prototype.hitCheck;
Fighter.prototype.hitCheck=function(other){
 const result=hitCheckBeforeMiss127.call(this,other);
 const cast=entry58(this);
 if(cast?.key!=='ultimate'||cast.missShown||this.stun>0||this.hitstun>0||
    this.hp<=0||other.hp<=0||cast.outcome==='blocked'||cast.outcome==='hit')return result;
 const move=move66(this);
 const expired=!move.confirm&&this.total-this.at>=move.events.at(-1).end&&
               !this.hitTimeline.some(event=>event.connected);
 if(cast.outcome!=='whiff'&&!expired)return result;
 cast.missShown=true;
 const runner=this.idx===runnerIndex;
 this.ultimateMiss127={serial:cast.serial,born:clock75,runner,face:this.face,
  x:Math.max(68,Math.min(892,this.x+this.face*57)),
  y:Math.max(161,Math.min(399,chest124(this).y-47)),color:runner?'#ff9076':COLORS66[this.idx]};
 return result;
};
function drawBrokenHeart127(gap){
 for(const side of [-1,1]){
  ctx.save();ctx.translate(side*gap,side*1.3);ctx.rotate(side*.13);
  ctx.beginPath();ctx.moveTo(-1,-10);
  if(side<0){ctx.bezierCurveTo(-13,-27,-34,-11,-18,6);ctx.lineTo(-3,18)}
  else{ctx.bezierCurveTo(12,-28,32,-10,16,7);ctx.lineTo(-3,18)}
  ctx.lineTo(2,5);ctx.lineTo(-4,3);ctx.lineTo(2,-5);ctx.closePath();
  ctx.strokeStyle='#4a293a';ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle=side<0?'#ee806e':'#ffb186';ctx.fill();ctx.restore();
 }
}
function drawUltimateMiss127(f){
 const fx=f.ultimateMiss127;if(!fx)return;
 const age=clock75-fx.born;
 if(age<0||age>=40||f.hp<=0||f.hitstun>0||ended||f.combat58?.serial!==fx.serial)return;
 ctx.save();ctx.translate(fx.x,fx.y-Math.min(4,age*.17));
 ctx.globalAlpha=Math.min(1,(40-age)/9);ctx.lineJoin='round';ctx.lineCap='round';
 if(fx.runner)drawBrokenHeart127(1+Math.min(6,age*.48));
 else{
  const r=14+Math.min(7,age*.55);
  ctx.beginPath();ctx.arc(0,0,r,.20,2.50);ctx.moveTo(Math.cos(3.34)*r,Math.sin(3.34)*r);
  ctx.arc(0,0,r,3.34,5.65);
  ctx.strokeStyle='#272536';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=fx.color;ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(6,6);ctx.moveTo(6,-6);ctx.lineTo(-6,6);
  ctx.strokeStyle='#332839';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffe4bd';ctx.lineWidth=3;ctx.stroke();
 }
 const label='Miss';
 ctx.font='bold 17px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
 ctx.strokeStyle='#211d29';ctx.lineWidth=4;ctx.strokeText(label,0,23);
 ctx.fillStyle='#ffedc7';ctx.fillText(label,0,23);ctx.restore();
}
const beforeMissEffects127=drawHitEffects;
drawHitEffects=function(){
 beforeMissEffects127();
 for(const fighter of fighters)drawUltimateMiss127(fighter);
};
