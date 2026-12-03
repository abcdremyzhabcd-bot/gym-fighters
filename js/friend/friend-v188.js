(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const entry = document.createElement('button');
  entry.className='friend-entry'; entry.textContent='好友对战';
  $('.mode-row').prepend(entry);
  const room=document.createElement('section');
  room.className='friend-room'; room.hidden=true;
  room.setAttribute('role','dialog'); room.setAttribute('aria-label','好友对战');
  room.innerHTML='<div class="friend-box"><h2>好友对战</h2><p class="friend-room-status" role="status"></p><label data-pick>我的角色　<select aria-label="我的角色"></select></label><p data-other></p><label data-invite hidden>邀请链接<input aria-label="邀请链接" readonly></label><button data-copy hidden>复制邀请链接</button><button class="primary" data-main></button><button data-exit>返回选人</button><small data-note>对局中请保持游戏在前台，切到后台会暂停双方。</small></div>';
  ($('.mobile-shell113')||document.body).append(room);
  const pick=$('select',room), status=$('[role=status]',room), main=$('[data-main]',room);
  const copy=$('[data-copy]',room), invite=$('[data-invite]',room), field=$('input',room);
  const share=document.createElement('button');
  share.hidden=true;share.textContent='微信邀请';copy.before(share);
  const systemShare=document.createElement('button');
  systemShare.hidden=true;systemShare.textContent='系统分享';copy.before(systemShare);
  const shareHelp=document.createElement('p');
  shareHelp.className='friend-share-help';shareHelp.hidden=true;shareHelp.setAttribute('role','status');
  shareHelp.textContent='切换到微信，打开要邀请的好友聊天，粘贴并发送链接。发送后返回这里等待好友加入。';
  copy.after(shareHelp);
  const inWechat=/MicroMessenger/i.test(navigator.userAgent);
  const wechatGuide=document.createElement('aside');
  wechatGuide.className='friend-wechat-guide';wechatGuide.hidden=true;
  wechatGuide.setAttribute('role','dialog');wechatGuide.setAttribute('aria-label','微信转发邀请');
  wechatGuide.innerHTML='<div><strong>点微信右上角的“…”</strong><p>选择“发送给朋友”，再选要邀请的好友。</p><p>当前网页已包含房间邀请，发送后回到这里等待即可。</p><button type="button">知道了，返回房间</button></div>';
  document.body.append(wechatGuide);
  wechatGuide.querySelector('button').onclick=()=>{wechatGuide.hidden=true;};
  if(inWechat){
    share.textContent='微信转发邀请';
    shareHelp.textContent='点微信右上角“…” → “发送给朋友”，选择好友发送当前网页。发送后返回此页继续等待。';
  }
  for (const [i,c] of chars.slice(0,7).entries()) pick.add(new Option(c.name,i));
  const codesA=['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyE','KeyH'];
  const codesB=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyI','KeyL'];
  const idMatch=/^#friend=(gym-[a-f0-9]{32})$/;
  const requested=new URL(location.href).searchParams.get('friend')||idMatch.exec(location.hash)?.[1]||'';
  const ownerKey='gym-friend-owner-v183';
  let owner=null;
  try{
    const saved=JSON.parse(sessionStorage.getItem(ownerKey));
    if(saved?.id===requested&&Date.now()-saved.savedAt<7200000&&Number.isInteger(saved.pick)&&saved.pick>=0&&saved.pick<7)owner=saved;
  }catch{}
  const remoteEvent=new WeakSet();
  let target=!owner&&/^gym-[a-f0-9]{32}$/.test(requested)?requested:'', peerLib, session;
  if(owner)pick.value=owner.pick;
  // Shared lobby/WeChat UI is assembled above this session implementation.
  const roomButton=document.createElement('button');roomButton.className='friend-room-button';roomButton.textContent='房间与邀请';roomButton.hidden=true;$('.matchbar108').append(roomButton);
  const continueButton=document.createElement('button');continueButton.textContent='继续对战';continueButton.hidden=true;main.after(continueButton);continueButton.onclick=()=>{room.hidden=true;};
  const netLabel=document.createElement('div');netLabel.className='friend-latency187';netLabel.hidden=true;$('.matchbar108').prepend(netLabel);
  const reloadButton=document.createElement('button');reloadButton.textContent='重新加载游戏';reloadButton.hidden=true;main.after(reloadButton);reloadButton.onclick=()=>location.reload();
  const loading=document.createElement('div');loading.className='friend-loading188';loading.hidden=true;
  loading.setAttribute('role','status');loading.setAttribute('aria-live','polite');
  loading.innerHTML='<div><strong>正在加载角色资源…</strong><output>0%</output></div><progress max="100" value="0" aria-label="角色资源加载进度"></progress><small></small>';
  main.before(loading);
  function loadingProgress(s){
    loading.hidden=!(s?.phase==='lobby'&&(!ready108||s.preparing));
    if(loading.hidden)return;
    const stats=window.gameLoading114||{},done=stats.done||0,total=stats.total||0;
    const percent=total?Math.min(99,Math.floor(done/total*100)):0;
    loading.querySelector('strong').textContent=ready108?'正在准备本场角色…':'正在加载角色资源…';
    loading.querySelector('output').textContent=percent+'%';loading.querySelector('progress').value=percent;
    loading.querySelector('small').textContent=total?'已加载 '+done+' / '+total+' 项 · 请保持页面打开':'正在获取资源清单，请保持页面打开';
  }
  const notice=document.createElement('div');notice.className='friend-connection-notice';notice.hidden=true;notice.setAttribute('role','status');$('.gamebox').append(notice);
  function send(s,m){if(s.conn?.open)s.conn.send(m);}
  function syncPause(s){
    if(s!==session)return;
    const hold=!!(s.localHidden||s.remoteHidden||s.networkWaiting||s.stateWaiting);
    if(hold!==!!s.linkPaused){
      if(hold){s.savedPause=paused;paused=true;}else paused=!!s.savedPause;
      s.linkPaused=hold;resetControls(s);keys={};jumpTap={};accumulator=0;last=performance.now();roundClock72.last=last;
    }
    notice.hidden=s.phase!=='fight'||!hold;
    notice.textContent=s.localHidden?'已暂停，返回游戏后继续。':s.remoteHidden?'好友已切到后台，等待返回…':s.networkWaiting?'网络暂时中断，正在等待连接…':'正在恢复对战同步…';
  }
  function emit(type,code){const e=new KeyboardEvent(type,{code,bubbles:true,cancelable:true});remoteEvent.add(e);window.dispatchEvent(e);}
  function resetControls(s){
    if(!s.host){if(s.held.size)send(s,{t:'release',round:s.round,seq:++s.inputSeq});s.held.clear();s.pending=[];return;}
    for(const code of s.held)emit('keyup',code);s.held.clear();
  }
  function show(s,message){
    room.hidden=false;status.textContent=message;if(s)s.message=message;
    loadingProgress(s);
    reloadButton.hidden=!/加载失败|加载超时|版本不同/.test(message);
    roomButton.hidden=!s;continueButton.hidden=s?.phase!=='fight';
    const ready=s?.phase==='lobby',hasLink=!!(s?.host&&s.link);
    invite.hidden=copy.hidden=share.hidden=!hasLink;
    systemShare.hidden=!hasLink||inWechat||typeof navigator.share!=='function';
    shareHelp.hidden=!(inWechat&&hasLink);if(hasLink)field.value=s.link;
    pick.disabled=!!s&&(s.prepared||s.preparing||!['connect','lobby','wait'].includes(s.phase));
    const other=$('[data-other]',room);other.hidden=!ready;
    if(ready)other.textContent='对手：'+chars[s.other].name+(s.remoteReady?' · 已准备':' · 未准备');
    main.hidden=!!s&&!ready;main.disabled=!!(ready&&(s.prepared||s.preparing||s.other===Number(pick.value)));
    main.textContent=s?(s.preparing?(!ready108?'正在加载角色…':'正在准备角色…'):s.prepared?'已准备':'准备对战'):(target?'加入好友房间':'创建房间');
    $('[data-exit]',room).textContent=s?'离开房间':'返回选人';
  }
  function clearInvitation(){owner=null;try{sessionStorage.removeItem(ownerKey);}catch{}const url=new URL(location.href);url.searchParams.delete('friend');if(idMatch.test(url.hash))url.hash='';history.replaceState(null,'',url.href);}
  function close(s,message){
    if(s!==session)return;resetControls(s);session=null;clearTimeout(s.timer);clearInterval(s.health);
    s.state?.close();s.conn?.close();s.peer?.destroy();FriendState187.reset(false);
    notice.hidden=netLabel.hidden=roomButton.hidden=wechatGuide.hidden=true;document.body.classList.remove('friend-room-active');
    if(ready108)showSelect108();if(message)show(null,message);else{room.hidden=true;target='';clearInvitation();}
  }
  function deadline(s,message,ms=35000){clearTimeout(s.timer);s.timer=setTimeout(()=>close(s,message),ms);}
  function lobby(s,message){s.phase='lobby';s.prepared=s.remoteReady=s.preparing=false;show(s,message||'选择角色后，双方点击准备。');}
  function updateLobby(s){
    if(s.phase!=='lobby')return;
    const message=s.other===Number(pick.value)?'双方选择了同一角色，请换一个角色。':
      s.preparing?(!ready108?'正在加载角色资源，完成后自动准备，请保持页面打开。':'正在准备角色…'):
      s.prepared?'已准备，等待好友。':!ready108?'角色资源仍在加载，可点击准备，完成后自动进入对战。':'选择不同角色后，双方点击准备。';
    show(s,message);
    if(s.host&&s.prepared&&s.remoteReady&&s.other!==Number(pick.value))startHost(s);
  }
  function waitForResources(s,generation){
    return new Promise((resolve,reject)=>{
      const started=performance.now();
      function check(){
        if(session!==s||s.phase!=='lobby'||s.prepareGeneration!==generation)return reject(Error('准备已取消'));
        if(ready108)return resolve();
        if(/失败/.test(readyMessage108.textContent))return reject(Error('角色资源加载失败，请重新加载游戏。'));
        if(performance.now()-started>150000)return reject(Error('角色资源加载超时，请重新加载游戏。'));
        show(s,'正在加载角色资源，完成后自动准备。');
        setTimeout(check,250);
      }check();
    });
  }
  function loadPeer(){
    if(!peerLib)peerLib=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./js/friend/vendor/peerjs.min.js';script.onload=()=>resolve(window.Peer);script.onerror=()=>{peerLib=null;script.remove();reject(Error('联机组件读取失败。'));};document.head.append(script);});return peerLib;
  }
  function sendState(s,force=false){
    if(!s.host||s.phase!=='fight'||!s.conn?.open)return;
    const dedicated=s.state?.open&&s.remoteStateOpen,channel=dedicated?s.state:s.conn;
    const now=performance.now();if(!force&&now-(s.lastSnapshot||0)<1000/(dedicated?30:15))return;
    if((channel.dataChannel?.bufferedAmount||0)>(dedicated?65536:32768)){s.dropped++;return;}
    try{
      const text=JSON.stringify({v:187,t:'state',round:s.round,seq:++s.snapshotSeq,ack:s.inputAck,
        ackAge:Math.max(0,elapsed-(s.ackElapsed??elapsed)),stamp:now,view:FriendState187.capture()});
      if(text.length>240000)throw Error('同步数据超过限制');
      if(dedicated)s.state.send(text);else send(s,{t:'state-fallback',data:text});
      s.transport=dedicated?'state':'control';s.lastSnapshot=now;s.sentBytes+=text.length;s.sent++;
    }catch(e){console.error('State sync',e);close(s,'对战状态同步失败，请重新进入房间。');}
  }
  function acceptState(s,raw,transport='state'){
    if(session!==s||s.host)return;
    try{
      if(typeof raw!=='string'||raw.length>240000)return;
      const m=JSON.parse(raw);if(m.v!==187||m.t!=='state'||!Number.isInteger(m.seq)||m.seq<1)return;
      if(m.round===s.round+1&&s.phase==='lobby'){s.earlyState=raw;return;}
      if(s.phase!=='fight'||m.round!==s.round||m.seq<=s.receivedSeq)return;
      const view=FriendState187.decode(m.view);if(view.actors?.length!==2||view.actors.some((f,i)=>f.idx!==fighters[i]?.idx))throw Error('角色状态不一致');
      s.view=view;s.receivedSeq=m.seq;s.receivedAt=performance.now();s.stateAge=0;s.receivedBytes+=raw.length;s.received++;s.transport=transport;
      s.baseTime=Number.isFinite(s.clockOffset)?m.stamp-s.clockOffset:s.receivedAt-Math.min(250,(s.rtt||0)/2);
      const confirmed=s.commandTimes.get(m.ack);
      s.predictTime=confirmed?confirmed+Math.max(0,m.ackAge||0)*STEP:s.baseTime;
      s.pending=s.pending.filter(e=>e.seq>m.ack);
      if(s.stateWaiting){s.stateWaiting=false;syncPause(s);send(s,{t:'state-wait',active:false,round:s.round});}
      FriendState187.apply(view);FriendState187.replayAudio(view);
    }catch(e){console.error('State receive',e);close(s,'对战状态读取失败，请双方刷新后重试。');}
  }
  function bindState(s,conn){
    const previous=s.state;s.state=conn;s.repairedAt=performance.now();s.remoteStateOpen=false;previous?.close();
    conn.on('data',m=>acceptState(s,m));
    conn.on('open',()=>{
      if(session!==s||s.state!==conn)return;
      send(s,{t:'state-status',stateOpen:true});
      if(s.phase==='fight'){if(s.host)sendState(s,true);}
      else updateLobby(s);
    });
    const fallback=()=>{if(session===s&&s.state===conn){s.remoteStateOpen=false;send(s,{t:'state-status',stateOpen:false});if(s.host)sendState(s,true);}};
    conn.on('close',fallback);conn.on('error',fallback);
  }
  async function startHost(s){
    s.phase='starting';s.round++;s.inputAck=0;s.snapshotSeq=0;s.lastSnapshot=0;FriendState187.reset(false);show(s,'正在进入擂台…');
    const before=fighters;gameMode='pvp';chosen=[Number(pick.value),s.other];active=0;
    try{
      await start108.onclick();if(s!==session)return;if(fighters===before||screen108!=='fight')throw Error('角色资源读取失败。');
      s.phase='fight';room.hidden=true;netLabel.hidden=false;send(s,{t:'start',round:s.round,selection:chosen.slice()});syncPause(s);sendState(s,true);
    }catch(e){close(s,e.message);}
  }
  function startGuest(s,m){
    if(s.phase!=='lobby'||!s.prepared||m.round!==s.round+1||m.selection?.[1]!==Number(pick.value))return;
    s.round=m.round;s.phase='fight';s.receivedSeq=0;s.inputSeq=0;s.pending=[];s.commandTimes.clear();s.view=null;s.receivedAt=performance.now();
    gameMode='pvp';screen108='fight';running=false;paused=false;ended=false;FriendState187.reset(true);
    roundEntrance.cancel();clearFinishHold();overlay.classList.add('hidden');document.body.dataset.screen='fight';room.hidden=true;netLabel.hidden=false;
    syncPause(s);draw();canvas.focus({preventScroll:true});
    if(s.earlyState){const early=s.earlyState;s.earlyState=null;acceptState(s,early);}
  }
  function roundDone(s,winner){
    resetControls(s);s.phase='lobby';s.linkPaused=s.networkWaiting=s.stateWaiting=false;s.view=null;
    notice.hidden=netLabel.hidden=true;FriendState187.reset(false);showSelect108();
    lobby(s,winner===-1?'平局。准备后可以再来一局。':winner===(s.host?0:1)?'你赢了！准备后可以再来一局。':'对手获胜。准备后可以再来一局。');
  }
  const oldResult=showResult106;
  showResult106=function(result){
    oldResult(result);const s=session;if(!s?.host||s.phase!=='fight')return;
    const winner=result.draw?-1:result.winner;queueMicrotask(()=>{if(session===s&&s.phase==='fight'){send(s,{t:'result',round:s.round,winner});roundDone(s,winner);}});
  };
  function receive(s,m){
    if(s!==session||!m||typeof m!=='object')return;s.alive=Date.now();
    if(s.networkWaiting){s.networkWaiting=false;syncPause(s);}
    if(typeof m.hidden==='boolean'&&s.remoteHidden!==m.hidden){s.remoteHidden=m.hidden;syncPause(s);}
    if(typeof m.stateOpen==='boolean')s.remoteStateOpen=m.stateOpen;
    if(m.t==='ping'){send(s,{t:'pong',ts:m.ts,stamp:performance.now(),hidden:document.hidden});return;}
    if(m.t==='pong'){
      if(Number.isFinite(m.ts)){const now=performance.now();s.rtt=Math.max(0,now-m.ts);
        if(Number.isFinite(m.stamp)&&(!Number.isFinite(s.bestRtt)||s.rtt<=s.bestRtt+3)){
          s.bestRtt=Math.min(s.bestRtt??Infinity,s.rtt);s.clockOffset=m.stamp-(m.ts+now)/2;}}
      return;
    }
    if(m.t==='bye'||m.t==='busy'){close(s,m.t==='bye'?'好友已离开房间。':'好友房间已满。');return;}
    if(m.t==='state-status'){if(s.host)sendState(s,true);return;}
    if(m.t==='state-fallback'&&!s.host){acceptState(s,m.data,'control');return;}
    if(m.t==='hello'&&s.host&&s.phase==='wait'){
      if(m.v!==187||m.revision!==188){send(s,{t:'version'});close(s,'双方游戏版本不同，请双方重新加载游戏。');return;}
      send(s,{t:'seat',v:187,revision:188,pick:Number(pick.value)});clearTimeout(s.timer);lobby(s);send(s,{t:'lobby',pick:Number(pick.value)});return;
    }
    if(m.t==='version'){close(s,'双方游戏版本不同，请双方重新加载游戏。');return;}
    if(m.t==='seat'&&!s.host&&Number.isInteger(m.pick)&&m.pick>=0&&m.pick<7){
      if(m.v!==187||m.revision!==188){close(s,'双方游戏版本不同，请双方重新加载游戏。');return;}
      s.other=m.pick;if(Number(pick.value)===m.pick)pick.value=(m.pick+1)%7;
      send(s,{t:'pick',pick:Number(pick.value)});
      bindState(s,s.peer.connect(target,{reliable:false,serialization:'raw',label:'gym-state-v187'}));return;
    }
    if(m.t==='lobby'&&!s.host&&s.phase==='wait'){clearTimeout(s.timer);s.other=m.pick;lobby(s);return;}
    if(m.t==='pick'&&['sync','lobby'].includes(s.phase)&&Number.isInteger(m.pick)&&m.pick>=0&&m.pick<7){s.other=m.pick;s.prepareGeneration=(s.prepareGeneration||0)+1;s.preparing=s.remoteReady=s.prepared=false;updateLobby(s);return;}
    if(m.t==='ready'&&s.phase==='lobby'&&m.pick===s.other&&m.opponent===Number(pick.value)){s.remoteReady=true;updateLobby(s);return;}
    if(m.t==='start'&&!s.host){startGuest(s,m);return;}
    if(s.phase!=='fight'||m.round!==s.round)return;
    if(!s.host&&m.t==='result'&&[-1,0,1].includes(m.winner)){roundDone(s,m.winner);return;}
    if(s.host&&m.t==='state-wait'){s.stateWaiting=!!m.active;syncPause(s);sendState(s,true);return;}
    if(!s.host)return;
    if(!Number.isInteger(m.seq)||m.seq<=s.inputAck)return;s.inputAck=m.seq;s.ackElapsed=elapsed;
    if(m.t==='release'){resetControls(s);return;}
    if(m.t!=='key'||!Number.isInteger(m.i)||!codesB[m.i]||typeof m.down!=='boolean')return;
    const code=codesB[m.i];if(m.down===s.held.has(code))return;
    if(m.down)s.held.add(code);else s.held.delete(code);emit(m.down?'keydown':'keyup',code);
  }
  function monitor(s){
    if(s!==session)return;const gap=Date.now()-s.alive;
    if(!s.localHidden&&!s.remoteHidden&&gap>30000){close(s,'好友连接已中断，请重新进入房间。');return;}
    if(!s.localHidden&&!s.remoteHidden&&gap>6500&&!s.networkWaiting){s.networkWaiting=true;syncPause(s);}
    send(s,{t:'ping',ts:performance.now(),hidden:document.hidden,stateOpen:!!s.state?.open});
    if(!s.host&&s.conn?.open&&['lobby','fight'].includes(s.phase)&&!s.state?.open&&!s.localHidden&&!s.remoteHidden&&performance.now()-(s.repairedAt||0)>10000){
      bindState(s,s.peer.connect(target,{reliable:false,serialization:'raw',label:'gym-state-v187'}));
    }
    if(s.phase==='fight'){
      if(!s.host&&!s.localHidden&&!s.remoteHidden&&performance.now()-s.receivedAt>1200&&!s.stateWaiting){s.stateWaiting=true;syncPause(s);send(s,{t:'state-wait',round:s.round,active:true});}
      if(!s.host&&s.stateWaiting&&performance.now()-(s.repairedAt||0)>3500){s.repairedAt=performance.now();bindState(s,s.peer.connect(target,{reliable:false,serialization:'raw',label:'gym-state-v187'}));}
      netLabel.textContent='联机 · '+(Number.isFinite(s.rtt)?Math.round(s.rtt)+' ms':'连接中');
    }
  }
  function bind(s,conn){
    s.conn=conn;conn.on('data',m=>receive(s,m));conn.on('error',()=>close(s,'好友连接失败，请重试。'));conn.on('close',()=>close(s,'好友已断开连接。'));
    conn.on('open',()=>{if(s!==session)return;s.phase='wait';s.alive=Date.now();deadline(s,'好友未能建立对战连接，请重试。');s.health=setInterval(()=>monitor(s),1000);if(!s.host)send(s,{t:'hello',v:187,revision:188});show(s,'好友已连接，正在准备同步…');});
  }
  async function open(){
    const s=session={host:!target,phase:'connect',other:0,round:0,held:new Set(),link:'',localHidden:document.hidden,
      inputSeq:0,inputAck:0,pending:[],commandTimes:new Map(),receivedSeq:0,snapshotSeq:0,sentBytes:0,receivedBytes:0,sent:0,received:0,dropped:0};
    show(s,'正在连接房间服务…');deadline(s,'暂时无法连接房间服务，请检查网络后重试。');
    try{
      if(!window.RTCPeerConnection)throw Error('请用支持 WebRTC 的浏览器打开。');
      const random=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      const id=s.host&&owner?owner.id:(s.host?'gym-':'fighter-')+random;
      if(s.host&&inWechat&&new URL(location.href).searchParams.get('friend')!==id){
        owner={id,pick:Number(pick.value),savedAt:Date.now()};let saved=false;try{sessionStorage.setItem(ownerKey,JSON.stringify(owner));saved=true;}catch{}
        if(saved){const page=new URL(location.href);page.searchParams.set('friend',id);if(idMatch.test(page.hash))page.hash='';location.replace(page.href);return;}
      }
      const Peer=await loadPeer();if(s!==session)return;const peer=s.peer=new Peer(id,{debug:0});document.body.classList.add('friend-room-active');
      peer.on('open',()=>{
        if(s!==session)return;
        if(s.host){clearTimeout(s.timer);owner={id,pick:Number(pick.value),savedAt:Date.now()};try{sessionStorage.setItem(ownerKey,JSON.stringify(owner));}catch{}
          const current=new URL(location.href);current.searchParams.set('friend',id);if(idMatch.test(current.hash))current.hash='';history.replaceState(null,'',current.href);
          const url=new URL('play.html',location.href);url.searchParams.set('friend',id);s.link=url.href;show(s,'房间已创建，把邀请链接发给好友。');
        }else bind(s,peer.connect(target,{reliable:true,serialization:'json',label:'gym-friend-v187'}));
      });
      peer.on('connection',conn=>{
        if(s===session&&s.host&&s.conn?.open&&conn.peer===s.conn.peer&&conn.label==='gym-state-v187'){bindState(s,conn);return;}
        if(s!==session||!s.host||s.conn||conn.label!=='gym-friend-v187'){conn.on('open',()=>{conn.send({t:'busy'});setTimeout(()=>conn.close(),100);});return;}
        bind(s,conn);deadline(s,'好友未能接入，请重新建房。');
      });
      peer.on('error',e=>{
        if(s.conn?.open){
          if(!s.state?.open){s.remoteStateOpen=false;send(s,{t:'state-status',stateOpen:false});if(s.host)sendState(s,true);}
          return;
        }
        close(s,e.type==='peer-unavailable'?'房间已关闭或邀请已过期。':'房间连接失败，请检查网络或重新建房。');
      });
      peer.on('disconnected',()=>{if(s.conn?.open)return;if(s.host&&(document.hidden||s.sharing)){s.restoreNeeded=true;return;}close(s,'房间服务已断开，请重新建房。');});
    }catch(e){close(s,e.message);}
  }
  function openRoom(){if(session){show(session,session.message||'好友房间');return;}target='';pick.value=owner?.pick??chosen[0];show(null,owner?'房间页面已恢复，点击“恢复房间”继续等待好友。':'创建房间后，把邀请链接发给好友。');if(owner)main.textContent='恢复房间';}
  entry.onclick=openRoom;roomButton.onclick=openRoom;
  main.onclick=async()=>{
    if(!session){open();return;}const s=session;if(s.phase!=='lobby'||s.prepared||s.preparing||s.other===Number(pick.value))return;
    const generation=s.prepareGeneration=(s.prepareGeneration||0)+1;s.preparing=true;updateLobby(s);
    try{await waitForResources(s,generation);if(!s.host)await FriendState187.prepare([s.other,Number(pick.value)]);if(session!==s||s.prepareGeneration!==generation||s.phase!=='lobby')return;s.preparing=false;s.prepared=true;send(s,{t:'ready',pick:Number(pick.value),opponent:s.other});updateLobby(s);}
    catch(e){if(session===s&&s.prepareGeneration===generation)close(s,/加载失败|加载超时/.test(e.message)?e.message:'角色资源加载失败，请重新加载游戏。');}
  };
  pick.onchange=()=>{const s=session;if(!s||s.phase!=='lobby')return;if(s.host&&owner){owner.pick=Number(pick.value);try{sessionStorage.setItem(ownerKey,JSON.stringify(owner));}catch{}}s.prepareGeneration=(s.prepareGeneration||0)+1;s.preparing=s.prepared=s.remoteReady=false;send(s,{t:'pick',pick:Number(pick.value)});updateLobby(s);};
  async function copyInvitation(){
    try{await navigator.clipboard.writeText(field.value);return true;}
    catch{
      field.focus();field.select();field.setSelectionRange(0,field.value.length);
      try{return document.execCommand('copy');}catch{return false;}
    }
  }
  async function wechatInvitation(){
    const s=session;if(!s?.link)return;
    if(inWechat){
      shareHelp.hidden=false;wechatGuide.hidden=false;
      status.textContent='请用微信右上角“…”发送当前网页给朋友，房间继续保留。';
      return;
    }
    const copied=await copyInvitation();if(session!==s)return;
    shareHelp.hidden=false;
    status.textContent=copied?'邀请链接已复制。请到微信好友聊天中粘贴发送。':'请长按邀请链接复制，再到微信好友聊天中粘贴发送。';
  }
  copy.onclick=async()=>{
    const s=session;const copied=await copyInvitation();if(session!==s)return;
    status.textContent=copied?'邀请链接已复制，可以发给好友。':'长按已选中的链接即可复制。';
  };
  share.onclick=wechatInvitation;
  systemShare.onclick=async()=>{
    const s=session;if(!s?.link)return;s.sharing=true;
    try{
      await navigator.share({title:'热血健身房 · 好友对战',text:'来热血健身房和我对战，打开邀请链接加入房间。',url:s.link});
      if(session===s)status.textContent='系统分享已返回。房间继续保留，等待好友加入。';
    }catch(error){
      if(session!==s)return;
      if(error.name==='AbortError')status.textContent='已返回房间。可以用“微信邀请”复制链接发送。';
      else await wechatInvitation();
    }finally{
      s.sharing=false;if(session===s)restoreRoom();
    }
  };

  function leave(){if(session){const s=session;send(s,{t:'bye'});close(s);}else{room.hidden=true;target='';clearInvitation();}}
  $('[data-exit]',room).onclick=leave;
  document.addEventListener('click',e=>{if(session&&e.target.closest?.('#backToSelect108')){e.preventDefault();e.stopImmediatePropagation();leave();}},true);
  function restoreRoom(){const s=session;if(!s)return;s.alive=Date.now();s.localHidden=document.hidden;syncPause(s);if(s.restoreNeeded&&s.peer?.disconnected&&!s.peer.destroyed){s.restoreNeeded=false;deadline(s,'房间连接未能恢复，请重新建房。');try{s.peer.reconnect();}catch{close(s,'房间连接未能恢复，请重新建房。');}}send(s,{t:'ping',ts:performance.now(),hidden:document.hidden});}
  window.addEventListener('pageshow',restoreRoom);window.addEventListener('pagehide',()=>{if(session)resetControls(session);});window.addEventListener('blur',()=>{if(session)resetControls(session);});
  document.addEventListener('visibilitychange',()=>{if(session){session.localHidden=document.hidden;syncPause(session);send(session,{t:'ping',ts:performance.now(),hidden:document.hidden});}if(document.hidden&&session)resetControls(session);else restoreRoom();},true);
  const localFrame=runRoundFrame72;
  runRoundFrame72=function(t){
    const s=session;
    if(s&&!s.host&&s.phase==='fight'){
      last=t;if(!s.view)return;
      const extra=s.linkPaused?0:Math.min(250,Math.max(0,performance.now()-s.baseTime));
      FriendState187.apply(s.view,extra);if(s.linkPaused)paused=true;
      if(!s.linkPaused){
        const own=fighters[1],controlled=own.stun>0||own.hitstun>0||battle173.held(own);
        const from=controlled?s.baseTime:s.predictTime;
        FriendState187.predict(s.view,s.pending,Math.max(performance.now()-500,Math.min(from,s.pending[0]?.time??from)),performance.now(),emit);
      }
      fighters.forEach((f,i)=>{f.hp=s.view.actors[i].hp;f.energy=s.view.actors[i].energy;});
      FriendState187.render(s.view,extra);return;
    }
    if(s?.host&&s.linkPaused&&screen108==='fight'){last=t;roundClock72.last=t;accumulator=0;if(roundEntrance.active)roundEntrance.render();else draw();}
    else localFrame(t);
    if(s?.host)sendState(s);
  };
  window.friendMatch={
    get guestFight(){return !!session&&!session.host&&session.phase==='fight';},
    get hostFight(){return !!session&&session.host&&['starting','fight'].includes(session.phase);},
    get suspended(){return !!session?.linkPaused;},
    get metrics(){const s=session;return s?{mode:'state',revision:188,transport:s.transport||'control',assetsReady:ready108,stateOpen:!!s.state?.open,remoteStateOpen:!!s.remoteStateOpen,host:s.host,phase:s.phase,round:s.round,rtt:s.rtt,sent:s.sent,received:s.received,sentBytes:s.sentBytes,receivedBytes:s.receivedBytes,dropped:s.dropped,lastStateAge:s.receivedAt?performance.now()-s.receivedAt:0,inputSeq:s.inputSeq,inputAck:s.inputAck,receivedSeq:s.receivedSeq}:null;},
    key(e){
      const s=session;if(!s||s.phase!=='fight'||remoteEvent.has(e))return;
      const i=codesA.includes(e.code)?codesA.indexOf(e.code):codesB.indexOf(e.code);
      if(s.linkPaused){if(i>=0||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();}return;}
      if(e.code==='Space'||s.host&&codesB.includes(e.code)){e.preventDefault();e.stopImmediatePropagation();return;}
      if(s.host||i<0)return;e.preventDefault();e.stopImmediatePropagation();
      if(!s.view||roundEntrance.active||ended)return;
      const down=e.type==='keydown';if(s.held.has(i)===down)return;if(down)s.held.add(i);else s.held.delete(i);
      const command={seq:++s.inputSeq,i,down,time:performance.now()};s.pending.push(command);s.commandTimes.set(command.seq,command.time);
      if(s.commandTimes.size>128)s.commandTimes.delete(s.commandTimes.keys().next().value);
      send(s,{t:'key',round:s.round,i,down,seq:command.seq});
    }
  };
  let initialReady=ready108;
  setInterval(()=>{if(session?.phase==='lobby'){loadingProgress(session);if(ready108!==initialReady)updateLobby(session);}initialReady=ready108;},250);
  if(target)show(null,'你收到了一场好友对战邀请。');else if(owner){openRoom();if(inWechat)open();}
})();
