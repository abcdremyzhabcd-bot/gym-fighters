// Once the round is decided, keep its fixed-step simulation for the actions already
// in flight. Only the captured scoreboard is shown or passed to the result screen.
(() => {
  let closing = null;
  let inFrame = false;
  const finish = finishRound72;
  const inScene = () => closing && closing.roster === fighters && screen108 === 'fight';

  function hasAction() {
    return battle173.inFlight || hitStop > 0 || shots58.length || objects69.length || impacts75.length ||
      fx58.length || hitEffects.length || particles.length || fighters.some(f =>
        f.huiSeal || f.attack || f.stun > 0 || f.hitstun > 0 || f.jumpWindup > 0 || f.y < 0 ||
        f.vy < 0 || f.land > 0 || f.bottleDebris ||
        (f.chinSplash && clock75-f.chinSplash.born < 14) ||
        (f.daimonPhoneMark && clock75-f.daimonPhoneMark.born < f.daimonPhoneMark.life) ||
        (f.ultimateMiss127 && clock75-f.ultimateMiss127.born < 40) || f.ultimateTitle);
  }

  function restoreScore(state) {
    state.roster.forEach((f,i) => { f.hp = state.health[i]; f.energy = state.energy[i]; });
  }
  function prepareActors() {
    // Captures, cart pushes and authored follow-up hits use a living target for
    // choreography. These temporary values are scoped to a presentation frame.
    for (const f of fighters) f.hp = MAX_HP;
  }
  finishRound72 = function(reason) {
    if (inScene()) return;
    if (screen108 !== 'fight' || ended || !running || !hasAction()) return finish(reason);
    const heldPose = {};
    for (const [i,f] of fighters.entries()) {
      if (f.guard) heldPose[i===0?'KeyE':'KeyI'] = true;
      if (f.crouch) heldPose[i===0?'KeyS':'ArrowDown'] = true;
    }
    closing = {reason, roster:fighters, heldPose, health:fighters.map(f=>f.hp), energy:fighters.map(f=>f.energy)};
    keys = {...heldPose}; jumpTap = {};
    for (const f of fighters) {
      f.bufferedAttack = ''; f.input91 = []; f.landing98 = [];
      f.jumpBuffer98 = null; f.queue90 = null;
    }
    if (inFrame) prepareActors();
  };
  const frame = runRoundFrame72;
  runRoundFrame72 = function(t) {
    inFrame = true;
    if (closing && !inScene()) closing = null;
    if (inScene()) prepareActors();
    try { return frame(t); }
    finally {
      if (inScene()) restoreScore(closing);
      inFrame = false;
    }
  };
  const tickClock = tickRound72;
  tickRound72 = function(now) { if (!inScene()) return tickClock(now); };

  const think = cpuThink;
  cpuThink = function(...args) {
    if (!inScene()) return think(...args);
    // These counters also advance projectiles and hit art in two-player games.
    sim58++; advanced58 = true;
    keys = {...closing.heldPose}; jumpTap = {};
  };
  const attack = Fighter.prototype.startAttack;
  Fighter.prototype.startAttack = function(...args) {
    if (!inScene()) return attack.apply(this,args);
  };
  const controls = new Set(['KeyA','KeyD','KeyW','KeyS','KeyE','KeyF','KeyG','KeyH',
    'ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyI','KeyJ','KeyK','KeyL']);
  window.addEventListener('keydown',event=>{
    if (inScene() && controls.has(event.code)) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  },true);

  const drawHud = hud;
  hud = function() {
    if (!inScene()) return drawHud();
    const state=closing;
    const health=fighters.map(f=>f.hp), energy=fighters.map(f=>f.energy);
    restoreScore(state);
    try { return drawHud(); }
    finally { fighters.forEach((f,i)=>{f.hp=health[i];f.energy=energy[i];}); }
  };
  const advance = advancePresentation;
  advancePresentation = function() {
    const result = advance();
    if (inScene() && !hasAction()) {
      const state=closing;
      restoreScore(state);
      closing=null;
      finish(state.reason);
    }
    return result;
  };
})();

battle173.install();
