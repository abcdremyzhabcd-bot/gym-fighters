/* Load local WebP atlases and retain their authored coordinate system. */
(() => {
  'use strict';
  const NativeImage=window.Image, nativeDraw=CanvasRenderingContext2D.prototype.drawImage;
  const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  const complete=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'complete');
  const nw=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'naturalWidth');
  const nh=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'naturalHeight');
  const info=new WeakMap(), queue=[];
  let active=0;
  const stats=window.gameLoading114={done:0,total:0};
  const imageRefs=window.gameImages187=new Map();
  function pump(){
    while(active<6 && queue.length){
      queue.sort((a,b)=>b.priority-a.priority);
      const job=queue.shift(); if(job.cancelled())continue;
      active++;job.start();
    }
  }
  window.Image=function(w,h){
    const im=w===undefined?new NativeImage():h===undefined?new NativeImage(w):new NativeImage(w,h);
    let pending=false,requested='',version=0,meta=null;
    Object.defineProperty(im,'naturalWidth',{configurable:true,get(){return nw.get.call(im)&&meta?meta[1]:nw.get.call(im)}});
    Object.defineProperty(im,'naturalHeight',{configurable:true,get(){return nh.get.call(im)&&meta?meta[2]:nh.get.call(im)}});
    Object.defineProperty(im,'complete',{configurable:true,get(){return pending?false:complete.get.call(im)}});
    Object.defineProperty(im,'src',{configurable:true,get(){return pending?new URL(requested,document.baseURI).href:src.get.call(im)},set(raw){
      requested=window.resolveGameImage113(String(raw)); const current=++version;
      imageRefs.set(new URL(requested,document.baseURI).pathname+new URL(requested,document.baseURI).search,im);
      meta=window.lookupAtlas117(requested); if(meta)info.set(im,meta);else info.delete(im);
      if(!requested||requested.startsWith('data:')||requested.startsWith('blob:')){pending=false;src.set.call(im,requested);return}
      pending=true;stats.total++;
      const enqueue=attempt=>{
        const priority=/(?:roster-continuity-v65|combat-sequence-v58|atlas-fighter-v26|walk-loop-v56|staged-fx-v75|source-vfx-v84|ultimate-identity-v85|special-fit-v86|fx-unified-v87|sprite-colour-v105|character-sprites\/|special-moves\/)/.test(requested)?1:0;
        queue.push({priority,cancelled:()=>current!==version,start:()=>{
          function finish(event){
            im.removeEventListener('load',finish);im.removeEventListener('error',finish);active--;
            if(current===version&&event.type==='error'&&attempt<2){event.stopImmediatePropagation();setTimeout(()=>{enqueue(attempt+1);pump()},800*(attempt+1))}
            else if(current===version){pending=false;if(event.type==='load')stats.done++}
            pump();
          }
          im.addEventListener('load',finish);im.addEventListener('error',finish);src.set.call(im,requested);
        }});pump();
      };enqueue(0);
    }});
    return im;
  };
  window.Image.prototype=NativeImage.prototype;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const item=info.get(image);if(!item)return nativeDraw.call(this,image,...args);
    if(args.length===2)return nativeDraw.call(this,image,args[0],args[1],item[1],item[2]);
    if(args.length===8){const x=item[3]/item[1],y=item[4]/item[2];args[0]*=x;args[1]*=y;args[2]*=x;args[3]*=y}
    return nativeDraw.call(this,image,...args);
  };
})();
