(() => {
  'use strict';
  const mappings = [
    {left:'KeyA', right:'KeyD', up:'KeyW', down:'KeyS', punch:'KeyF', kick:'KeyG', guard:'KeyE', ultimate:'KeyH'},
    {left:'ArrowLeft', right:'ArrowRight', up:'ArrowUp', down:'ArrowDown', punch:'KeyJ', kick:'KeyK', guard:'KeyI', ultimate:'KeyL'}
  ];
  let enabled = matchMedia('(pointer: coarse)').matches, player = 0, stickPointer = null;
  const physical = new Set(), owners = new Map(), pointers = new Map(), actionSets = [];
  const controlled = new Set(mappings.flatMap(m => Object.values(m)));
  const bar = document.querySelector('.matchbar108');
  pauseButton.classList.add('touch-pause110'); bar.append(pauseButton);
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'touch-toggle110'; bar.append(toggle);
  const side = document.createElement('button');
  side.type = 'button'; side.className = 'touch-side110'; bar.append(side);
  const layer = document.createElement('div');
  layer.className = 'touch-layer110';
  layer.innerHTML = `<div class="touch-stick110" aria-label="移动摇杆"><span class="touch-arrow110 up">▲</span><span class="touch-arrow110 down">▼</span><span class="touch-arrow110 left">◀</span><span class="touch-arrow110 right">▶</span><span class="touch-knob110"></span></div><div class="touch-actions110"><button type="button" data-action="ultimate" aria-label="终极大招">终极</button><button type="button" data-action="guard" aria-label="格挡">防</button><button type="button" data-action="punch" aria-label="拳">拳</button><button type="button" data-action="kick" aria-label="腿">腿</button></div><div class="touch-hint110">摇杆移动 · 下前／下后＋拳或腿</div>`;
  document.body.append(layer);
  const stick = layer.querySelector('.touch-stick110'), knob = layer.querySelector('.touch-knob110');
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, {code, key:code.startsWith('Key')?code.slice(3).toLowerCase():code, bubbles:true, cancelable:true}));
  function setPointer(id, next) {
    const old = pointers.get(id) || new Set();
    for (const code of old) if (!next.has(code)) {
      const set = owners.get(code); if (set) {set.delete(id); if (!set.size) {owners.delete(code); if (!physical.has(code)) send('keyup', code);}}
    }
    for (const code of next) if (!old.has(code)) {
      let set = owners.get(code); if (!set) {set = new Set(); owners.set(code, set);}
      const first = !set.size; set.add(id); if (first && !physical.has(code)) send('keydown', code);
    }
    if (next.size) pointers.set(id, next); else pointers.delete(id);
  }
  function releaseAll() {
    for (const id of [...pointers.keys()]) setPointer(id, new Set());
    for (const set of actionSets) set.clear();
    stickPointer = null; knob.style.transform = ''; stick.classList.remove('pressed');
    layer.querySelectorAll('.pressed').forEach(el => el.classList.remove('pressed'));
  }
  window.addEventListener('keydown', e => {if (e.isTrusted && controlled.has(e.code)) physical.add(e.code)}, true);
  window.addEventListener('keyup', e => {
    if (!e.isTrusted || !controlled.has(e.code)) return;
    physical.delete(e.code);
    if (owners.has(e.code)) {e.preventDefault(); e.stopImmediatePropagation();}
  }, true);
  function live() {return enabled && document.body.dataset.screen === 'fight' && (running || window.friendMatch?.guestFight) && !ended && !paused && overlay.classList.contains('hidden');}
  function update() {
    if (gameMode === 'cpu' && player !== 0) {releaseAll(); player = 0;}
    const visible = live();
    if (!visible && pointers.size) releaseAll();
    layer.classList.toggle('visible', visible);
    toggle.textContent = enabled ? '触控：开' : '触控：关';
    toggle.setAttribute('aria-pressed', String(enabled));
    side.hidden = !enabled || gameMode === 'cpu';
    side.textContent = '触控：玩家 ' + (player + 1);
    document.body.classList.toggle('touch-fight110', visible);
  }
  toggle.addEventListener('click', () => {releaseAll(); enabled = !enabled; update();});
  side.addEventListener('click', () => {releaseAll(); player = 1 - player; update();});
  function position(e) {
    const rect = stick.getBoundingClientRect(), radius = rect.width * .5;
    let x = e.clientX - (rect.left + radius), y = e.clientY - (rect.top + radius);
    if (document.body.classList.contains('software-rotated113')) { x = e.clientY - (rect.top + radius); y = rect.left + radius - e.clientX; }
    const distance = Math.hypot(x,y), limit = radius * .56;
    if (distance > limit) {x *= limit/distance; y *= limit/distance;}
    knob.style.transform = `translate(${x}px, ${y}px)`;
    const dead = radius * .20, map = mappings[player], next = new Set();
    if (x < -dead) next.add(map.left); else if (x > dead) next.add(map.right);
    if (y < -dead) next.add(map.up); else if (y > dead) next.add(map.down);
    setPointer('stick', next);
  }
  stick.addEventListener('pointerdown', e => {
    if (!live() || stickPointer !== null) return;
    e.preventDefault(); stickPointer = e.pointerId; stick.setPointerCapture(e.pointerId); stick.classList.add('pressed'); position(e);
  });
  stick.addEventListener('pointermove', e => {if (e.pointerId === stickPointer) {e.preventDefault(); position(e);}});
  function endStick(e) {if (e.pointerId !== stickPointer) return; e.preventDefault(); stickPointer = null; setPointer('stick', new Set()); knob.style.transform = ''; stick.classList.remove('pressed');}
  ['pointerup','pointercancel','lostpointercapture'].forEach(type => stick.addEventListener(type, endStick));
  layer.querySelectorAll('[data-action]').forEach(button => {
    const active = new Set();
    actionSets.push(active);
    button.addEventListener('pointerdown', e => {
      if (!live()) return; e.preventDefault(); button.setPointerCapture(e.pointerId);
      active.add(e.pointerId); button.classList.add('pressed'); setPointer('button-'+e.pointerId, new Set([mappings[player][button.dataset.action]]));
    });
    function end(e) {if (!active.delete(e.pointerId)) return; e.preventDefault(); setPointer('button-'+e.pointerId, new Set()); if (!active.size) button.classList.remove('pressed');}
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => button.addEventListener(type, end));
  });
  window.addEventListener('resize', releaseAll);
  window.addEventListener('blur', () => {releaseAll(); physical.clear();});
  document.addEventListener('visibilitychange', () => {if (document.hidden) {releaseAll(); physical.clear();}});
  new MutationObserver(update).observe(document.body, {attributes:true,attributeFilter:['data-screen']});
  new MutationObserver(update).observe(overlay, {attributes:true,attributeFilter:['class']});
  pauseButton.addEventListener('click', () => setTimeout(update, 0));
  window.addEventListener('keydown', e => {if(e.code === 'Space') setTimeout(update, 0)});
  setInterval(update, 250);
  const help = document.querySelector('.help');
  const oldInstructions = instructions108;
  instructions108 = function() {oldInstructions(); help.textContent += ' 手机可直接点选角色；单人游戏请选择对战 AI。';};
  instructions108(); update();
})();
