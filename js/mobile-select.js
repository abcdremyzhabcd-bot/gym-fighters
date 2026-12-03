// Phones use one-player selection; every selection picks a different AI fighter.
(() => {
  if (!document.body.classList.contains('mobile113')) return;
  const randomOpponent = player => {
    const n = Math.floor(Math.random() * (chars.length - 1));
    return n >= player ? n + 1 : n;
  };
  const guide = document.createElement('div');
  guide.className = 'mobile-guide121';
  guide.innerHTML = '<strong>操作与出招</strong><span>摇杆：左右移动 · 上跳 · 下蹲　　拳／腿：普通攻击　　防：格挡</span><span>下 → 下前 → 前 + 拳或腿：前向必杀　　下 → 下后 → 后 + 拳或腿：后向必杀</span><span>能量满后点「终极」释放大招；前后以人物面向为准。</span>';
  select108.querySelector('.bottomrow').before(guide);
  select108.querySelector('.select-head strong').textContent = '选择你的角色 · 电脑随机选择对手';
  select108.querySelector('.select-head').append(document.querySelector('#sound'));
  const priorInstructions = instructions108;
  instructions108 = function () {
    priorInstructions();
    document.querySelector('.help').textContent = '点击角色，电脑会从其他角色中随机选一位。';
  };
  instructions108();
  select108.addEventListener('click', event => {
    if (!ready108) return; // The loading-screen selector handles its own state.
    const card = event.target.closest?.('#cards .card');
    if (!card) return;
    const index = Number(card.dataset.i);
    if (!Number.isInteger(index) || index < 0 || index >= chars.length) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    active = 0;
    gameMode = 'cpu';
    chosen = [index, randomOpponent(index)];
    renderSelect();
    readyMessage108.textContent = '已随机选择电脑角色，可以开始对战。';
  }, true);
  const priorShowSelect = showSelect108;
  showSelect108 = function (...args) {
    const result = priorShowSelect(...args);
    gameMode = 'cpu';
    active = 0;
    if (chosen[0] === chosen[1]) chosen[1] = randomOpponent(chosen[0]);
    renderSelect();
    if (ready108) readyMessage108.textContent = '选择角色后即可挑战电脑。';
    return result;
  };
  if (ready108) {
    gameMode = 'cpu'; active = 0;
    chosen[1] = randomOpponent(chosen[0]);
    renderSelect();
  }
})();
