/* Popup open/close animation: a red slanted panel sweeps across, followed by the popup surface (the same diagonal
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
  const states=new WeakMap();
  function fx(d,reverse,done){
    const old=states.get(d); if(old){old.anims.forEach(a=>a.cancel());old.box.remove()}
    const bgA=d.dataset.blobBg?d.dataset.blobBg.split(',').map(Number):solid(d);
    d.dataset.blobBg=bgA.join(',');
    const red=hex(getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#E50914');
    const box=document.createElement('div'); box.className='blobfx';
    const mk=c=>{const l=document.createElement('i');l.style.cssText='position:absolute;inset:0;background:'+c+';clip-path:'+(reverse?TO:FROM);box.appendChild(l);return l};
    const a=mk(css(mix(red,bgA,.92))), b=mk(css(bgA));
    d.prepend(box); d.classList.add('blobing'); d.classList.remove('blobshow');
    const opt={duration:430,easing:'cubic-bezier(.7,0,.25,1)',fill:'both',direction:reverse?'reverse':'normal'};
    const aa=a.animate([{clipPath:FROM},{clipPath:TO}],{...opt,delay:reverse?110:0});
    const ab=b.animate([{clipPath:FROM},{clipPath:TO}],{...opt,delay:reverse?0:110});
    states.set(d,{anims:[aa,ab],box});
    (reverse?aa:ab).finished.then(()=>{
      if(states.get(d)?.box!==box) return;
      box.remove();states.delete(d);
      if(!reverse){d.style.backgroundColor=css(bgA);d.classList.remove('blobing');d.classList.add('blobshow');setTimeout(()=>d.classList.remove('blobshow'),700)}
      else{d.classList.remove('blobing','blobshow');d.style.backgroundColor='';delete d.dataset.blobBg;done()}
    }).catch(()=>{});
  }
  HTMLDialogElement.prototype.showModal=function(){
    delete this.dataset.blobBg;this.style.backgroundColor='';this.classList.add('blobok');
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
