/* Blob-reveal animation for every popup (dialog): a red blob grows, then a surface-coloured one fills the box;
   closing plays the same animation in reverse. Uses lottie (svg, light) with data from /vendor/blob-data.json. */
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const show=HTMLDialogElement.prototype.showModal, close=HTMLDialogElement.prototype.close;
  let data=null, wait=[];
  fetch('/vendor/blob-data.json').then(r=>r.json()).then(j=>{data=j;wait.forEach(f=>f());wait=[]}).catch(()=>{});
  const ready=f=>data&&window.lottie?f():wait.push(f);
  const states=new WeakMap();
  function fx(d,reverse,done){
    const st=states.get(d); if(st&&st.anim){st.anim.destroy();st.box.remove()}
    const cs=getComputedStyle(d);
    const bg=d.dataset.blobBg||cs.backgroundColor, red=getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#E50914';
    d.dataset.blobBg=bg;
    const box=document.createElement('div'); box.className='blobfx'; d.prepend(box);
    const j=JSON.parse(JSON.stringify(data)); j.layers[0].sc=red; j.layers[1].sc=bg;
    const anim=lottie.loadAnimation({container:box,renderer:'svg',loop:false,autoplay:false,animationData:j,rendererSettings:{preserveAspectRatio:'none'}});
    states.set(d,{anim,box});
    d.classList.add('blobing');
    if(reverse){d.classList.remove('blobshow');anim.setSpeed(1.5);anim.goToAndStop(anim.totalFrames-1,true);anim.setDirection(-1);anim.play()}
    else{d.classList.remove('blobshow');anim.play()}
    anim.addEventListener('complete',()=>{
      anim.destroy();box.remove();states.delete(d);
      if(!reverse){d.classList.remove('blobing');d.classList.add('blobshow');setTimeout(()=>d.classList.remove('blobshow'),700)}
      else{d.classList.remove('blobing');d.classList.remove('blobshow');done()}
    });
  }
  HTMLDialogElement.prototype.showModal=function(){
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
