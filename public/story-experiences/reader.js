if(matchMedia('(max-width:700px), (pointer:coarse) and (max-height:600px)').matches){
 location.replace('/series/flower-gods/jingxin#gallery')
}else{
 const back=document.querySelector('.return');
 if(document.referrer && new URL(document.referrer).origin===location.origin)back.onclick=e=>{if(history.length>1&&!e.ctrlKey&&!e.metaKey){e.preventDefault();history.back()}};

const W=1676,H=939,area=document.querySelector('main'),water=document.querySelector('#water'),forms=document.querySelector('#forms'),c=forms.getContext('2d');
const gl=water.getContext('webgl',{alpha:false,antialias:false});
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(x,y,t)=>x+(y-x)*t;
const mouse={x:-800,y:-800,dx:0,dy:0},pos={x:-800,y:-800},still=matchMedia('(prefers-reduced-motion:reduce)');
let startTime=0,travel=0,zoom=1,opening=0,destination=0,from=0,changed=0,duration=1,touchY;
const caption=document.querySelector('aside');
const chapters=window.storyChapters;
let currentShot='',quiet=false;
const prints=document.getElementById('prints');
function slot(shot,index){
 if(currentShot===shot.id)return;
 currentShot=shot.id;area.dataset.shot=shot.id;quiet=shot.id==='09';
 document.body.classList.toggle('silent',quiet);
 area.style.setProperty('--crop',String([1,1.036,1.068][index]));
 const prior=prints.querySelector('img.show');
 function removeOld(){if(prior){prior.classList.remove('show');setTimeout(()=>prior.remove(),800)}}
 if(!shot.src){removeOld();return}
 const image=new Image();image.alt=shot.label;
 image.onload=()=>{if(currentShot!==shot.id)return;prints.append(image);requestAnimationFrame(()=>{image.classList.add('show');removeOld()})};
 image.onerror=removeOld;image.src=shot.src
}
function measureSlots(){
 copy.style.setProperty('--slot-height',book.clientHeight+'px')
}
const book=document.querySelector('#book'),copy=document.querySelector('#copy'),plate=document.querySelector('#plate'),reader=document.querySelector('#reader'),bar=document.querySelector('#bar i');
let ch=0,to=0,begin=-1,scroll=0,goal=0,limit=0,edgeTime=0,lastWheel=-1000,locked=0;
function loadChapter(i,back=false){
 ch=i;
 document.querySelector('#num').textContent=chapters[i].name;
 document.querySelector('h1').textContent=chapters[i].title;
 measureSlots();
 copy.replaceChildren(...chapters[i].shots.map(shot=>{
  const block=document.createElement('article');block.dataset.slot=shot.id;
  for(const line of shot.body){const el=document.createElement('p');el.textContent=line;if(line.startsWith('L U')||line==='绘 屿 造 物')el.className='sign';block.append(el)}
  return block
 }));
 limit=Math.max(0,copy.offsetHeight-book.clientHeight);goal=scroll=back?limit:0;edgeTime=performance.now();
 renderText()
}
function renderText(){
 const nodes=[...copy.children];
 let i=0;
 for(let j=1;j<nodes.length;j++)if(scroll+book.clientHeight*(nodes[j].dataset.slot==='09'?.15:.5)>=nodes[j].offsetTop)i=j;
 slot(chapters[ch].shots[i],i);
 copy.style.transform='translateY('+(-scroll)+'px)';
 bar.style.width=(limit?scroll/limit*100:100)+'%';
 bar.parentNode.setAttribute('aria-valuenow',Math.round(limit?scroll/limit*100:100))
}
new ResizeObserver(()=>{measureSlots();const fraction=limit?goal/limit:0;limit=Math.max(0,copy.offsetHeight-book.clientHeight);goal=scroll=fraction*limit;renderText()}).observe(book);
function advance(amount,fresh,button=false){
 const now=performance.now();
 if(begin>=0||now<locked||opening<.8)return;
 const dir=Math.sign(amount);
 const atEdge=dir>0?scroll>=limit-.5:scroll<=.5;
 if(!atEdge){
   goal=Math.max(0,Math.min(limit,goal+amount));
   edgeTime=now;return
 }
 if(!fresh||(!button&&now-edgeTime<420))return;
 if(ch+dir<0||ch+dir>3){if(button&&dir>0)replay();return}
 from=ch;to=ch+dir;begin=now;off();taps.length=0
}
function replay(){
 startTime=performance.now();begin=-1;opening=0;to=from=0;loadChapter(0);off();taps.length=0
}
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaY)<.5)return;
 const now=performance.now(),fresh=now-lastWheel>190;lastWheel=now;
 const unit=e.deltaMode===1?18:e.deltaMode===2?book.clientHeight:1;
 advance(Math.sign(e.deltaY)*Math.min(book.clientHeight*.68,Math.abs(e.deltaY)*unit*.8),fresh)
},{passive:true});
window.onkeydown=e=>{
 if(e.key.toLowerCase()==='r'||e.key==='Home')replay();
 if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){
 e.preventDefault();advance((e.key.endsWith('Down')?1:-1)*book.clientHeight*(e.key.startsWith('Page')?.68:.24),!e.repeat)}
};
loadChapter(0);
function camera(now){
 opening=still.matches?1:clamp((now-startTime)/3100);
 const u=begin<0?0:smooth((now-begin)/(still.matches?1:2360));
 if(begin>=0&&u>=.5&&ch!==to)loadChapter(to,to<from);
 const index=begin<0?ch:mix(from,to,u);
 if(begin>=0&&u===1){begin=-1;locked=now+240;edgeTime=now}
 travel=clamp(index-1);destination=ch!==0||begin>=0?1:0;
 zoom=still.matches?1:1+travel*.48+travel*travel*2.6;
 const first=index<1,phase=first?index:3-index;
 const layer=first||index>2?1-smooth((phase-.13)/.76):0;
 plate.classList.toggle('final',index>2);

 area.style.opacity=smooth(opening/.62); plate.style.opacity=index<=1?smooth(index):index<=2?1-smooth((index-1)*1.65):layer;
 plate.style.transform='scale('+(1+(1-smooth(opening))*.085)+')';
 const front=138-185*(1-index);
 plate.style.maskImage=first&&index>0?'linear-gradient(108deg,black '+(front-5)+'%,transparent '+(front+46)+'%)':'none';
 document.querySelector('#glow').style.opacity=index>2?.56*Math.sin((index-2)*Math.PI):0;
 forms.style.transform='scale('+zoom+')';
 forms.style.opacity=smooth((opening-.26)/.69)*(1-smooth(index/.78));
 const fade=smooth((opening-.42)/.53)*(1-smooth(Math.min(u,1-u)*3.6));
 reader.style.opacity=caption.style.opacity=quiet?0:fade;
 document.querySelector('#shade').style.opacity=quiet?0:.12+.88*fade;
 if(Math.abs(scroll-goal)>.4){
 scroll=still.matches?goal:mix(scroll,goal,.38);
 if(Math.abs(scroll-goal)<.5){scroll=goal;edgeTime=now}
 renderText()
 }
}
const lag={x:-800,y:-800,z:0};const taps=[],cooldown=1000;
area.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('button')||travel>.01||destination)return;
 const b=water.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
 if(y>H*.81)return;
 const now=performance.now();if(taps.length && now-taps[0].start<cooldown)return; taps.unshift({x,y,start:now});if(taps.length>6)taps.pop()
});
const age=a=>(performance.now()-a.start)/1000;
function off(){mouse.x=-800;mouse.y=-800;mouse.dx=mouse.dy=0}
area.onpointermove=e=>{if(travel>.01||destination)return;
 const r=water.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(mouse.x>0){mouse.dx=Math.max(-65,Math.min(65,mouse.dx*.7+(x-mouse.x)*.9));mouse.dy=Math.max(-65,Math.min(65,mouse.dy*.7+(y-mouse.y)*.9))}
 else {pos.x=x;pos.y=y}
 mouse.x=x;mouse.y=y
};
area.onpointerleave=off;window.onblur=off;
function fit(){
 const d=Math.min(1.7,devicePixelRatio,2300/water.clientWidth);
 for(const el of [water,forms]){el.width=water.clientWidth*d;el.height=water.clientHeight*d}
 c.setTransform(forms.width/W,0,0,forms.height/H,0,0);
 if(gl)gl.viewport(0,0,water.width,water.height)
}
fit();window.onresize=fit;
const load=src=>new Promise((resolve,reject)=>{const im=new Image;im.onload=()=>resolve(im);im.onerror=reject;im.src=src});
function setup(images){
 // Only use the repaired plate behind the original figure and its ribbons.
 const mask=document.createElement('canvas');mask.width=W;mask.height=H;
 const m=mask.getContext('2d');m.fillStyle='black';m.fillRect(0,0,W,H);m.filter='blur(13px)';m.fillStyle='white';
 m.fill(new Path2D('M260 997L260 798L383 722L480 595L563 570L548 501L642 433L683 370L680 273Q768 235 897 281L993 293L1095 281L1280 247L1430 217L1550 200L1730 196L1750 995Z'));
 if(!gl){
  const a=water.getContext('2d');a.drawImage(images[1],0,0,water.width,water.height);return ()=>{}
 }

 // Paint the current corridors in reference coordinates. Blue is reserved for
 // portraits embedded in the paint. Rocks, stairs and plants have no weight.
 const map=document.createElement('canvas');map.width=1280;map.height=718;
 const k=map.getContext('2d');k.fillStyle='#000';k.fillRect(0,0,1280,718);
 k.globalCompositeOperation='lighter';k.lineCap='round';k.lineJoin='round';
 function band(d,w,channel){
   k.strokeStyle=channel;k.lineWidth=w;k.filter='blur('+Math.round(w*.16)+'px)';k.stroke(new Path2D(d));
 }
 const front='#f00',back='#0f0';
 band('M34 267 Q132 290 278 180 Q390 104 515 88 L641 -8',62,front);
 band('M582 6 Q656 183 833 161 Q1006 189 1140 158',49,front);
 band('M750 -20 C875 61 969 54 1106 129 S1205 365 1096 415 Q1001 443 949 498',114,front);
 band('M1152 383 C1093 290 963 308 955 194 Q930 135 857 90',62,front);
 band('M372 116 Q182 198 269 350 Q291 428 473 403',103,front);
 band('M265 227 C288 302 415 312 509 343 M257 440 Q120 406 163 243 M151 542 Q296 582 356 466',52,front);
 band('M28 310 Q69 354 157 333 M171 181 Q96 258 209 407',36,front);
 band('M50 256 C129 174 169 60 315 80 S425 128 524 19 M278 -20 Q266 83 384 86',59,back);
 band('M372 249 C465 155 637 130 731 217 S689 407 518 424 Q422 448 320 368',81,back);
 band('M458 144 C598 101 882 208 799 335 S588 431 461 544',73,back);
 band('M440 302 C490 298 557 377 467 392 M828 351 Q877 286 846 233 M912 181 Q974 297 847 414',54,back);
 band('M357 460 C480 573 587 443 718 406 Q844 352 861 262 M479 560 Q733 533 876 442 T989 328',92,back);
 band('M542 587 C708 543 858 542 994 441 M151 445 Q182 477 228 442',46,back);
 k.filter='none';k.globalCompositeOperation='source-over';
 k.globalCompositeOperation='lighter';band('M660 67 Q709 143 780 143 Q831 136 874 175 M658 150 Q730 205 823 190 M727 59 Q759 65 787 111',44,front);
 k.filter='none';const faces=[[749,75,30,34],[768,100,26,23],[784,88,19,24],[833,88,18,23],[856,264,19,25],[944,146,26,25],[1038,159,23,28],[1086,87,23,27],[1110,342,26,27],[1040,278,23,26],[320,200,21,26],[290,311,21,26],[348,136,23,22],[338,477,21,25],[374,487,26,28],[334,500,16,19],[144,445,18,20],[380,38,16,23],[444,54,16,20],[902,183,20,23],[788,217,17,23],[618,57,16,22],[1015,228,21,27]];

 // Isolate the ink in the right lobe and the long hooked tail, including
 // the gilded contours enclosed by that ink. Both plates contribute.
 const zones=document.createElement('canvas');zones.width=1280;zones.height=718;
 const z=zones.getContext('2d',{willReadFrequently:true});
 z.filter='blur(9px)';z.fillStyle='white';
 z.fill(new Path2D('M585 0 L1120 0 Q1128 30 1197 48 Q1288 89 1243 197 C1221 268 1298 309 1237 417 Q1190 474 1081 467 L976 508 L968 450 Q1139 406 1089 331 L957 316 L918 208 L688 177 L627 113 Z'));
 const zone=z.getImageData(0,0,1280,718).data;
 z.filter='blur(3px)';z.drawImage(images[0],0,0,1280,718);
 const ref=z.getImageData(0,0,1280,718).data;
 z.drawImage(images[1],0,0,1280,718);
 const patched=z.getImageData(0,0,1280,718).data;
 z.filter='none';z.drawImage(mask,0,0,1280,718);
 const blend=z.getImageData(0,0,1280,718).data;
 const field=k.getImageData(0,0,1280,718);
 for(let i=0;i<ref.length;i+=4){
   const b=blend[i]/255,lum=mix(ref[i+1],patched[i+1],b);
   const alpha=zone[i+3]/255*(1-smooth((lum-39)/48));
   field.data[i+2]=Math.round(255*alpha);
 }
 k.putImageData(field,0,0);
 const patches=faces.map(([x,y,rx,ry])=>({x,y,rx,ry,f:0,delay:0}));
 const expression=document.createElement('canvas');expression.width=640;expression.height=359;
 const pen=expression.getContext('2d');pen.scale(.5,.5);
 let previous=0;
 function dissolve(t){
   const dt=Math.min(.12,Math.max(.016,t-previous));previous=t;
   pen.clearRect(0,0,1280,718);
   for(const a of patches){
     const r=Math.hypot(mouse.x*1280/W-a.x,mouse.y*718/H-a.y);
     const goal=1-smooth((r-27)/90);
     if(goal>a.f)a.delay=.32;else a.delay=Math.max(0,a.delay-dt);
     if(goal>a.f||a.delay===0)a.f+=(goal-a.f)*(1-Math.exp(-dt*(goal>a.f?6:1.6)));
     if(a.f<.003)continue;
     pen.save();pen.translate(a.x,a.y);pen.scale(a.rx*1.75,a.ry*1.75);
     const grad=pen.createRadialGradient(0,0,0,0,0,1);
     grad.addColorStop(0,'white');grad.addColorStop(.49,'white');grad.addColorStop(1,'transparent');
     pen.globalAlpha=a.f;pen.fillStyle=grad;pen.fillRect(-1,-1,2,2);pen.restore();
   }
   gl.activeTexture(gl.TEXTURE4);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,expression);
 }
 const prog=gl.createProgram();
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;uniform vec3 cam;uniform sampler2D moon;uniform sampler2D paint,plate,matte,weights,faces;uniform vec3 hits[6];uniform float t;uniform vec4 mouse;uniform vec3 linger;
 
 float hash(vec2 n){
   vec3 v=fract(vec3(n.xyx)*vec3(.1031,.1030,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 xy){
   vec2 i=floor(xy),u=fract(xy);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 vec3 ink(vec2 p){return mix(texture2D(paint,p).rgb,texture2D(plate,p).rgb,texture2D(matte,p).r);}
 void main(){
 vec2 screen=uv;
 vec2 pivot=vec2(.44,.40);
 float p=cam.x;
 vec2 v=screen-pivot;
 float dist=length(v*vec2(1.5,1.));
 vec2 sceneUV=pivot+v/cam.y;
 #define uv sceneUV
 vec2 size=vec2(1676.,939.),a=uv*size,d=a-mouse.xy;
 vec3 w=texture2D(weights,uv).rgb;w.r=max(w.r,w.b);
 vec2 q=uv*vec2(1280.,718.);
 float bank=1.-smoothstep(540.,586.,q.y);
 bank*=smoothstep(104.,171.,q.x+max(0.,365.-q.y)*.88);
 bank*=1.-smoothstep(0.,38.,q.y-527.)*smoothstep(900.,1010.,q.x);
 bank*=1.-smoothstep(0.,34.,q.y-447.)*smoothstep(1030.,1088.,q.x);
 float f=texture2D(faces,uv).a;
 vec2 tail=a-linger.xy;
 float near=1.-smoothstep(0.,117.,length(d));
 float retreat=linger.z*(1.-smoothstep(0.,99.,length(tail)));
 vec2 current=vec2(sin(a.y*.017+t*.85+sin(a.x*.011-t*.47)),cos(a.x*.015+t*.66+sin(a.y*.018+t*.53)));
 vec2 bend=vec2(sin(a.x*.038+a.y*.015+t),cos(a.y*.045+t*.85));
 // Inverse sampling displaces the original pigment away from the cursor.
 vec2 pull=-d*near*.64-tail*retreat*.30+near*(vec2(-d.y,d.x)*.09+3.*bend-mouse.zw*.09);
 vec2 under=vec2(sin(a.y*.012-t*.59+cos(a.x*.009+t*.42)),cos(a.x*.013+t*.54+sin(a.y*.014-t*.39)));
 vec2 rear=vec2(16.,11.)*under+4.*current;
 vec2 flow=mix(rear,current*vec2(8.,7.)+1.5*bend,w.r)*max(w.r,w.g);
 flow+=pull*min(1.,w.r+w.g+f)*.88;
 
 flow*=bank;
 float edge=smoothstep(0.,38.,min(min(a.x,a.y),min(size.x-a.x,size.y-a.y)));
 float clearInk=0.,glint=0.;vec2 offset=vec2(0.);
 for(int i=0;i<6;i++){
   vec3 hit=hits[i];float life=hit.z;
   if(life<0.||life>5.5)continue;
   vec2 delta=a-hit.xy;
   float r=length(delta);
   float radius=266.*(1.-exp(-1.7*life));
   float phase=length(delta*vec2(.93,1.13))-radius+2.2*sin(a.x*.051+t)+1.8*cos(a.y*.062-t);
   float decay=smoothstep(.0,.12,life)*(1.-smoothstep(.14,1.72,life));
   float ring=exp(-phase*phase*.032)-.51*exp(-.018*(phase+8.)*(phase+8.));
   float echo=exp(-.045*(phase+32.)*(phase+32.));
   float sense=bank*smoothstep(.0,.3,max(w.r,w.g)+f);
   float wave=(ring+.26*echo)*sense*decay;
   flow+=delta/max(1.,r)*wave*5.6;
   glint+=wave*.066*(.62+.38*sin(a.x*.061+a.y*.044));
   float range=length(delta*vec2(.89,1.17))+13.*current.x+6.*sin(a.x*.07+t)+5.*cos(a.y*.09-t)+8.*sin((a.x+a.y)*.044);
   float clear=(1.-smoothstep(42.,136.,range))*smoothstep(0.,.29,life-r*.0023)*(1.-smoothstep(2.,5.4,life));
   if(clear*sense>clearInk){clearInk=clear*sense;offset=delta;}
 }
 vec2 at=uv+flow*edge/size;
 vec3 color=ink(at);
 float gap=length(d*vec2(.88,1.14))+5.*bend.x+4.*current.y;
 float escape=max(1.-smoothstep(3.,56.,gap),linger.z*.64*(1.-smoothstep(0.,53.,length(tail))));
 if(escape>.001){
   float mud=bank*smoothstep(.03,.55,max(w.r,w.g))*(1.-smoothstep(.17,.36,color.g));
   vec3 below=ink(vec2(.44,.36)+.022*current+.008*bend)*.74;
   color=mix(color,max(color,below),.55*escape*mud);
 }
 if(f>.005){
   vec2 slip=vec2(24.+7.*bend.x,11.*current.y+3.*bend.y)/size;
   vec3 veil=.5*(ink(at+slip)+ink(at-slip));
   color=mix(color,veil,.84*f*smoothstep(.15,.7,w.r));
 }
 float power=clearInk;
 float field=bank*smoothstep(.02,.58,max(max(w.r,w.g),f));
 if(power>.002 && field>.001){
   vec2 rad=offset/max(65.,length(offset)),side=vec2(-rad.y,rad.x);
   vec2 u=a+current*12.+bend*3.-vec2(5.,-3.)*t;
   vec2 fibre=vec2(.82*u.x+.56*u.y,.82*u.y-.56*u.x);
   float folds=noise(fibre/vec2(68.,17.));
   float threads=noise(fibre/vec2(25.,3.6));
   float edgeNoise=.27*(folds-.5)+.11*(threads-.5)+.08*(noise(u*.23)-.5);
   float front=power+edgeNoise;
   float cleanse=smoothstep(.08,.80,front);
   float rim=smoothstep(.05,.36,front)*(1.-smoothstep(.36,.7,front));
   vec2 source=at-(rad*53.+side*15.+bend*6.)*rim/size;
   vec3 displaced=ink(source);
   color=mix(color,displaced,rim*field*.86);
   // The exposed pool uses the original jade water and its shafts of light.
   float shaft=noise(vec2((a.x+a.y*.48)*.026+t*.21,a.y*.002));
   vec2 waterUV=vec2(.44,.351)+.043*sin(.006*a+.14*t)+.007*current+.003*bend;
   vec3 clearWater=ink(waterUV)*vec3(.88,.96,.98);
   clearWater+=vec3(.15,.18,.17)*(.36+.42*folds+.53*shaft*shaft);
   clearWater*=1.-.33*uv.y;
   vec3 light=vec3(.73,.97,.85);
   float bloom=exp(-.000214*dot(offset,offset))*power;
   clearWater+=light*bloom*(.068+.041*shaft);
   float strength=bank*max(smoothstep(.13,.58,w.r),1.-smoothstep(.25,.59,color.g))*smoothstep(.0,.52,max(max(w.r,w.g),f));
   color=mix(color,clearWater,cleanse*strength);
   float glimmer=exp(-abs(front-.54)*29.)*(.23+.77*threads);
   color+=strength*(light*.18*glimmer+vec3(.21,.19,.1)*rim*pow(threads,5.));
 }
 color+=vec3(.75,1.,.89)*glint;
 float phase=cam.z;
 float light=1.-smoothstep(.0,1.,distance(screen*vec2(1.15,1.),vec2(.46,.19)));
 float dawn=smoothstep(.0,.78,phase+.34*light-.09);
 color=mix(vec3(.008,.037,.04),color,dawn)*smoothstep(0.,.23,phase);
 color+=vec3(.22,.32,.26)*light*sin(3.14159*phase)*(.54+.46*noise(vec2(screen.x*33.+screen.y*12.+t*.42,screen.y*2.)));
 if(p>.015){
   float fog=noise(sceneUV*11.+t*.075)*.7+noise(sceneUV*27.-t*.09)*.3;
   float depth=dist+.13*(fog-.5);
   float pass=smoothstep(.02,.41,1.76*p-depth-.18);
   vec2 farUV=vec2(.645,.41)+(screen-vec2(.645,.41))*vec2(.888,1.)*(1.26-.32*p);
   farUV.x+=.045;
   vec3 farColor=texture2D(moon,clamp(farUV,.001,.999)).rgb;
   float rush=sin(p*3.14159);
   vec3 streak=vec3(0.);
   for(int j=1;j<=6;j++)streak+=ink(at+v*(float(j)-3.5)*.017*rush);
   color=mix(color,streak/6.,rush*.62);
   color=mix(color,farColor,pass);
   color+=vec3(.30,.44,.48)*rush*(.45+fog)*exp(-4.*abs(depth-1.76*p+.39));
 }
 gl_FragColor=vec4(color,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const loc=n=>gl.getUniformLocation(prog,n);
 [images[0],images[1],mask,map,expression,images[2]].forEach((img,i)=>{
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.uniform1i(loc(['paint','plate','matte','weights','faces','moon'][i]),i)
 });
 const cameraLoc=loc('cam'),lt=loc('linger'),tm=loc('t'),ms=loc('mouse'),hs=loc('hits[0]');
 return t=>{dissolve(t);
 const hits=new Float32Array(18);
 for(let i=0;i<6;i++){const h=taps[i];hits.set(h?[h.x,h.y,age(h)]:[0,0,-1],i*3)}
 gl.uniform3f(cameraLoc,travel,zoom,opening);gl.uniform3f(lt,lag.x,lag.y,lag.z);gl.uniform3fv(hs,hits);gl.uniform1f(tm,t);gl.uniform4f(ms,pos.x,pos.y,mouse.dx,mouse.dy);gl.drawArrays(gl.TRIANGLES,0,3)}
}
const {sin,cos,PI}=Math;
const black='#081614',gold='#e4c283',jade='#93b6a1';
function line(path,col,w,alpha=1){
 c.save();c.globalAlpha*=alpha;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(path));c.restore()
}
function shape(path,fill=black){c.fillStyle=fill;const path2=new Path2D(path);c.fill(path2);if(fill===black){c.save();c.globalAlpha*=.46;c.strokeStyle='#baad83';c.lineWidth=.85;c.stroke(path2);c.restore()}}
function local(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function limb(len,w,end,bend){
 const b=bend;
 shape('M '+(-w)+' 1 Q '+(-w*1.25+b)+' '+(-len*.42)+' '+(-end)+' '+(-len)+' Q 0 '+(-len-end)+' '+end+' '+(-len)+' Q '+(w+b)+' '+(-len*.6)+' '+w+' 1 Q 0 '+(w*1.3)+' '+(-w)+' 1');
 line('M '+(-w*.8)+' 0 Q '+(-w+b)+' '+(-len*.4)+' '+(-end*.7)+' '+(-len*.9),gold,.86,.82);
 line('M '+(w*.7)+' 0 Q '+(w+b)+' '+(-len*.48)+' 0 '+(-len*.86),jade,.45,.34)
}
function hand(t,spread){
 shape('M-3 2 Q-7 -6 -5 -13 L5 -14 Q7 -10 3 2Z');
 for(let i=0;i<5;i++){
  const thumb=i===0,l=[9,12,15,13,10][i],x=thumb?-4:(i-2.5)*2.6;
  local(x,thumb?-5:-12,(i-2.6)*(.16+.17*spread)+(thumb?-.45:0),()=>{
    const k=1.6*sin(t+i*.47)+1.7;
    const path='M0 0 Q-1 '+(-l*.35)+' 0 '+(-l*.64)+' L'+k+' '+(-l);
    line(path,black,thumb?2.8:1.95);line(path,gold,.42,.65)
  })
 }
}
function arm(side,t,reach,pose,grasp,guard){
 const wave=sin(t),a=side*(pose+.36*wave+.53*(1-reach))+.12*cos(2*t);
 const elbow=-side*(.42+.53*(1+sin(t+.9))+.42*(1-reach));
 const fold=mix(a,side*(2.88+.05*sin(t)),guard);
 local(side*18,-64,fold,()=>{
  limb(38,7.4,4.5,side*2);
  local(0,-38,mix(elbow,-side*3.17,guard),()=>{
   limb(35,5,2.9,-side*2.5);
   local(0,-35,side*mix(.22+.38*sin(t*1.4),.09,guard),()=>{c.scale(side,1);hand(t*1.6,grasp*(1-guard))})
  })
 })
}
function ghost(g,t,dt){
 const [x,y,scale,angle,phase,opacity,pose]=g;
 const headX=x+86*scale*sin(angle),headY=y-86*scale*cos(angle);
 const distance=Math.min(Math.hypot(mouse.x-headX,mouse.y-headY),Math.hypot(mouse.x-x,mouse.y-y)+27);
 if(distance<132){
   if(!g.seen){g.seen=true;g.start=t;g.direction=(mouse.x<headX?1:-1)}
   g.until=t+.48+.32*(1+sin(phase));
 }
 if(t>g.until)g.seen=false;
 const since=t-g.start;
 const shock=g.seen?smooth(since/.075)*(1-smooth((since-.11)/.22)):0;
 const goal=g.seen?smooth((since-.085)/.26):0;
 g.guard=mix(g.guard,goal,1-Math.exp(-dt*(goal>g.guard?19:2.4)));
 const guard=smooth(g.guard);
 const hide=g.seen?smooth((since-.39)/.57):0;
 g.hide=mix(g.hide,hide,1-Math.exp(-dt*(hide>g.hide?10:4.1)));
 const hideDepth=g.hide*(.52+.2*cos(phase));
 g.clock+=dt*(1-.93*Math.max(guard,shock));
 const beat=g.clock*(.74+.13*cos(phase))+phase;
 const dist=Math.hypot(mouse.x-x-86*scale*sin(angle),mouse.y-y+86*scale*cos(angle));
 const away=(x+86*scale*sin(angle)-mouse.x)*cos(angle)+(y-86*scale*cos(angle)-mouse.y)*sin(angle);
 const target=(1-smooth(dist/142))*Math.tanh(away/18);
 g.bend=mix(g.bend||0,target,1-Math.exp(-dt*6));
 const v=1-hideDepth,stretch=.5+.5*sin(beat*1.53+.7*sin(beat));
 const tilt=angle+g.direction*(.35*guard+.14*shock)+.12*sin(beat)+.05*sin(beat*2.3)+g.bend*(.32+.05*sin(t*2));
 local(x,y,tilt,()=>{
 c.scale(scale,scale);
 let pulse=0;
 for(const h of taps){
  const d=Math.hypot(h.x-x-73*scale*sin(angle),h.y-y+73*scale*cos(angle)),a=age(h);
  pulse=Math.max(pulse,(1-smooth((d-64)/102))*smooth((a-d*.0023)/.29)*(1-smooth((a-2)/3.4)))
 }
 c.globalAlpha=opacity*(1-pulse)*(1-.77*g.hide);
 // The root remains pooled in the ink as the torso folds back into it.
 const fade=c.createLinearGradient(0,-48,0,47);fade.addColorStop(0,black);fade.addColorStop(1,'rgba(7,24,22,0)');
 c.scale(1-.17*guard,.25+.75*v+.09*shock-.10*guard);
 for(let i=0;i<9;i++){
 const q=i*1.85-8,z=sin(beat+i*.4)*17;
 line('M'+q+' -48 Q'+(q+z)+' 0 '+(q+z*2-32)+' 31 T-75 60',i===4?gold:black,i===4?.6:2+i%4,i===4?.55:.49)
 }
 c.globalAlpha*=smooth(v*2.8);
 c.scale(1,.90+.14*stretch);

 shape('M-40 41 Q-3 7 -12 -26 C-20 -37 -28 -57 -21 -66 Q-19 -70 -7 -72 L-5 -85 L6 -83 L6 -72 Q23 -70 24 -62 C24 -47 12 -38 13 -18 Q13 6 42 41Z',fade);
 c.save();c.globalAlpha*=smooth((v-.12)*1.6);
 local(0,-77+guard*9,mix(.3*sin(beat*1.42)-.23,.82,guard)-.32*shock,()=>{
 if(g.direction<0)c.scale(-1,1);
 shape('M-6 2 Q-11 -5 -11 -15 C-11 -32 10 -31 11 -17 L11 -11 L14 -7 L11 -6 Q10 1 7 1 L3 1 L2 8Z');
 line('M-9 -17 C-9 -28 8 -31 11 -16 L10 -11 L13 -7 L10 -6 M9 -3 Q10 2 5 1',gold,1.15,.88);
 line('M-7 -14 Q-3 -17 5 -12 L9 -13 M1 -8 Q2 -2 6 0',jade,.65,.5);
 line('M-4 -19 C-9 -8 -12 -2 -10 9 Q-6 24 -17 24',gold,.55,.5)
 });
 c.restore();
 for(let i=0;i<6;i++){
 const q=i*3-8;
 line('M'+(q-9)+' -65 Q'+q+' -60 '+(q+7)+' -68 Q'+(q+10)+' -41 '+q+' -32 T'+(q-13)+' 6',i%3?gold:jade,.55,.24+.08*(i%3))
 }
 line('M-15 -52 C-5 -46 6 -45 15 -56 M-12 -48 Q-5 -39 4 -42 M-9 -40 Q6 -30 12 -44',gold,.68,.48);
 arm(-1,beat*1.73,v,pose,stretch,smooth(guard*1.23));
 arm(1,beat*1.41+2.5,v,pose+.29,1-stretch,smooth((guard-.15)/.85))
 })
}
const figures=[
 [313,431,.91,.48,.9,.91,.85],[410,354,.72,.76,3.3,.85,1.11],
 [389,536,.86,-.31,4.7,.83,.66],[239,365,.69,-.18,2,.68,.73],
 [560,208,.65,.45,1.3,.75,.88],[1078,155,.85,-.88,2.4,.89,.96],
 [1240,180,.91,-.63,4.1,.94,.86],[1341,208,1.04,-.23,6.3,.98,.72],
 [1474,176,.75,-.11,3.6,.85,.89],[1165,208,.75,-1.43,1.8,.94,1.2],
 [1398,538,.86,-.57,3.4,.83,1.07],[1422,502,.65,.42,5.2,.86,.71],
 [357,713,.78,.63,1.4,.81,.83],[270,719,.57,-.18,5.6,.76,.62]
];figures.forEach(g=>{g.guard=0;g.hide=0;g.clock=0;g.direction=1;g.start=-10;g.until=-10});
Promise.all([load('assets/mud.webp'),load('assets/pool.webp'),load('assets/moon-scene.webp')]).catch(()=>[]).then(images=>{
 let draw;
 try{draw=images.length?setup(images):()=>{}}catch(error){console.warn(error);draw=()=>{}}
startTime=performance.now();area.style.opacity=0;area.style.visibility="visible";let last=0,t=0;
 function frame(now){
 requestAnimationFrame(frame);if(now-last<28)return;
 const dt=Math.min(.07,(now-last)/1000);last=now;if(!still.matches)t+=dt;
 if(mouse.x<0)pos.x=-800;
 else {pos.x=mix(pos.x,mouse.x,1-Math.exp(-dt*11));pos.y=mix(pos.y,mouse.y,1-Math.exp(-dt*11))}
 if(pos.x>=0){
   if(lag.z<.02){lag.x=pos.x;lag.y=pos.y}
   const follow=1-Math.exp(-dt*5);
   lag.x=mix(lag.x,pos.x,follow);lag.y=mix(lag.y,pos.y,follow);
   lag.z=mix(lag.z,1,follow);
 }else lag.z*=Math.exp(-dt*4);
 mouse.dx*=Math.exp(-dt*5);mouse.dy*=Math.exp(-dt*5);
 camera(now);if(ch===0||ch===2||begin>=0)draw(t);c.clearRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,757);c.clip();for(const g of figures)ghost(g,t,dt);c.restore();
 c.save();c.globalCompositeOperation='destination-out';
 for(const p of taps){
 const life=smooth(age(p)/.35)*(1-smooth((age(p)-2)/3.4));
 if(life<=0)continue;
 const grad=c.createRadialGradient(p.x,p.y,0,p.x,p.y,111*life);
 grad.addColorStop(0,'#000');grad.addColorStop(.63,'#000');grad.addColorStop(1,'transparent');
 c.fillStyle=grad;c.fillRect(p.x-111,p.y-111,222,222)
 }
 c.restore();
 }
 requestAnimationFrame(frame)
})

}