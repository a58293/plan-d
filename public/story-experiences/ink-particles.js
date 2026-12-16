// A band of pigment follows each current. Spring offsets belong to the grains,
// so reversing the scroll never resets a mouse wake.
(() => {
  if(matchMedia('(max-width:700px), (pointer:coarse) and (max-height:600px)').matches)return;
  const canvas = document.querySelector('.ink-current');
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const embedded = window.parent !== window;
  const pointer = {x:0,y:0,vx:0,vy:0,active:false};
  const wake=[];
  let width=0, height=0, small=false, grains=[], elapsed=0, last=0, frame=0;
  let inView=true, active=!embedded, progress=0, wave=null;
  const TAU=2*Math.PI;
  function resize() {
    width=canvas.clientWidth; height=canvas.clientHeight;
    small=width<=720;
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2800000/Math.max(1,width*height)));
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    let seed=8391;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const count=Math.min(small?4700:15000,Math.max(2300,Math.floor(width*height/76)));
    grains=Array.from({length:count},(_,i)=>{
      const cloud=i<count*.10;
      const gold=i>count*.91;
      const strand=i%4;
      return {strand,cloud,gold,u:rand(),v:rand(),phase:rand()*TAU,
        spread:(rand()+rand()+rand()-1.5)*(rand()<.24?.115:gold?.012:.019),
        size:(gold?.55:.74)+rand()**5*(gold?1.45:2.1),
        speed:(.004+rand()*.009)*(strand%2?-1:1),dx:0,dy:0,vx:0,vy:0};
    });
    wave=null;
  }
  function aim(x,y,pulse) {
    if(reduced.matches||!active)return;
    const px=(x+1)*.5*width, py=(y+1)*.5*height;
    const limit=n=>Math.max(-34,Math.min(34,n));
    pointer.vx=pointer.active?limit(px-pointer.x):0;
    pointer.vy=pointer.active?limit(py-pointer.y):0;
    const distance=Math.hypot(pointer.vx,pointer.vy);
    if(pulse||distance>1){
      const n=pulse?112:Math.ceil(Math.min(15,distance*.6));
      for(let i=0;i<n;i++){
        const angle=Math.random()*TAU;
        const speed=(pulse?135:40)*(.2+Math.random());
        const r=4+Math.random()*(pulse?22:14);
        wake.push({x:px+r*Math.cos(angle),y:py+r*Math.sin(angle),
          vx:speed*Math.cos(angle)-pointer.vx*1.8,vy:speed*Math.sin(angle)-pointer.vy*1.8,
          age:0,life:.45+Math.random()*.95,gold:Math.random()<.32,size:.7+Math.random()*1.5});
      }
      if(wake.length>580)wake.splice(0,wake.length-580);
    }
    Object.assign(pointer,{x:px,y:py,active:true});
    if(pulse)wave={x:px,y:py,t:elapsed};
  }
  const leave=()=>{pointer.active=false;};
  if(!embedded) {
    const stage=canvas.parentElement;
    const move=e=>{
      const b=canvas.getBoundingClientRect();
      aim((e.clientX-b.left)*2/b.width-1,(e.clientY-b.top)*2/b.height-1,e.type==='pointerdown');
    };
    stage.addEventListener('pointermove',move,{passive:true});
    stage.addEventListener('pointerdown',move,{passive:true});
    stage.addEventListener('pointerleave',leave);
    stage.addEventListener('pointercancel',leave);
    stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
  }
  window.addEventListener('message',e=>{
    if(!embedded||e.source!==parent||e.origin!==window.origin)return;
    const {type,x,y,visible}=e.data||{};
    if(type==='lumen-story-active'){active=!!visible;if(!active)leave();run()}
    if(type==='lumen-story-leave')leave();
    if((type==='lumen-story-look'||type==='lumen-story-pulse')&&Number.isFinite(x)&&Number.isFinite(y))aim(x,y,type==='lumen-story-pulse');
  });
  // Four sweeping, irregular filaments around the open water. A change in
  // chapter shifts the currents and the position of the negative space.
  function paint(time) {
    frame=0;
    if(!active||!inView||document.hidden||reduced.matches)return;
    frame=requestAnimationFrame(paint);
    if(time-last<(small?32:21))return;
    const dt=Math.min(.05,(time-last)/1000);
    elapsed+=dt; last=time;
    const step=dt*60, damping=Math.exp(-dt*6.5);
    progress=window.storyPreview?.progress()||0;
    const t=elapsed,p=progress,depth=Math.sin(p*Math.PI);
    ctx.clearRect(0,0,width,height);
    const radius=Math.min(175,Math.max(90,width*.121));
    const center=small?.55:.69,cy=small?.73:.51;
    const flow=Math.sin(t*.23+p*5);
    const waveAge=wave?t-wave.t:0;
    if(waveAge>1.3)wave=null;
    let style=-1;
    for(const g of grains){
      const group=g.gold?2:g.cloud?0:1;
      if(group!==style){style=group;ctx.fillStyle=['rgba(1,14,14,.45)','rgba(0,11,12,.79)','rgba(248,216,143,.84)'][group]}
      const u=g.u=(g.u+g.speed*dt+1)%1;
      let x,y;
      if(g.cloud){
        x=width*u; y=height*(g.v+.022*Math.sin(u*TAU+t*.41+g.phase));
      }else{
        const k=g.strand;
        const a=(u-.5)*3.45+Math.PI*(k%2)+.36*Math.sin(p*5+k)+.08*flow;
        const bend=.037*Math.sin(4*a+t*.27+k)+.017*Math.cos(7*a-t*.23)+.006*Math.sin(15*a+t*.27);
        const band=(k<2?.24:.34)-.046*depth+bend+g.spread+.004*Math.sin(g.phase+t*.53)
          +.009*Math.sin(8*a+t*.31+Math.floor(g.v*5))+(g.gold?.012:0);
        const sx=small?1.85:1;
        x=width*(center+sx*band*Math.cos(a)+.025*Math.cos(p*9+k));
        y=height*(cy+(small?.82:1.5)*band*Math.sin(a)-.115*Math.cos(a)+.034*Math.sin(t*.32+p*7+k));
      }
      let fx=0,fy=0;
      if(pointer.active){
        const dx=x+g.dx-pointer.x,dy=y+g.dy-pointer.y;
        const d2=dx*dx+dy*dy;
        if(d2<radius*radius){
          const d=Math.sqrt(d2)+.01,force=1-d/radius;
          const f=force*force*(g.gold?2.1:3.6)/d;
          fx=(dx-.78*dy)*f+pointer.vx*.094*force;
          fy=(dy+.78*dx)*f+pointer.vy*.094*force;
        }
      }
      if(wave){
        const dx=x-wave.x,dy=y-wave.y,d=Math.sqrt(dx*dx+dy*dy)+.01;
        const f=Math.max(0,1-Math.abs(d-340*waveAge)/53)*(1-waveAge/1.3)*3/d;
        fx+=dx*f;fy+=dy*f;
      }
      g.vx=(g.vx+(fx-g.dx*.015)*step)*damping;
      g.vy=(g.vy+(fy-g.dy*.015)*step)*damping;
      g.dx+=g.vx*step;g.dy+=g.vy*step;
      x+=g.dx;y+=g.dy;
      if(x<0||x>width||y<0||y>height)continue;
      const fade=g.cloud?1:Math.min(1,u*12,(1-u)*12);
      const s=g.size*fade*(g.gold?.91+.28*Math.sin(t*1.1+g.phase):1);
      if(s>1.8){
        ctx.beginPath();ctx.arc(x,y,s*.51,0,TAU);ctx.fill();
      }else ctx.fillRect(x,y,s,s*.86);
    }
    // A short, dissipating wake also gives feedback over the dark water.
    for(let i=wake.length-1;i>=0;i--){
      const w=wake[i];
      w.age+=dt;
      if(w.age>w.life){wake.splice(i,1);continue}
      const drift=Math.sin(w.y*.024+t)*15;
      w.x+=(w.vx+drift)*dt;w.y+=(w.vy-11)*dt;
      w.vx*=1-dt*.86;w.vy*=1-dt*.86;
      ctx.globalAlpha=.86*(1-w.age/w.life);
      ctx.fillStyle=w.gold?'#ffe5a6':'#020d0c';
      ctx.fillRect(w.x,w.y,w.size,w.size);
    }
    ctx.globalAlpha=1;
    pointer.vx*=.63;pointer.vy*=.63;
  }
  function run(){
    if(frame)cancelAnimationFrame(frame);
    frame=0; last=performance.now();
    if(active&&inView&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;run()}).observe(canvas);
  document.addEventListener('visibilitychange',run);
  reduced.addEventListener('change',run);
  resize();run();
})();
