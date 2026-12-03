// Absolute neutral-pose height on the game's 960-pixel stage.
const rosterStandard=230;
const rosterHeight=[.91,.95,.96,.99,.89,1,.81];
const originalRunnerPixels=groundedBounds[0].h*runnerScale({c:chars[runnerIndex]});
const portraitHeight=i=>rosterStandard*rosterHeight[i]/originalRunnerPixels;
let calibratedHeights=null;
function applyRosterHeights(){
  if(calibratedHeights)return true;
  if(!groundedWalk.naturalWidth || !huiArt.step.naturalWidth)return false;
  const previous=chars.map((_,i)=>{
    const f=new Fighter(400,i,1,0),v=getFighterVisualFrame(f);
    if(!v?.sprite || !spriteWidth(v.sprite))return 0;
    return getPoseBounds(v.sprite,v.cols,v.rows)[v.pose].h*v.scale;
  });
  if(previous.some(h=>!h))return false;
  calibratedHeights=rosterHeight.map(r=>rosterStandard*r);
  chars.forEach((c,i)=>{
    const factor=calibratedHeights[i]/previous[i];
    c.height*=factor;
    c.hurtHeights58={stand:c.hurtHeights58.stand*factor,crouch:c.hurtHeights58.crouch*factor};
    if(i===huiIndex)huiScale*=factor;
  });
  return true;
}
