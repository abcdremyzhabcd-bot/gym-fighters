(() => {
  const touch=navigator.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||
    (matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<=1024);
  if(!touch&&!new URLSearchParams(location.search).has('mobile-preview'))return;
  const root=document.documentElement,body=document.body;
  const shell=document.createElement('div');
  shell.className='mobile-shell113';
  const wrap=document.querySelector('.wrap'),controls=document.querySelector('.touch-layer110');
  body.insertBefore(shell,wrap);shell.append(wrap);if(controls)shell.append(controls);
  body.classList.add('mobile113');
  const safe=document.createElement('div');
  safe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  body.append(safe);
  let frame=0,arranged=false,fullscreenButton,observedBadge;
  let badgeResize,badgeChanges;

  function badgePosition(badge,areaWidth,areaHeight,safeLeft,safeTop){
    if(!badge)return {width:0,height:0};
    if(badge.parentElement!==shell)shell.append(badge);
    if(observedBadge!==badge){
      badgeResize?.disconnect();badgeChanges?.disconnect();
      if(window.ResizeObserver){badgeResize=new ResizeObserver(schedule);badgeResize.observe(badge);}
      badgeChanges=new MutationObserver(schedule);
      badgeChanges.observe(badge,{attributes:true,attributeFilter:['style','class','hidden']});
      badge.addEventListener('load',schedule);
      observedBadge=badge;
    }
    const width=badge.offsetWidth,height=badge.offsetHeight;
    if(!width||!height||getComputedStyle(badge).visibility==='hidden')return {width:0,height:0};
    const expanded=width>300||height>160;
    const scale=expanded?Math.min(1,(areaWidth-16)/width,(areaHeight-16)/height):.75;
    let visibleBottom=height;
    if(!expanded){
      try{
        const button=badge.contentDocument?.querySelector('#nl-badge');
        if(button)visibleBottom=Math.min(height,button.getBoundingClientRect().bottom+3);
      }catch{ /* The frame may become cross-origin; keep its full safe height. */ }
    }
    const x=safeLeft+(expanded?(areaWidth-width*scale)/2:4);
    const y=safeTop+(expanded?(areaHeight-height*scale)/2:0);
    const styles={position:'absolute',left:x+'px',top:y+'px',right:'auto',bottom:'auto',
      'transform-origin':'top left',transform:'scale('+scale+')'};
    for(const [name,value] of Object.entries(styles)){
      if(badge.style.getPropertyValue(name)!==value||badge.style.getPropertyPriority(name)!=='important'){
        badge.style.setProperty(name,value,'important');
      }
    }
    // An open platform card overlays the game; only the compact badge reserves toolbar space.
    return {width:expanded?150:Math.ceil(width*scale)+8,height:expanded?44:Math.ceil(visibleBottom*scale)+4};
  }

  function arrange(){
    if(arranged)return;
    const select=document.querySelector('.selectbox'),mode=select.querySelector('.mode-row');
    const offline=select.querySelector('.offline122'),bottom=select.querySelector('.bottomrow');
    if(!offline||!mode||!bottom)return;
    arranged=true;
    const title=document.createElement('div');title.className='mobile-title185';
    const heading=wrap.querySelector('h1');heading.before(title);title.append(heading,mode);
    const footer=document.createElement('div');footer.className='mobile-footer185';
    select.append(footer);footer.append(offline,bottom);
    const request=root.requestFullscreen||root.webkitRequestFullscreen;
    if(request&&document.fullscreenEnabled!==false){
      fullscreenButton=document.createElement('button');fullscreenButton.type='button';
      fullscreenButton.className='mobile-fullscreen185';fullscreenButton.textContent='全屏';
      document.querySelector('.matchbar108').prepend(fullscreenButton);
      fullscreenButton.onclick=async()=>{
        try{
          if(document.fullscreenElement||document.webkitFullscreenElement){
            const exit=document.exitFullscreen||document.webkitExitFullscreen;
            if(exit)await exit.call(document);
          }else await request.call(root);
        }catch{
          fullscreenButton.textContent='窗口已适配';
          fullscreenButton.setAttribute('aria-label','当前浏览器使用适配窗口显示');
        }
        schedule();
      };
    }
    schedule();
  }
  function size(){
    frame=0;
    const visible=window.visualViewport;
    const width=Math.round(visible?.width||root.clientWidth||innerWidth);
    const height=Math.round(visible?.height||innerHeight||root.clientHeight);
    if(width<1||height<1)return;
    const left=Math.round(visible?.offsetLeft||0),top=Math.round(visible?.offsetTop||0);
    const rotated=height>width;
    const logicalWidth=rotated?height:width,logicalHeight=rotated?width:height;
    body.classList.toggle('software-rotated113',rotated);
    root.classList.toggle('software-rotated113-root',rotated);
    body.classList.toggle('mobile-short185',logicalHeight<330);
    body.classList.toggle('mobile-narrow185',logicalWidth<600);
    shell.style.left=left+'px';shell.style.top=top+'px';
    shell.style.width=logicalWidth+'px';shell.style.height=logicalHeight+'px';
    shell.style.transform=rotated?'translateX('+width+'px) rotate(90deg)':'none';
    const css=getComputedStyle(safe);
    const physical=[css.paddingTop,css.paddingRight,css.paddingBottom,css.paddingLeft].map(v=>parseFloat(v)||0);
    const inset=rotated?[physical[1],physical[2],physical[3],physical[0]]:physical;
    const [safeTop,safeRight,safeBottom,safeLeft]=inset;
    const areaWidth=Math.max(1,logicalWidth-safeLeft-safeRight);
    const areaHeight=Math.max(1,logicalHeight-safeTop-safeBottom);
    const badge=badgePosition(document.querySelector('#nl-badge-frame'),areaWidth,areaHeight,safeLeft,safeTop);
    body.classList.toggle('netlify-toolbar186',badge.height>0);
    shell.style.setProperty('--badge-toolbar-width',badge.width+'px');
    shell.style.setProperty('--badge-toolbar-height',badge.height+'px');
    shell.style.setProperty('--mobile-left',safeLeft+'px');
    shell.style.setProperty('--mobile-top',safeTop+'px');
    shell.style.setProperty('--mobile-width',areaWidth+'px');
    shell.style.setProperty('--mobile-height',areaHeight+'px');
    const bar=document.querySelector('.matchbar108');
    const barHeight=Math.max(28,badge.height,bar?.getBoundingClientRect()[rotated?'width':'height']||0);
    const availableHeight=Math.max(1,areaHeight-barHeight-4);
    const arenaAreaWidth=areaWidth;
    const arenaWidth=Math.min(arenaAreaWidth,availableHeight*960/522);
    const arenaHeight=arenaWidth*522/960;
    shell.style.setProperty('--arena-left',((arenaAreaWidth-arenaWidth)/2)+'px');
    shell.style.setProperty('--arena-top',(barHeight+2+(availableHeight-arenaHeight)/2)+'px');
    shell.style.setProperty('--arena-width',arenaWidth+'px');
    shell.style.setProperty('--arena-height',arenaHeight+'px');
    const button=Math.max(40,Math.min(62,areaHeight*.16));
    const stick=Math.max(78,Math.min(120,areaHeight*.29));
    shell.style.setProperty('--touch-button',button+'px');
    shell.style.setProperty('--touch-stick',stick+'px');
    shell.style.setProperty('--touch-width',(button*2.85)+'px');
    shell.style.setProperty('--touch-height',(button*2.3)+'px');
    shell.style.setProperty('--badge-footer-right','0px');
    shell.style.setProperty('--touch-action-bottom',(safeBottom+8)+'px');
    if(fullscreenButton&&(document.fullscreenElement||document.webkitFullscreenElement))fullscreenButton.textContent='退出全屏';
    else if(fullscreenButton&&fullscreenButton.textContent==='退出全屏')fullscreenButton.textContent='全屏';
    shell.scrollTop=0;shell.scrollLeft=0;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(size);}
  for(const event of ['resize','orientationchange','pageshow','fullscreenchange','webkitfullscreenchange'])addEventListener(event,schedule);
  window.visualViewport?.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('scroll',schedule);
  new MutationObserver(schedule).observe(body,{attributes:true,attributeFilter:['data-screen']});
  new MutationObserver(schedule).observe(body,{childList:true});
  new MutationObserver(schedule).observe(shell,{childList:true});
  if(window.ResizeObserver)new ResizeObserver(schedule).observe(document.querySelector('.matchbar108'));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{arrange();schedule();});
  else arrange();
  size();
})();
