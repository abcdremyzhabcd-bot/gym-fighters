/* Count actual image completions; never simulate a percentage with a timer. */
(() => {
  const startup=document.querySelector('#startup-loading188');if(startup)startup.remove();
  const box=document.createElement('div');box.className='game-loading188';box.setAttribute('role','status');
  box.innerHTML='<div><strong>正在加载游戏资源…</strong><output>0%</output><small></small></div><progress max="100" value="0" aria-label="游戏资源加载进度"></progress>';
  readyMessage108.after(box);
  const style=document.createElement('style');style.textContent='.game-loading188{flex:none;margin:4px 0 6px;color:#f6d5a6;font:12px/1.4 system-ui}.game-loading188[hidden]{display:none!important}.game-loading188>div{display:flex;align-items:center;gap:9px;min-width:0}.game-loading188 strong{white-space:nowrap}.game-loading188 output{font-weight:800;font-variant-numeric:tabular-nums}.game-loading188 small{color:#becbbd;font-size:10px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.game-loading188 progress{display:block;width:100%;height:7px;margin-top:4px;accent-color:#e99b56;border:0;border-radius:5px;overflow:hidden}.game-loading188 progress::-webkit-progress-bar{background:#344236;border-radius:5px}.game-loading188 progress::-webkit-progress-value{background:#e99b56;border-radius:5px;transition:width .2s linear}body.mobile113 .game-loading188{font-size:10px;margin:0 0 2px;line-height:13px}body.mobile113 .game-loading188 progress{height:5px;margin-top:2px}.game-loading188[data-failed="true"] strong{color:#ff9e89}';
  document.head.append(style);
  let completeAt=0;
  function paint(){
    const failed=!ready108&&/失败/.test(readyMessage108.textContent),busy=!ready108||launching108;
    if(!busy&&!completeAt)completeAt=performance.now();if(busy)completeAt=0;
    box.hidden=screen108!=='select'||(!busy&&performance.now()-completeAt>1200);
    if(box.hidden)return;
    box.dataset.failed=String(failed);
    const {done=0,total=0}=window.gameLoading114||{},ratio=total?Math.min(99,Math.floor(done/total*100)):0;
    const percent=!busy?100:ratio;
    box.querySelector('strong').textContent=failed?'资源加载失败，请刷新重试':launching108?'正在准备对战…':!busy?'游戏资源已就绪':'正在加载游戏资源…';
    box.querySelector('output').textContent=percent+'%';box.querySelector('progress').value=percent;
    box.querySelector('small').textContent=total?'已加载 '+done+' / '+total+' 项':'正在获取资源清单…';
  }
  paint();setInterval(paint,200);
})();
