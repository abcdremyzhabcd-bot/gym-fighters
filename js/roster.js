(() => {
 const head = select108.querySelector('.select-head');
 const layout = document.createElement('div');
 layout.className = 'roster-layout';
 const list = document.createElement('div'); list.className = 'roster-list';
 const profile = document.createElement('aside');
 profile.className = 'profile';
 profile.innerHTML = '<img alt=""><div class="profile-info"><small></small><strong></strong><span></span></div>';
 head.before(layout);layout.append(list,profile);list.append(head,cardsEl);
 const mode = select108.querySelector('.mode-row');layout.after(mode);
 const pic = profile.querySelector('img'), name = profile.querySelector('strong'), move=profile.querySelector('span'), build=profile.querySelector('small');
 function show(index) {
   const c=chars[index];if(!c)return;
   if(profile.dataset.index===String(index))return;
   profile.style.setProperty('--portrait-height',portraitHeight(index));
   profile.dataset.index=index;pic.src=c.cardSrc;pic.alt=c.name+'选人肖像';
   name.textContent=c.name;move.textContent=c.move;build.textContent=c.build;
 }
 function showChosen(){
   const state=!ready108&&window.earlySelection114;
   show(state?state.chosen[state.active]:chosen[active]);
 }
 cardsEl.addEventListener('focusin',e=>{const item=e.target.closest('.card');if(item)show(+item.dataset.i)});
 cardsEl.addEventListener('pointerover',e=>{const item=e.target.closest('.card');if(item&&e.pointerType==='mouse')show(+item.dataset.i)});
 cardsEl.addEventListener('pointerleave',showChosen);
 cardsEl.addEventListener('click',e=>{const item=e.target.closest('.card');if(item)show(+item.dataset.i)},true);
 new MutationObserver(showChosen).observe(cardsEl,{childList:true});
 renderSelect();showChosen();
})();
