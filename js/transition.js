// Keep the finished result visible while the next match loads. The V106
// wrapper removed the result class before begin() completed, exposing the
// legacy result card during that asynchronous interval.
begin=async function(...args){
 clearFinishHold();
 try{return await beginBefore106(...args)}
 catch(error){
  running=false;ended=false;starting=false;
  const startButton=document.querySelector('#start');startButton.disabled=false;startButton.textContent=gameMode==='cpu'?'挑战电脑　↗':'开始对战　↗';
  document.querySelector('#ovTitle').textContent='角色资源加载失败';
  document.querySelector('#ovText').textContent='下一局所需的角色资源未能加载，请检查本地服务后重试。';
  document.querySelector('#ovBtn').textContent='知道了';overlay.classList.remove('hidden');
  console.error('开始下一局时资源加载失败',error);
 }
 finally{overlay.classList.remove('result106')}
};
const textBefore107=text91;
text91=function(){textBefore107();document.title='热血健身房 · 结算衔接';document.querySelector('.sub').textContent='五人对战 · 100秒 · 结算衔接优化';panel91.querySelector('a').href='#'};
text91();
