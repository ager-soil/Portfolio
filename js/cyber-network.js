/* TOP-RIGHT CYBER NETWORK — contained canvas, no full-screen overlay. */
(() => {
 "use strict";
 const C={desktopDensity:.00016,mobileDensity:.00013,min:38,max:112,distance:154,speed:.30,pulse:.008,dpr:1.6};
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const canvas=document.createElement("canvas");canvas.id="cyber-network-canvas";canvas.setAttribute("aria-hidden","true");
 const mount=()=>{if(document.body&&!document.getElementById(canvas.id))document.body.prepend(canvas)};
 if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount,{once:true});
 const ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});if(!ctx)return;
 let w=1,h=1,dpr=1,particles=[],raf=0,last=0,pulseClock=0,visible=!document.hidden;
 const pointer={x:-1000,y:-1000,active:false},rand=(a,b)=>Math.random()*(b-a)+a;
 class Particle{
  constructor(){this.x=rand(0,w);this.y=rand(0,h);this.vx=rand(-C.speed,C.speed);this.vy=rand(-C.speed,C.speed);this.r=rand(1.1,2.35);this.phase=rand(0,Math.PI*2);this.brightness=rand(.72,1)}
  update(dt){const step=Math.min(dt/16.67,2);this.x+=this.vx*step;this.y+=this.vy*step;this.phase+=.022*step;
   if(pointer.active){const dx=pointer.x-this.x,dy=pointer.y-this.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<190){const f=(1-dist/190)*.009*step;this.vx+=dx/dist*f;this.vy+=dy/dist*f}}
   this.vx*=.999;this.vy*=.999;const v=Math.hypot(this.vx,this.vy);if(v>.68){this.vx=this.vx/v*.68;this.vy=this.vy/v*.68}
   if(this.x< -8)this.x=w+8;else if(this.x>w+8)this.x=-8;if(this.y< -8)this.y=h+8;else if(this.y>h+8)this.y=-8
  }
  draw(){const a=(.72+Math.sin(this.phase)*.2)*this.brightness;ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fillStyle=`rgba(166,239,255,${a})`;ctx.shadowColor="rgba(42,205,255,.95)";ctx.shadowBlur=11;ctx.fill();ctx.shadowBlur=0}
 }
 function resize(){const rect=canvas.getBoundingClientRect(),nw=Math.max(1,rect.width||Math.min(innerWidth*.58,760)),nh=Math.max(1,rect.height||Math.min(innerHeight*.66,650)),ow=w,oh=h;w=nw;h=nh;dpr=Math.min(devicePixelRatio||1,C.dpr);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const density=innerWidth<700?C.mobileDensity:C.desktopDensity,count=Math.max(C.min,Math.min(C.max,Math.round(w*h*density)));
  if(particles.length)particles.forEach(p=>{p.x*=w/ow;p.y*=h/oh});particles=Array.from({length:count},()=>new Particle())
 }
 function connections(){const max2=C.distance*C.distance;for(let i=0;i<particles.length;i++){const a=particles[i];for(let j=i+1;j<particles.length;j++){const b=particles[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>max2)continue;const near=1-Math.sqrt(d2)/C.distance;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(75,211,246,${.16+near*.36})`;ctx.lineWidth=.7+near*.7;ctx.shadowColor="rgba(38,194,245,.35)";ctx.shadowBlur=5;ctx.stroke();ctx.shadowBlur=0}}
  if(pointer.active)for(const p of particles){const d=Math.hypot(pointer.x-p.x,pointer.y-p.y);if(d>190)continue;ctx.beginPath();ctx.moveTo(pointer.x,pointer.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=`rgba(133,239,255,${(1-d/190)*.5})`;ctx.lineWidth=1;ctx.stroke()}
 }
 function dataPulse(dt){pulseClock+=dt;if(pulseClock<80)return;pulseClock=0;if(Math.random()>C.pulse)return;const a=particles[Math.floor(Math.random()*particles.length)];let nearest=null,dist=C.distance;for(const b of particles){if(b===a)continue;const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<dist){dist=d;nearest=b}}if(!nearest)return;const t=Math.random(),x=a.x+(nearest.x-a.x)*t,y=a.y+(nearest.y-a.y)*t;ctx.beginPath();ctx.arc(x,y,2.1,0,Math.PI*2);ctx.fillStyle="rgba(226,252,255,.98)";ctx.shadowColor="rgba(56,220,255,1)";ctx.shadowBlur=16;ctx.fill();ctx.shadowBlur=0}
 function render(time){if(!visible)return;const dt=last?Math.min(time-last,40):16.67;last=time;ctx.clearRect(0,0,w,h);if(!reduced)particles.forEach(p=>p.update(dt));connections();particles.forEach(p=>p.draw());if(!reduced)dataPulse(dt);raf=requestAnimationFrame(render)}
 function start(){if(!raf&&visible){last=0;raf=requestAnimationFrame(render)}}function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function move(e){const r=canvas.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;pointer.active=inside;if(inside){pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top}}
 addEventListener("resize",resize,{passive:true});addEventListener("pointermove",move,{passive:true});addEventListener("blur",()=>pointer.active=false);
 document.addEventListener("visibilitychange",()=>{visible=!document.hidden;if(visible)start();else stop()});resize();start()
})();
