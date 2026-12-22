// Shared by every page. Everything is visible and usable without this file; it only adds the switching and the motion.
document.querySelector('details.mm').addEventListener('click',e=>{if(e.target.tagName==='A')e.currentTarget.open=false});

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// A list whose items each show their own screen. It plays through once on its own while in view, and stops for good when the visitor picks one.
document.querySelectorAll('[data-stages]').forEach(list=>{
 const box=document.getElementById(list.dataset.stages),items=[...list.children],screens=[...box.children];
 const button=e=>e.matches('button')?e:e.querySelector('button');
 let n=0,left=items.length,timer;
 const show=k=>{n=k;[items,screens].forEach(a=>a.forEach((e,i)=>e.classList.toggle('on',i===k)));items.forEach((e,i)=>button(e).setAttribute('aria-pressed',i===k))};
 const seen=new IntersectionObserver(([e])=>{clearInterval(timer);if(e.isIntersecting)timer=setInterval(()=>{show((n+1)%items.length);if(!--left)stop()},3400)},{threshold:.6});
 const stop=()=>{clearInterval(timer);seen.disconnect()};
 items.forEach((e,k)=>{
  e.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'){stop();show(k)}});
  button(e).addEventListener('click',()=>{stop();show(k);box.scrollIntoView({block:'nearest'})});
  button(e).addEventListener('focus',stop);
 });
 show(0);
 if(!calm)seen.observe(box);
});

// Sections rise in once as they are scrolled to; anything already on screen is left alone.
if(!calm){
 const rise=new IntersectionObserver(l=>l.filter(e=>e.isIntersecting).forEach(({target:t},i)=>{
  rise.unobserve(t);t.style.opacity='';
  t.animate([{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}],{duration:700,delay:i*70,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
 }));
 document.querySelectorAll('.rv,.sc,.val,.wc,.do>a').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight*.9){e.style.opacity=0;rise.observe(e)}});
}
