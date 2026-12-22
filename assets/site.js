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

// The climb: scrolling flies the logo's rocket up the trail, and a step card sends it to that step. Without this the trail is simply drawn complete.
function peak(box){
 const one=s=>box.querySelector(s),all=s=>[...box.querySelectorAll(s)],svg=one('.trail'),way=one('.way'),cards=all('.s3'),dots=all('circle'),ties=all('.ties path');
 const stops=JSON.parse(svg.dataset.stops),len=way.getTotalLength(),at=v=>way.getPointAtLength(len*Math.min(Math.max(v,0),1));
 let u=calm?1:0,goal=u,hold=null,size=1;
 const paint=()=>{
  const p=at(u),a=at(u-.015),b=at(u+.015),level=Math.min(Math.max((1-u)/.07,0),1); // it noses along the trail and straightens up at the top
  one('.ship').setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${(53-Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI)*level}) scale(${size})`);
  one('.done').style.strokeDasharray=`${len*u} ${len*2}`;
  [cards,dots].forEach(l=>l.forEach((e,i)=>e.classList.toggle('wait',u<stops[i]-.012)));
 };
 new ResizeObserver(()=>{
  const o=svg.getBoundingClientRect();
  size=(o.width>900?.76:.52)/svg.getScreenCTM().a; // same size on screen whatever the photo is scaled to
  ties.forEach((t,i)=>{
   const c=cards[i].getBoundingClientRect(),d=dots[i].getBoundingClientRect(),x=(d.left+d.right)/2-o.left,y=(d.top+d.bottom)/2-o.top;
   t.setAttribute('d',`M${(c.right<d.left?c.right:c.left)-o.left} ${Math.min(Math.max(y,c.top-o.top+26),c.bottom-o.top-26)}L${x} ${y}`);
  });
  paint();
 }).observe(svg);
 if(calm)return;
 const frame=(t,ms)=>{const to=hold??goal;if(Math.abs(to-u)>.0005){u+=(to-u)*(1-Math.exp(-ms/260));paint()}};
 const st=ScrollTrigger.create({trigger:box,start:'top 62%',end:'center 55%',onUpdate:s=>{goal=s.progress;hold=null}});
 goal=st.progress;
 new IntersectionObserver(([v])=>gsap.ticker[v.isIntersecting?'add':'remove'](frame)).observe(svg);
 cards.forEach((c,i)=>{
  c.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')hold=stops[i]});
  c.addEventListener('pointerleave',v=>{if(v.pointerType==='mouse')hold=null});
  c.addEventListener('click',()=>hold=stops[i]);
 });
}

if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 const mm=gsap.matchMedia(),ok='(prefers-reduced-motion: no-preference)';
 mm.add(ok,()=>{
  // page opener: the rocket keeps climbing as you scroll away
  if(document.querySelector('.jet'))gsap.to('.jet',{'--lift':innerWidth<900?'100px':'240px',ease:'none',scrollTrigger:{trigger:'.ih',start:'top top',end:'bottom top',scrub:.5}});
  // sections rise in once; anything already on screen is left alone
  const below=[...document.querySelectorAll('.rv,.sc,.val,.wc,.do>a')].filter(e=>e.getBoundingClientRect().top>innerHeight*.9);
  gsap.set(below,{opacity:0,y:28});
  ScrollTrigger.batch(below,{start:'top 90%',once:true,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:.7,stagger:.07,ease:'power3.out',clearProps:'opacity,transform'})});
 });
 document.querySelectorAll('.peak').forEach(peak);
 addEventListener('load',()=>ScrollTrigger.refresh());
}
