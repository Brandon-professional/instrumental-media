{
  // Menu drawer
  const d=document.getElementById('drawer'),s=document.getElementById('scrim'),mb=document.getElementById('menuBtn'),cb=document.getElementById('closeBtn');
  const setOpen=o=>{d.classList.toggle('open',o);s.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o));d.setAttribute('aria-hidden',String(!o));if(o){cb.focus()}else{mb.focus()}};
  mb.addEventListener('click',()=>setOpen(true));
  cb.addEventListener('click',()=>setOpen(false));
  s.addEventListener('click',()=>setOpen(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.classList.contains('open'))setOpen(false)});
  // Background video: fades in once it plays, stays still for reduced motion
  for(const v of document.querySelectorAll('video[data-bg]')){
    v.addEventListener('playing',()=>{v.classList.add('on');v.parentElement.classList.add('vid')});
    const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!still){const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})}
  }
  // Portfolio reel
  const reel=document.getElementById('reel');
  if(reel){
    const step=k=>{const t=reel.querySelector('.tile');const w=t?t.getBoundingClientRect().width+16:300;reel.scrollBy({left:k*w,behavior:'smooth'})};
    document.getElementById('prev').addEventListener('click',()=>step(-1));
    document.getElementById('next').addEventListener('click',()=>step(1));
    reel.tabIndex=0;
    reel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
  }
  // Booking: package buttons pick the package; earliest date is 48 hours out
  const svc=document.getElementById('svc');
  if(svc)for(const a of document.querySelectorAll('[data-svc]'))a.addEventListener('click',()=>{svc.value=a.dataset.svc});
  const dt=document.getElementById('date');
  if(dt){const n=new Date();n.setDate(n.getDate()+2);const p=x=>String(x).padStart(2,'0');dt.min=n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate())}
  // Forms are previews until the live site is connected
  for(const f of document.querySelectorAll('form[data-msg]'))f.addEventListener('submit',e=>{e.preventDefault();f.querySelector('.note').textContent=f.dataset.msg});
}

if(new URLSearchParams(location.search).get("package")==="launch" && document.getElementById("svc")) document.getElementById("svc").value="Listing Launch Bundle";
