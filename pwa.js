(() => {
  const host=document.querySelector('.selectbox');
  const panel=document.createElement('div');panel.className='offline122';
  panel.innerHTML='<span id="offline122-status" role="status">正在检查离线状态…</span><button type="button" id="offline122-prepare">准备离线版</button><small id="offline122-help"></small>';
  host.append(panel);
  const status=panel.querySelector('#offline122-status'),button=panel.querySelector('#offline122-prepare'),help=panel.querySelector('#offline122-help');
  const wechat=/MicroMessenger/i.test(navigator.userAgent),ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  help.textContent=wechat?'请在菜单中选择 Safari 打开，再添加到主屏幕。':ios&&!navigator.standalone?'在 Safari 分享菜单中选择“添加到主屏幕”；添加后联网打开一次并准备离线版。':'准备完成后可离线打开。';
  function show(text,enabled){status.textContent=text;button.disabled=!enabled;}
  function ask(worker){
    return new Promise((resolve,reject)=>{
      const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('状态检查超时')),10000);
      channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
      worker.postMessage('STATUS122',[channel.port2]);
    });
  }
  function active(reg){
    return new Promise((resolve,reject)=>{
      const worker=reg.installing||reg.waiting||reg.active;
      if(!worker){reject(new Error('离线服务未启动'));return}
      let done=false;
      const timer=setTimeout(()=>finish(new Error('下载超时，请重试')),600000);
      function finish(error){if(done)return;done=true;clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve(worker)}
      function check(){if(worker.state==='activated')finish();else if(worker.state==='redundant')finish(new Error('离线资源未能下载完成'))}
      worker.addEventListener('statechange',check);check();
    });
  }
  async function verify(reg){const worker=await active(reg);const data=await ask(worker);return data?.version==='gym-offline-v202-mobile-1'&&data.ready===true}
  if(!('serviceWorker' in navigator)||!window.isSecureContext){
    show('当前打开方式不支持离线准备。',false);help.textContent='请通过 HTTPS 链接在 Safari 中打开。';return;
  }
  navigator.serviceWorker.addEventListener('message',event=>{
    if(event.data?.type==='OFFLINE_PROGRESS122'&&button.disabled)status.textContent=`正在准备离线版 ${event.data.done}/${event.data.total}，请保持页面打开…`;
  });
  async function inspect(){
    try{
      const reg=await navigator.serviceWorker.getRegistration(new URL('./index.html',location.href).href);
      if(reg?.active && await verify(reg)){show('离线版已准备好。',true);button.textContent='重新检查';return}
    }catch(_){}
    show('首次使用需联网准备离线版。',true);
  }
  button.addEventListener('click',async()=>{
    show('正在准备离线版，请保持页面打开…',false);
    try{
      let reg=await navigator.serviceWorker.getRegistration(new URL('./index.html',location.href).href);
      if(reg?.active&&!reg.installing&&!await verify(reg)){await reg.unregister();reg=null}
      reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
      if(!await verify(reg))throw new Error('离线文件不完整');
      show('离线版已准备好。',true);button.textContent='重新检查';
    }catch(error){show('离线准备失败，请联网后重试。',true);button.textContent='重试';console.error('离线准备失败',error)}
  });
  inspect();
})();
