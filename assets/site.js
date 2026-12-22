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

// The logo's rocket flies a line on the page: the line is drawn up to the rocket, and each marker wakes up as it passes.
function climb({svg,rocket,marks,trigger,end}){
 const path=svg.querySelector('path[data-line]'),vb=svg.viewBox.baseVal,len=path.getTotalLength(),at={p:end};
 const draw=()=>{
  const w=svg.clientWidth,h=svg.clientHeight,a=path.getPointAtLength(at.p*len),b=path.getPointAtLength(Math.max(0,at.p-.02)*len);
  const x=a.x/vb.width,sx=w/vb.width,sy=h/vb.height;
  svg.style.clipPath=`inset(-60px ${100-x*100}% 0 -10px)`;
  const turn=Math.atan2((a.y-b.y)*sy,(a.x-b.x)*sx);
  // sits just ahead of the line; the mark itself points 53 degrees above horizontal
  gsap.set(rocket,{x:Math.min(a.x*sx+Math.cos(turn)*18,w-20),y:a.y*sy+Math.sin(turn)*18,rotation:53+turn*180/Math.PI});
  marks.forEach(m=>m.els.forEach(e=>e.classList.toggle('wait',x<m.x)));
 };
 gsap.set(rocket,{left:0,top:0,right:'auto',bottom:'auto',xPercent:-50,yPercent:-50});
 gsap.fromTo(at,{p:.02},{p:end,ease:'none',onUpdate:draw,scrollTrigger:{trigger,start:'top 78%',end:'center 48%',scrub:.6,onRefresh:draw}});
 draw();
 return()=>{svg.style.clipPath='';marks.forEach(m=>m.els.forEach(e=>e.classList.remove('wait')))};
}

if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 const mm=gsap.matchMedia(),ok='(prefers-reduced-motion: no-preference)';
 mm.add(ok,()=>{
  // page opener: the rocket keeps climbing as you scroll away
  if(document.querySelector('.jet'))gsap.to('.jet',{'--lift':'240px',ease:'none',scrollTrigger:{trigger:'.ih',start:'top top',end:'bottom top',scrub:.5}});
  const graph=document.querySelector('.graph');
  let undo;
  if(graph){
   const dots=[...graph.querySelectorAll('.dot')],cards=[...document.querySelectorAll('.s3')];
   undo=climb({svg:graph.querySelector('svg'),rocket:graph.querySelector('.rk2'),trigger:graph,end:.975,marks:dots.map((d,i)=>({x:parseFloat(d.style.left)/100,els:[d,cards[i]]}))});
  }
  // sections rise in once; anything already on screen is left alone
  const below=[...document.querySelectorAll('.rv,.sc,.val,.wc,.do>a')].filter(e=>e.getBoundingClientRect().top>innerHeight*.9);
  gsap.set(below,{opacity:0,y:28});
  ScrollTrigger.batch(below,{start:'top 90%',once:true,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:.7,stagger:.07,ease:'power3.out',clearProps:'opacity,transform'})});
  return undo;
 });
 mm.add(ok+' and (min-width: 901px)',()=>{
  const way=document.querySelector('.trail .way');
  if(way)return climb({svg:way.querySelector('.rt'),rocket:way.querySelector('.rk'),trigger:'.trail',end:.99,marks:[...document.querySelectorAll('.trail li:not(.way)')].map((e,i)=>({x:.125+i*.25,els:[e]}))});
 });
 addEventListener('load',()=>ScrollTrigger.refresh());
}
