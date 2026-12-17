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
    const step=k=>{const t=reel.querySelector('.tile');const w=t?t.getBoundingClientRect().width+16:300;reel.scrollBy({left:k*w,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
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

// Mark supplemental content with id and data-disclose. HTML remains readable without JS.
window.disclosures = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new WeakMap();
  function set(panel, open, animate = true) {
    const previous = animations.get(panel);
    const start = panel.getBoundingClientRect().height;
    previous?.cancel();animations.delete(panel);
    document.querySelectorAll('[data-opens="'+panel.id+'"]').forEach(button=>{
      button.setAttribute("aria-expanded",String(open));
    });
    panel.hidden = !open;
    if (!animate || reduce.matches || !panel.animate || (!start && !open)) return;
    panel.hidden = false;
    const end = open ? panel.getBoundingClientRect().height : 0;
    const motion = panel.animate(
      [{height:start+"px",overflow:"clip"},{height:end+"px",overflow:"clip"}],
      {duration:180,easing:"ease-out"}
    );
    animations.set(panel,motion);
    motion.onfinish=()=>{
      if(animations.get(panel)!==motion)return;
      panel.hidden=!open;
      animations.delete(panel);
    };
  }
  function init(root=document){
    for (const panel of root.querySelectorAll("[data-disclose]:not([data-ready])")){
      panel.dataset.ready="";
      let buttons = [...document.querySelectorAll('[data-opens="'+panel.id+'"]')];
      if(!buttons.length){
        const button=document.createElement("button");
        button.type="button";
        button.className="disclose";
        button.dataset.opens=panel.id;
        if(panel.hasAttribute("data-heading")){
          const heading=panel.previousElementSibling;
          button.textContent=heading.textContent;
          heading.replaceChildren(button);
        } else {
          button.textContent=panel.dataset.disclose;
          panel.before(button);
        }
        buttons=[button];
      }
      for(const button of buttons){
        button.setAttribute("aria-controls",panel.id);
        button.hidden=false;
        if(!button.hasAttribute("data-reveal"))button.addEventListener("click",()=>{
          const open=button.getAttribute("aria-expanded")!=="true";
          if(!open && panel.contains(button)){
            const outside=[...buttons].find(b=>!panel.contains(b)&&!b.closest(".hero"));
            outside?.focus({preventScroll:true});
            outside?.scrollIntoView({block:"nearest"});
          }
          set(panel,open);
        });
      }
      set(panel,false,false);
    }
  }
  function revealHash(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target)return;
    let changed=false;
    for(let el=target;el;el=el.parentElement){
      if(el.hasAttribute("data-disclose") && el.hidden){set(el,true,false);changed=true}
    }
    for(const panel of target.querySelectorAll("[data-disclose]")){
      if(panel.hidden && target.hasAttribute("data-expand-section")){set(panel,true,false);changed=true}
    }
    if(changed)target.scrollIntoView({behavior:"instant",block:"start"});
  }
  init();
  addEventListener("DOMContentLoaded",revealHash);
  addEventListener("hashchange",revealHash);
  document.addEventListener("click",event=>{
    const anchor=event.target.closest("a[href]");
    if(anchor && anchor.href===location.href && location.hash)revealHash();
  });
  return {init,set};
})();
