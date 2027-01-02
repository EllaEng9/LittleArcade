/* V29.1 original rendered game art. Canvas fallbacks remain available. */
(function(){
'use strict';
const dir='../../assets/cozy-art/',cache=new Map();
const get=name=>{if(!cache.has(name)){const im=new Image();im.decoding='async';im.src=dir+name+'.webp';cache.set(name,im)}return cache.get(name)};
const ready=name=>{const im=get(name);return im.complete&&im.naturalWidth>0};
function image(g,name,x,y,w,h,mode='contain'){
 const im=get(name);if(!im.complete||!im.naturalWidth)return false;
 const sc=(mode==='cover'?Math.max:Math.min)(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore();return true;
}
function background(g,name){return image(g,name,0,0,640,320,'cover')}
function preload(names,fn){for(const name of names){const im=get(name);if(!im.complete)im.addEventListener('load',fn,{once:true});}}
function decorate(b,name){const im=document.createElement('img');im.src=dir+name+'.webp';im.alt='';im.decoding='async';im.loading='eager';im.className='cozy-choice-art';im.addEventListener('error',()=>im.remove(),{once:true});b.prepend(im);return b}
const path=name=>dir+name+'.webp';
window.CozyArt={image,background,ready,preload,decorate,path};
})();
