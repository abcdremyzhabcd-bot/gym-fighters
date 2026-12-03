// Pose names are shared by the full-body photo atlas and the combat timeline.
// Durations below are our game's 60 Hz simulation steps.
const huiMoves = (() => {
  const targetHeight = .90;
  const bindTicks = 60;
  const move = (pose, ticks, contact) => ({pose, ticks, contact});
  const attack = (pose,ticks,weight,options={}) => move(pose,ticks,{weight,...options});
  const normal = (ready,wind,peak,tag) => [
    move(ready,2),move(wind,3),attack(peak,5,1,tag),move(wind,3),move(ready,4)
  ];
  const actions = {
    'stand-punch': normal('ready','jab-load','jab',{}),
    'stand-kick': normal('ready','knee','side-kick',{kick:true}),
    'crouch-punch': normal('low','low-load','low-jab',{low:true}),
    'crouch-kick': normal('low','low-load','sweep',{kick:true,low:true}),
    'air-punch': normal('jump','jump-load','air-jab',{overhead:true}),
    'air-kick': normal('jump','jump-load','air-kick',{kick:true,overhead:true}),
    'special-punch': [move('ready',3),move('taunt',4),move('tongue',2),
      attack('tongue',12,1,{action:'tongue'}),move('tongue',5),move('taunt',4),move('ready',5)],
    'special-back-punch': [move('ready',3),move('reach',5),move('clasp',6),
      move('pivot',5),attack('arm-lock',5,1,{action:'throw'}),move('pivot',5),move('ready',6)],
    'special-front-kick': [move('ready',2),move('low-load',3),move('slide-load',4),
      attack('slide',12,1,{kick:true,low:true,stop71:5}),move('sweep',3),
      move('slide-load',4),move('low',3),move('ready',3)],
    'special-kick': [move('ready',2),move('low-load',3),move('knee',3),
      attack('vertical',12,1,{kick:true,stop71:6}),move('jump',6),move('low-load',4),move('ready',4)]
  };
  const landings = [];
  const ultimate = [move('ready',3),move('reach',8),move('clasp',6),move('tackle',6),
    move('pin',6),move('rise',5)];
  let tick=ultimate.reduce((sum,f)=>sum+f.ticks,0);
  // Each landing follows an independent rise, apex and descent. Give the
  // opening and closing jumps more air time and a longer impact exposure.
  for (const [index,span] of [16,14,13,13,12,12,12,13,15,24].entries()) {
    const last=index===9;
    const up=Math.floor(span*.36), top=Math.floor(span*.24), down=span-up-top;
    const start=tick, apex=start+up, release=apex+top, impact=release+down;
    landings.push({start,apex,release,impact,height:last?69:index===0?49:33+index%3*4});
    ultimate.push(move('rise',up),move('tuck',top),move('descend',down),
      attack('seat',last?8:3,last?.235:.085,{action:'seat',beat:index,push:0,stop71:last?8:2}));
    tick=impact+(last?8:3);
  }
  ultimate.push(move('rise',5),move('low',5),move('ready',6));
  actions.ultimate=ultimate;
  const names={'special-punch':'毒舌点穴','special-back-punch':'回身锁臂',
    'special-front-kick':'贴地滑铲','special-kick':'垂直飞箭',ultimate:'屁拳重击'};
  function compile(key,poseIds) {
    return actions[key].map(({pose,ticks,contact})=>{
      const id=poseIds[pose];
      if (!Number.isInteger(id)) throw new Error('缺少完整人物帧 '+pose);
      return contact?[id,ticks,{...contact}]:[id,ticks];
    });
  }
  function seatHeight(t) {
    const jump=landings.find(j=>t>=j.start && t<j.impact);
    if (!jump) return 0;
    if (t<jump.apex) return jump.height*(1-(1-(t-jump.start)/(jump.apex-jump.start))**2);
    if (t<jump.release) return jump.height;
    return jump.height*(1-((t-jump.release)/(jump.impact-jump.release))**2);
  }
  function tongueLength(t) {
    if(t<9 || t>26) return 0;
    if(t<=20) return 170*(t-8)/12;
    return 170*(26-t)/6;
  }
  // A status belongs to this defender and this round. Its owner may recover
  // before it expires. Resolve only once, even if both hit checks run.
  function seal(target,round,now,damage,pose) {
    if (target.huiSeal?.round===round) return false;
    target.huiSeal={round,until:now+bindTicks,damage,pose};
    return true;
  }
  function advanceSeal(target,round,now) {
    const mark=target.huiSeal;
    if (!mark) return false;
    if (mark.round!==round || target.hp<=0) {delete target.huiSeal;return false;}
    if (now<mark.until) return true;
    delete target.huiSeal;
    target.hp=Math.max(0,target.hp-mark.damage);
    return false;
  }
  function scaleFromRunner(runnerHeight, neutralHeight) {
    if (!(runnerHeight>0 && neutralHeight>0)) throw new Error('身高校准需要两张中立帧');
    return runnerHeight*targetHeight/neutralHeight;
  }
  return {targetHeight,bindTicks,actions,names,landings,compile,seatHeight,tongueLength,
    seal,advanceSeal,scaleFromRunner};
})();
if(typeof module!=='undefined' && module.exports) module.exports=huiMoves;
