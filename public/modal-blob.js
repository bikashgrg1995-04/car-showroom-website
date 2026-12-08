/* Blob-reveal animation for every popup (dialog): a red blob grows, then a surface-coloured one fills the box;
   closing plays the same animation in reverse. Uses lottie (svg, light) with data from /vendor/blob-data.json. */
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const show=HTMLDialogElement.prototype.showModal, close=HTMLDialogElement.prototype.close;
  let data=null, wait=[];
  fetch('/vendor/blob-data.json').then(r=>r.json()).then(j=>{data=j;wait.forEach(f=>f());wait=[]}).catch(()=>{});
  const ready=f=>data&&window.lottie?f():wait.push(f);
  const states=new WeakMap();
  const num=c=>(c.match(/[\d.]+/g)||[]).map(Number);
  const hex=c=>{c=c.trim();if(c[0]==='#'){const h=c.slice(1);const f=h.length===3?h.replace(/./g,m=>m+m):h;return[0,2,4].map(i=>parseInt(f.substr(i,2),16))}return num(c).slice(0,3)};
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*t+b[i]*(1-t)));
  const css=a=>'rgb('+a.join(',')+')';
  // solid colour of a possibly translucent background, laid over the page background
  function solid(d){
    const page=hex(getComputedStyle(document.documentElement).getPropertyValue('--bg')||'#050506');
    const n=num(getComputedStyle(d).backgroundColor),a=n.length>3?n[3]:1;
    return n.length?mix(n.slice(0,3),page,a):page;
  }
  function fx(d,reverse,done){
    const st=states.get(d); if(st&&st.anim){st.anim.destroy();st.box.remove()}
        const bgA=d.dataset.blobBg?d.dataset.blobBg.split(',').map(Number):solid(d);
    d.dataset.blobBg=bgA.join(',');
    const bg=css(bgA), red=css(mix(hex(getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#E50914'),bgA,.6));
    const box=document.createElement('div'); box.className='blobfx'; d.prepend(box);
    const j=JSON.parse(JSON.stringify(data)); j.layers[0].sc=red; j.layers[1].sc=bg;
    const anim=lottie.loadAnimation({container:box,renderer:'svg',loop:false,autoplay:false,animationData:j,rendererSettings:{preserveAspectRatio:'none'}});
    states.set(d,{anim,box});
    d.classList.add('blobing');
    if(reverse){d.classList.remove('blobshow');anim.setSpeed(1.5);anim.goToAndStop(anim.totalFrames-1,true);anim.setDirection(-1);anim.play()}
    else{d.classList.remove('blobshow');anim.play()}
    anim.addEventListener('complete',()=>{
      anim.destroy();box.remove();states.delete(d);
      if(!reverse){d.style.backgroundColor=bg;d.classList.remove('blobing');d.classList.add('blobshow');setTimeout(()=>d.classList.remove('blobshow'),700)}
      else{d.classList.remove('blobing');d.classList.remove('blobshow');d.style.backgroundColor='';delete d.dataset.blobBg;done()}
    });
  }
  HTMLDialogElement.prototype.showModal=function(){
    delete this.dataset.blobBg;this.style.backgroundColor='';this.classList.add('blobok');
    show.call(this);
    ready(()=>{if(this.open) fx(this,false)});
  };
  HTMLDialogElement.prototype.close=function(v){
    if(!this.open||this.dataset.closing) return;
    if(!(data&&window.lottie)){return close.call(this,v)}
    this.dataset.closing='1';
    fx(this,true,()=>{delete this.dataset.closing;close.call(this,v)});
  };
  document.addEventListener('cancel',e=>{if(e.target instanceof HTMLDialogElement){e.preventDefault();e.target.close()}},true);
})();
