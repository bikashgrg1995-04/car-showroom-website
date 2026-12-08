/* Popup open/close animation: the popup sweeps in behind a red slanted panel that then wipes off (the same diagonal
   cut as the red accents used across the site). Closing plays it backwards. Works on every <dialog>. */
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const show=HTMLDialogElement.prototype.showModal, close=HTMLDialogElement.prototype.close;
  const num=c=>(c.match(/[\d.]+/g)||[]).map(Number);
  const hex=c=>{c=c.trim();if(c[0]==='#'){const h=c.slice(1);const f=h.length===3?h.replace(/./g,m=>m+m):h;return[0,2,4].map(i=>parseInt(f.substr(i,2),16))}return num(c).slice(0,3)};
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*t+b[i]*(1-t)));
  const css=a=>'rgb('+a.join(',')+')';
  function solid(d){
    const page=hex(getComputedStyle(document.documentElement).getPropertyValue('--bg')||'#050506');
    const n=num(getComputedStyle(d).backgroundColor),a=n.length>3?n[3]:1;
    return n.length?mix(n.slice(0,3),page,a):page;
  }
  const FROM='polygon(0 0,0 0,-22% 100%,-22% 100%)', TO='polygon(0 0,128% 0,106% 100%,0 100%)';
  const COVER='polygon(0 0,128% 0,128% 100%,-22% 100%)', GONE='polygon(150% 0,150% 0,128% 100%,128% 100%)';
  const states=new WeakMap();
  // Opening: the popup is swept in under a red slanted panel, then the panel sweeps off and reveals it.
  // Closing plays the same thing backwards. The popup surface is never blank.
  function fx(d,reverse,done){
    const old=states.get(d); if(old){old.anims.forEach(x=>x.cancel());old.box.remove()}
    const red=hex(getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#E50914');
    const box=document.createElement('div'); box.className='blobfx';
    const l=document.createElement('i'); l.style.cssText='position:absolute;inset:0;background:'+css(red)+';clip-path:'+(reverse?GONE:COVER);
    box.appendChild(l); d.prepend(box);
    const opt={duration:560,easing:'cubic-bezier(.65,0,.2,1)',fill:'both',direction:reverse?'reverse':'normal'};
    const dl=d.animate([{clipPath:FROM},{clipPath:TO}],{...opt,delay:reverse?400:0});
    const rl=l.animate([{clipPath:COVER},{clipPath:GONE}],{...opt,delay:reverse?0:400});
    states.set(d,{anims:[dl,rl],box});
    (reverse?dl:rl).finished.then(()=>{
      if(states.get(d)?.box!==box) return;
      states.delete(d);
      if(reverse) done();
      dl.cancel();rl.cancel();box.remove();
    }).catch(()=>{});
  }
  HTMLDialogElement.prototype.showModal=function(){
    this.classList.add('blobok');
    show.call(this);
    fx(this,false);
  };
  HTMLDialogElement.prototype.close=function(v){
    if(!this.open||this.dataset.closing) return;
    this.dataset.closing='1';
    fx(this,true,()=>{delete this.dataset.closing;close.call(this,v)});
  };
  document.addEventListener('cancel',e=>{if(e.target instanceof HTMLDialogElement){e.preventDefault();e.target.close()}},true);
})();
