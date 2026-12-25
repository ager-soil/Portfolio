/* TOP-RIGHT CYBER NETWORK — bronze / copper signal field. */
(() => {
 "use strict";
 const C={desktopDensity:.00017,mobileDensity:.000075,min:28,max:118,mobileMax:30,distance:158,mobileDistance:126,speed:.30,pulse:.014,dpr:1.6,mobileDpr:1.0};
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const canvas=document.createElement("canvas");canvas.id="cyber-network-canvas";canvas.setAttribute("aria-hidden","true");
 const mount=()=>{if(document.body&&!document.getElementById(canvas.id))document.body.prepend(canvas)};
 if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount,{once:true});
 const ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});if(!ctx)return;
 let w=1,h=1,dpr=1,particles=[],raf=0,last=0,pulseClock=0,visible=!document.hidden,inViewport=true;
 const pointer={x:-1000,y:-1000,active:false},rand=(a,b)=>Math.random()*(b-a)+a;
 class Particle{
  constructor(){this.x=rand(0,w);this.y=rand(0,h);this.vx=rand(-C.speed,C.speed);this.vy=rand(-C.speed,C.speed);this.r=rand(1.15,2.45);this.phase=rand(0,Math.PI*2);this.brightness=rand(.68,1);this.warm=Math.random()>.19}
  update(dt){const step=Math.min(dt/16.67,2);this.x+=this.vx*step;this.y+=this.vy*step;this.phase+=.022*step;
   if(pointer.active){const dx=pointer.x-this.x,dy=pointer.y-this.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<190){const f=(1-dist/190)*.009*step;this.vx+=dx/dist*f;this.vy+=dy/dist*f}}
   this.vx*=.999;this.vy*=.999;const v=Math.hypot(this.vx,this.vy);if(v>.68){this.vx=this.vx/v*.68;this.vy=this.vy/v*.68}
   if(this.x< -8)this.x=w+8;else if(this.x>w+8)this.x=-8;if(this.y< -8)this.y=h+8;else if(this.y>h+8)this.y=-8
  }
  draw(){const a=(.66+Math.sin(this.phase)*.22)*this.brightness;const rgb=this.warm?"226,165,112":"133,207,211";ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fillStyle=`rgba(${rgb},${a})`;ctx.shadowColor=this.warm?"rgba(219,145,88,.98)":"rgba(103,210,220,.85)";ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0}
 }
 function resize(){const rect=canvas.getBoundingClientRect(),nw=Math.max(1,rect.width||Math.min(innerWidth*.58,760)),nh=Math.max(1,rect.height||Math.min(innerHeight*.66,650)),ow=w,oh=h;w=nw;h=nh;dpr=Math.min(devicePixelRatio||1,innerWidth<700?C.mobileDpr:C.dpr);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const mobile=innerWidth<700,density=mobile?C.mobileDensity:C.desktopDensity,count=Math.max(C.min,Math.min(mobile?C.mobileMax:C.max,Math.round(w*h*density)));
  if(particles.length)particles.forEach(p=>{p.x*=w/ow;p.y*=h/oh});particles=Array.from({length:count},()=>new Particle())
 }
 function connections(){const mobile=innerWidth<700,maxDistance=mobile?C.mobileDistance:C.distance,max2=maxDistance*maxDistance;for(let i=0;i<particles.length;i++){const a=particles[i];for(let j=i+1;j<particles.length;j++){const b=particles[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>max2)continue;const near=1-Math.sqrt(d2)/maxDistance;const warm=(a.warm||b.warm);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=warm?`rgba(201,139,91,${.14+near*.35})`:`rgba(105,199,207,${.10+near*.25})`;ctx.lineWidth=.75+near*.75;ctx.shadowColor=warm?"rgba(194,123,74,.38)":"rgba(81,190,201,.28)";ctx.shadowBlur=mobile?2:6;ctx.stroke();ctx.shadowBlur=0}}
  if(pointer.active)for(const p of particles){const d=Math.hypot(pointer.x-p.x,pointer.y-p.y);if(d>190)continue;ctx.beginPath();ctx.moveTo(pointer.x,pointer.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=`rgba(240,190,145,${(1-d/190)*.48})`;ctx.lineWidth=1;ctx.stroke()}
 }
 function dataPulse(dt){pulseClock+=dt;if(pulseClock<70)return;pulseClock=0;if(Math.random()>C.pulse)return;const a=particles[Math.floor(Math.random()*particles.length)];let nearest=null,dist=C.distance;for(const b of particles){if(b===a)continue;const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<dist){dist=d;nearest=b}}if(!nearest)return;const t=Math.random(),x=a.x+(nearest.x-a.x)*t,y=a.y+(nearest.y-a.y)*t;ctx.beginPath();ctx.arc(x,y,2.2,0,Math.PI*2);ctx.fillStyle="rgba(255,231,207,.98)";ctx.shadowColor="rgba(229,157,101,1)";ctx.shadowBlur=18;ctx.fill();ctx.shadowBlur=0}
 function render(time){if(!visible||!inViewport)return;const mobile=innerWidth<700,frameLimit=mobile?1000/30:0;if(frameLimit&&last&&time-last<frameLimit){raf=requestAnimationFrame(render);return}const dt=last?Math.min(time-last,40):16.67;last=time;ctx.clearRect(0,0,w,h);if(!reduced)particles.forEach(p=>p.update(dt));connections();particles.forEach(p=>p.draw());if(!reduced)dataPulse(dt);raf=requestAnimationFrame(render)}
 function start(){if(!raf&&visible&&inViewport){last=0;raf=requestAnimationFrame(render)}}function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function move(e){const r=canvas.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;pointer.active=inside;if(inside){pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top}}
 addEventListener("resize",resize,{passive:true});addEventListener("pointermove",move,{passive:true});addEventListener("blur",()=>pointer.active=false);
 document.addEventListener("visibilitychange",()=>{visible=!document.hidden;if(visible)start();else stop()});if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{inViewport=entries[0].isIntersecting;if(inViewport)start();else stop()},{threshold:0});observer.observe(canvas)}resize();start()
})();