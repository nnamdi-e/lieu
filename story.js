{
// Real Lieu screens. Each one breaks into grains of its own pixels as you scroll and rebuilds as the next.
const JOBS=[
 {job:'Fix the login bug',cmd:'git push origin main',risk:'high',steps:'It read src/login.js, edited src/session.js and src/login.js, and ran npm test.',found:'It found and fixed the bug, and all 42 tests pass.',yes:'The fix is on main and the site is updating.',no:'The fix is saved in the project folder, and nothing was pushed.'},
 {job:'Update the packages',cmd:'rm old-settings.json',risk:'high',steps:'It ran npm outdated, edited package.json, and ran npm install and npm test.',found:'Ten of eleven packages are up to date. The last one needs old-settings.json gone.',yes:'All eleven packages are up to date, and the old file is gone.',no:'Ten packages are updated, and the old file is still there.'},
 {job:'Build the pricing page',cmd:'gh pr create --fill',risk:'medium',steps:'It read design/pricing.png, edited src/pricing.html and src/site.css, and ran npm test.',found:'The pricing page is built from your design.',yes:'The pull request is open, so the team can review the page.',no:'The page is saved in the project folder, and nobody was asked to review it.'}];
const $=id=>document.getElementById(id),el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)'),darkQ=matchMedia('(prefers-color-scheme: dark)'),root=document.documentElement;
const theme=()=>root.dataset.theme||(darkQ.matches?'dark':'light'),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const pop=(...e)=>{for(const x of e){x.classList.remove('in');void x.offsetWidth;x.classList.add('in')}};
let job=0,answer=null,sheet=false,typed=0,typing=0,awake=0;const wake=()=>awake=performance.now();

// ---- the screens ----
const cache={};
const shot=k=>{const id=theme()+k;if(cache[id])return cache[id];const src=window.SHOTS?.[theme()]?.img[k];if(!src)return null;const i=new Image;i.onload=()=>{i.ok=1;paintAll()};i.src='data:image/webp;base64,'+src;return cache[id]=i};
// ---- the app's own motion, filmed from the running app and drawn into the same canvas the sand is made from ----
// `loop` is where a finished clip goes back to, so the app keeps breathing; `card` is when the question is on screen.
const clips={};let muted=false; // muted: the browser refused to play, so finished pictures are shown instead
const clipOf=i=>i<2?null:i===2?'work':answer===null?'ask':answer?(i===3?'yes':'done'):'no';
function clip(name){const t=theme(),id=t+job+name;if(clips[id])return clips[id];const c=window.CLIPS?.[t]?.[job]?.[name];if(!c)return null;
 const e=document.createElement('video');e.muted=e.playsInline=true;e.setAttribute('playsinline','');e.preload='auto';const b=atob(c.src),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);e.src=URL.createObjectURL(new Blob([u],{type:'video/mp4'}));$('film').append(e);
 const k=clips[id]={e,loop:c.loop,card:c.card,name,got:false};
 // Safari stops the whole page for a second if a video is drawn before its frame has arrived, so wait to be told.
 if(e.requestVideoFrameCallback){const on=()=>{k.got=true;e.requestVideoFrameCallback(on)};e.requestVideoFrameCallback(on)}else e.addEventListener('timeupdate',()=>k.got=true);
 e.addEventListener('seeking',()=>k.got=false);return k}
const still=i=>calm.matches||muted||(i===4&&answer===null);
const rect=(k,n)=>window.SHOTS?.[theme()]?.rect[k]?.[n];
const devs=[0,1,2,3,4].map(i=>{const box=$('d'+i),cv=document.createElement('canvas');cv.setAttribute('role','img');box.append(cv);return{i,box,cv,g:cv.getContext('2d'),mac:i===1,dirty:true,tex:null}});
const PW=402,PH=874,B=12; // points of the phone's screen, and its rim
const round=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function phone(g,draw){
 round(g,0,0,PW+2*B,PH+2*B,70);const m=g.createLinearGradient(0,0,PW,0);for(const[t,c]of[[0,'#8d8a84'],[.04,'#4b4a47'],[.96,'#4b4a47'],[1,'#8d8a84']])m.addColorStop(t,c);g.fillStyle=m;g.fill();
 round(g,3,3,PW+2*B-6,PH+2*B-6,67);g.fillStyle='#050505';g.fill();
 g.save();g.translate(B,B);round(g,0,0,PW,PH,58);g.clip();draw();g.fillStyle='#000';round(g,PW/2-62,11,124,36,18);g.fill();g.restore()}
const full=(g,k)=>{const i=shot(k);if(i?.ok)g.drawImage(i,0,0,PW,PH)};
// measured at ten times the size: on a plain 1x screen browsers round each letter at 17 px, which pushes the cursor off
const measureText=(()=>{const c=document.createElement('canvas').getContext('2d');return t=>{c.font='400 170px Geist, system-ui';return c.measureText(t).width/10}})();
// Typing uncovers the app's own typed message, letter by letter.
function typedScreen(g){
 const t=JOBS[job].job,k='typed-'+job;if(typed<=0)return full(g,'empty');full(g,k);if(typed>=1)return;
 const i=shot(k),f=rect(k,'field');if(!i?.ok||!f)return;const n=Math.round(typed*t.length),x=f[0]+1+measureText(t.slice(0,n))*(rect(k,'text')?.[2]||0)/measureText(t),s=i.naturalWidth/PW;
 g.drawImage(i,(f[0]+f[2]-6)*s,(f[1]-4)*s,2*s,(f[3]+8)*s,x,f[1]-4,f[0]+f[2]-x,f[3]+8);if(Math.floor(heroT*1.8)%2===0||typed%1){g.fillStyle=theme()==='dark'?'#fff':'#111';g.fillRect(x+1,f[1],1.5,f[3])}}
let macT=.95;
const MW=760,MH=490,SW=700,SH=438;
function mac(g){
 const d=theme()==='dark',x=(MW-SW)/2,y=12;round(g,x-10,2,SW+20,SH+22,18);g.fillStyle='#6f6d68';g.fill();round(g,x-8.5,3.5,SW+17,SH+20,17);g.fillStyle='#050505';g.fill();
 g.save();round(g,x,y,SW,SH,9);g.clip();const s=g.createLinearGradient(0,y,0,y+SH);s.addColorStop(0,d?'#26272b':'#c9c7c2');s.addColorStop(1,d?'#0f0f11':'#eceae5');g.fillStyle=s;g.fillRect(x,y,SW,SH);
 for(const[h,a,c]of[[150,0,d?'#1b1b1e':'#dad7d1'],[90,2,d?'#151517':'#e6e3dd']]){g.beginPath();g.moveTo(x,y+SH);for(let q=0;q<=SW;q+=10)g.lineTo(x+q,y+SH-h-34*Math.sin(q/170+a)-12*Math.sin(q/73+a*2));g.lineTo(x+SW,y+SH);g.fillStyle=c;g.fill()}
 g.fillStyle=d?'rgb(0 0 0/.34)':'rgb(255 255 255/.5)';g.fillRect(x,y,SW,25);
 const ink=d?'#f2f0ec':'#171716';g.fillStyle=ink;g.font='500 13px Geist, system-ui';g.textAlign='right';g.fillText('Fri 20:10',x+SW-14,y+17);g.strokeStyle=ink;g.lineWidth=1.3;const ix=x+SW-98,iy=y+12.5;g.beginPath();g.arc(ix,iy,6.3,0,7);g.stroke();g.beginPath();g.moveTo(ix-2.8,iy+.2);g.lineTo(ix-.8,iy+2.3);g.lineTo(ix+3,iy-2.3);g.stroke();
 const T=calm.matches?9:macT,on=smooth(1.25,1.42,T),px=x+SW-316-10,py=y+30,hov=T>2.3?[[1,2.3],[3,4.6],[1,6.6]].filter(q=>T>=q[1]).pop()[0]:0;if(on>0){g.save();g.globalAlpha=on;g.translate(0,(1-on)*-5);g.save();g.shadowColor='rgb(0 0 0/.45)';g.shadowBlur=30*(g.getTransform().a||1);g.shadowOffsetY=10;round(g,px,py,316,396,12);g.fillStyle=d?'#2b2b2e':'#f4f3f0';g.fill();g.restore();
 const i=shot('mac');if(hov){g.fillStyle=d?'rgb(255 255 255/.09)':'rgb(0 0 0/.08)';round(g,px+6,py+1+[0,70,108,172][hov],304,38,7);g.fill()}if(i?.ok)g.drawImage(i,px,py+1,316,394);g.restore()}
 if(!calm.matches){const P=[[0,x+SW*.42,y+SH*.66],[.35,x+SW*.42,y+SH*.66],[1.05,ix,iy+3],[1.7,ix,iy+3],[2.35,px+150,py+92],[4.2,px+150,py+92],[4.7,px+190,py+194],[6.2,px+190,py+194],[6.7,px+150,py+92]];let k=P.length-1;while(k>0&&P[k][0]>T)k--;const a=P[k],b=P[k+1]||a,e=b===a?1:smooth(a[0],b[0],T),mx=a[1]+(b[1]-a[1])*e,my=a[2]+(b[2]-a[2])*e,z=T>1.15&&T<1.3?.88:1;g.save();g.translate(mx,my);g.scale(1.25*z,1.25*z);g.beginPath();for(const q of[[0,0],[0,15],[3.6,11.7],[6,17.2],[8.5,16.1],[6.1,10.8],[11,10.8]])g.lineTo(...q);g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=1.3;g.lineJoin='round';g.fill();g.stroke();g.restore()}
 g.restore();
 const b=g.createLinearGradient(0,SH+24,0,MH);for(const[t,c]of[[0,'#a5a29b'],[.3,'#8a8781'],[1,'#3d3c39']])b.addColorStop(t,c);round(g,0,SH+24,MW,20,[2,2,14,14]);g.fillStyle=b;g.fill();round(g,MW/2-52,SH+24,104,7,[0,0,7,7]);g.fillStyle='#5c5a55';g.fill()}
const screenOf=i=>sheet&&i===3&&answer===null?'sheet-'+job:clipOf(i)+'-'+job+(still(i)?'-z':'-a');
// What a phone shows: the running clip once it has a frame, otherwise its first picture (or its last, with motion off).
function screen(g,v){const c=v.on;if(!sheet||v.i!==3||answer!==null)if(c&&c.seen&&v.held===c){g.drawImage(v.buf,0,0,PW,PH);return}full(g,screenOf(v.i))}
const label=i=>{const j=JOBS[job],chat=`Lieu on an iPhone. You asked: ${j.job}. `,ask=`${j.found} It asks to run ${j.cmd}, marked ${j.risk} risk. `;
 return i===0?(typed>0?`Lieu on an iPhone, with “${j.job}” typed in the message box.`:'Lieu on an iPhone: an empty chat with the keyboard open.'):i===1?'A Mac with Lieu’s menu open. The Mac is online, an iPhone is paired and Claude Code is selected.':i===2?chat+j.steps+' Running tests.':
 chat+ask+(answer===true?'You approved it. '+(i===4?j.yes:'It is running.'):answer===false?'You denied it. '+j.no:sheet?'The full request is open. It runs on your Mac in the shop folder, and no rule allows it yet.':'Waiting for your OK.')};
function paint(v){
 const w=v.box.clientWidth,h=v.box.clientHeight;if(!w)return;const k=Math.min(devicePixelRatio||1,3),cw=Math.round(w*k),ch=Math.round(h*k);if(v.cv.width!==cw||v.cv.height!==ch){v.cv.width=cw;v.cv.height=ch}
 const g=v.g,s=cw/(v.mac?MW:PW+2*B);g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,2000,2000);if(v.mac)mac(g);else phone(g,()=>v.i?screen(g,v):typedScreen(g));const say=label(v.i);if(v.say!==say)v.cv.setAttribute('aria-label',v.say=say);v.dirty=true;wake()}
const paintAll=()=>devs.forEach(paint);

// ---- the first screen: the headline and the app type the same words, one job after another ----
// Whichever job is showing when the scroll starts is the one the story follows.
let heroT=0,inked=false;Promise.race([document.fonts?.load('400 17px Geist'),new Promise(r=>setTimeout(r,2500))]).finally(()=>inked=true); // the cursor is placed by measuring Geist, so typing waits for it
function hero(){const t=JOBS[job].job,n=Math.round(typed*t.length),w=t[0].toLowerCase()+t.slice(1);$('job').replaceChildren(el('span',w.slice(0,n)+(n===t.length?'.':'')));if(!calm.matches){const c=document.createElement('i');if(Math.floor(heroT*1.8)%2&&!(typed%1))c.className='off';$('job').append(c)}}
function pick(i){job=i;typed=calm.matches?1:0;typing=0;hero();words();paint(devs[0])}
function type(dt){ // 46 ms a letter, a rest to read it, then it is cleared the way a thumb on delete would
 if(!inked)return;heroT+=dt;const n=JOBS[job].job.length,a=.5,b=a+n*.046,c=b+2.2,e=c+n*.018,was=typed;
 typed=heroT<a?0:heroT<b?(heroT-a)/(b-a):heroT<c?1:heroT<e?1-(heroT-c)/(e-c):0;
 if(heroT>=e){heroT=0;const k=(job+1)%3;need(k);if(window.CLIPS?.[theme()]?.[k]||!window.CLIPSRC)pick(k);return}
 if(Math.round(was*n)!==Math.round(typed*n)||Math.floor(heroT*1.8)!==Math.floor((heroT-dt)*1.8)){hero();paint(devs[0])}}
function goTo(id,focus,lead){const k={s1:1,s2:2,s3:3,s4:4}[id],r=devs[k].box.getBoundingClientRect();const mid=scrollY+r.top+r.height/2-innerHeight/2,top=lead&&scrollY+lead.getBoundingClientRect().top-24;scrollTo({top:lead&&top<mid?top:mid,behavior:calm.matches?'auto':'smooth'});focus?.focus({preventScroll:true})}

// ---- the question: the app's own buttons work ----
const hot=(k,label,fn,c)=>{const b=el('button','',c||'');b.setAttribute('aria-label',label);b.onclick=fn;b.k=k;return b};
function hotspots(){
 const v=devs[3],had=v.box.contains(document.activeElement);v.box.querySelectorAll('button').forEach(b=>b.remove());if(answer!==null){return}
 const id=(sheet?'sheet-':'ask-')+job,a=rect(id,'approve'),d=rect(id,'deny');if(!a)return;
 const list=sheet?[[[PW-62,[202,287,287][job],48,48],hot(0,'Close the full request',()=>open(false))]]:[[[a[0],a[1]-98,a[2],92],hot(0,'Read the whole request',()=>open(true),'card')]];
 list.push([a,hot(1,'Approve with Face ID',()=>settle(true))],[d,hot(2,'Deny',()=>settle(false))]);
 for(const[r,b]of list){const X=100/(PW+2*B),Y=100/(PH+2*B);b.style.cssText=`left:${(r[0]+B)*X}%;top:${(r[1]+B)*Y}%;width:${r[2]*X}%;height:${r[3]*Y}%`;v.box.append(b)}
 if(had)v.box.querySelector('button')?.focus({preventScroll:true})}
const open=on=>{sheet=on;paint(devs[3]);hotspots()},cue=()=>{const c=devs[3].on;if(c&&c.card&&c.e.currentTime<c.loop)c.e.currentTime=c.loop}; // reaching for an answer early brings the question straight up
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)open(false)});
function settle(yes,from){answer=yes;sheet=false;words();run(devs[3],true);run(devs[4],true);if(!from){$('note').tabIndex=-1;$('note').focus({preventScroll:true});pop($('note'))}}
function words(){
 hotspots();const yes=answer===true,no=answer===false;
 $('note').textContent=yes?'You approved it. Your Mac is running the command now.':no?'You denied it. The command won’t run.':'Try it: approve or deny on the phone. This is a demo, so nothing really runs.';
 const h=el('h2','');h.append(el('span','Your Mac '),el('span',yes?'is done.':no?'holds it.':'is still waiting.'));h.tabIndex=-1;
 const parts=[h,el('p',yes?JOBS[job].yes:no?JOBS[job].no:'You haven’t answered its question, so the command hasn’t run. The app waits a while for you too, then drops the request without running it.'),
  ...(yes?[el('p','You answered one question from the sofa. The chat keeps every step, and the next job can go straight in.')]:no?[el('p','You can ask for a change, or say yes another time.')]:[])];
 const row=el('div','','pills');if(!yes){if(!no){const g=el('button','Approve it from here','pill main');g.onclick=()=>{settle(true,1);$('end-words').querySelector('h2').focus({preventScroll:true})};row.append(g)}
  const b=el('button',no?'Change my answer':'See the question again','pill');b.onclick=()=>{if(no){answer=null;words();run(devs[3],true);run(devs[4],true)}goTo('s3',devs[3].box.querySelector('button'))};row.append(b);parts.push(row)}
 $('end-words').replaceChildren(...parts)}

devs[3].box.addEventListener('focusin',()=>{cue();if(devs[3].box.classList.contains('gone'))goTo('s3')}); // Tab brings the phone with it

// ---- where the sand runs: one join between each pair of screens, and the last one to the dune ----
let joins=[],vh=innerHeight,W=0,FW=0,FH=0,foot=0,landX=0,DW=1;
function measure(){
 const y0=scrollY,wide=innerWidth>=860,R=e=>{const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top+y0,b:r.bottom+y0,x:r.left+r.width/2,y:r.top+y0+r.height/2,w:r.width,h:r.height}};
 W=root.clientWidth;const D=devs.map(v=>v.r=R(v.box)),w=['s1','s2','s3','s4'].map(k=>R($(k).children[0])),qa=R($('ask-first'));foot=R($('foot')).t-62;landX=wide?W*.64:W*.6;
 const hold=vh*(wide?.21:.2),at=r=>r.y-vh/2,hero0=R(document.querySelector('.words')),from0=(i,a,h)=>Math.max(at(a),0)+h;
 joins=[0,1,2,3].map(i=>{const a=D[i],b=D[i+1],from=Math.max(at(a),0)+hold;return{a,b,A:devs[i],B:devs[i+1],from,to:at(b)-hold,
  c0:[a.x,from0(i,a,hold)+vh/2],c1:[b.x,at(b)-hold+vh/2],words:[w[i-1]||hero0,w[i]]}});
 joins.push({a:D[4],b:null,A:devs[4],B:null,from:at(D[4])+hold,to:foot-vh*.62,c0:[D[4].x,at(D[4])+hold+vh/2],c1:[wide?W*.21:landX,foot-vh*.24],words:[w[3],...[...document.querySelectorAll('#ask-first h2,#qa')].map(R)]})}

// ---- the grains ----
const c=$('c');let gl=c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true}),prog={},NMAX=0;
const SHARED=`#version 300 es
precision highp float;precision highp int;
uniform vec4 A,B;uniform vec2 ga,gb;uniform float p,toDune,wide;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float leave(vec2 c){return (wide>.5?.30:.46)*(1.-c.y/ga.y)+.12*h1(c.x*7.13+c.y*311.7);}   // the foot of the screen goes first
float land(vec2 c){return (wide>.5?.55:.34)+(wide>.5?.30:.36)*(1.-c.y/gb.y)+.12*h1(c.x*5.77+c.y*217.3);} // and the foot of the next one fills first
`;
const VG=SHARED+`uniform vec2 view,c0,c1,dune;uniform vec4 wb[3];uniform float off,dpr,cell,clock,count,lite,S,foot;uniform sampler2D ta,tb;out vec4 col;
float rnd(float s,float k){return fract(sin(s*12.9898+k*78.233)*43758.5453);}
vec3 gust(vec3 d,float t){return vec3(sin(d.y*13.+t*2.3)+.6*sin(d.z*19.-t*3.1+d.y*9.),.8*sin(d.x*11.-t*2.7)+.5*sin(d.z*17.+t*1.9),cos(d.y*12.-t*2.1)+.6*cos(d.x*21.+t*2.9));}
// The storm from Lieu's opening: torn streams at their own heights, widths and speeds, haze between them, all bent by the same gusts.
// It keeps turning when the scroll stops. Only the part in the air turns with the clock, so every grain still lands on its own spot.
vec3 gale(float i,float u){
 float x=i/count,s=floor(13.*fract(x*1.9+h1(i*3.1+1.)*.42)),r=h1(i*4.7+2.),haze=step(.84,h1(i*5.3+8.)),g=h1(i*6.1+4.)+h1(i*7.9+5.)-1.,q=h1(i*8.3+6.)+h1(i*9.1+7.)-1.;
 float R=.04+.17*rnd(s,1.)+.10*r*rnd(s,5.),o=6.28318*rnd(s,2.)+(1.3+2.6*rnd(s,3.))*r,y=.34*(rnd(s,4.)-.5)+(.34*rnd(s,6.)-.17)*(r-.5),k=.006+.060*r*r*r;
 R=mix(R+g*k*.8+.035,.09+.20*abs(g)+.10*h1(i*2.9)*h1(i*3.7),haze);o=mix(o,o+q*2.2,haze);y=mix(y+q*k*1.2,y*.7+.19*g,haze);
 R*=clamp(.86+y*2.3+.30*sin(y*17.+clock*1.6+s),.34,1.6);
 float t=u*u*(3.-2.*u);o+=6.28318*2.*mix(u,t,.7)+clock*(.7+.9*rnd(s,7.));
 vec3 d=vec3(cos(o)*R,y,sin(o)*R);d.y+=(d.x*(rnd(s,8.)-.5)*1.5+d.z*(rnd(s,9.)-.5)*1.7)*(1.-.4*haze);
 d+=gust(d,clock)*.034;d.x+=.05*sin(d.y*7.+clock*1.7)+d.y*.16;return d;}
void main(){
 float i=float(gl_VertexID),n=ga.x*ga.y,m=gb.x*gb.y,s=h1(i+.5),s2=h1(i*1.7+3.1),s3=h1(i*2.3+9.7);
 float ia=floor(mod(i,n)),ib=floor(mod(i,m));if(count>n)ia=floor(i*n/count);if(count>m)ib=floor(i*m/count);
 vec2 ca=vec2(mod(ia*37.,ga.x),ga.y-1.-floor(ia/ga.x)),cb=vec2(mod(ib*53.,gb.x),gb.y-1.-floor(ib/gb.x));
 vec2 a=A.xy+(ca+.5)/ga*A.zw,b=B.xy+(cb+.5)/gb*B.zw;float l=leave(ca),e=land(cb);
 if(toDune>.5){float q=(s+s2+s3-1.5)/1.5;b=vec2(dune.x+q*B.z,dune.y+abs(q)*34.+s2*14.);e=.80+.20*s3;}
 float u=(p-l)/max(.05,e-l);if(u<=0.||u>=1.){gl_Position=vec4(2.);gl_PointSize=0.;return;}
 float q=mix(p,u,.3),mid=sin(3.14159*clamp(p,0.,1.)),t=u*u*(3.-2.*u);
 vec2 C=vec2(mix(c0.x,c1.x,smoothstep(toDune>.5?.0:.1,toDune>.5?.42:.9,q)),mix(c0.y,c1.y,q));
 vec3 d=gale(i,u);d.y*=mix(1.7,1.05,mid);d.xz*=mix(.62,1.1,mid);      // gathers tall and narrow, opens as it travels, gathers again
 // the screen itself starts to turn as it comes apart, and the next one turns to face you as it fills in
 vec2 ac=A.xy+A.zw*.5,bc=toDune>.5?b:B.xy+B.zw*.5;float fa=5.*t,fb=-5.*(1.-t),wa=1.-smoothstep(.02,.36,u),wc=smoothstep(.64,.98,u),wm=1.-wa-wc;
 vec3 pa3=vec3(ac.x+(a.x-ac.x)*cos(fa),a.y,(a.x-ac.x)/S*sin(fa)),pb3=vec3(bc.x+(b.x-bc.x)*cos(fb),b.y,(b.x-bc.x)/S*sin(fb));
 float deep=clamp(.5+d.z*1.7,0.,1.),z=mix(.5,deep,wm);vec2 P=pa3.xy*wa+pb3.xy*wc+(C+d.xy*S*(.86+.3*deep))*wm;
 gl_Position=vec4(P.x/view.x*2.-1.,1.-(P.y-off)/view.y*2.,0.,1.);
 float air=smoothstep(0.,.1,u)*(1.-smoothstep(.93,1.,u)*(1.-toDune));gl_PointSize=mix(cell,(.75+1.15*z*z+s2*.6)*(s3>.975?1.5:1.)*(wide>.5?1.:.8),air)*dpr;
 float fold=.5+.5*sin(d.x*22.+d.y*31.+s*2.),tone=(.20+.26*fold*fold+.40*s*s+.06*s2)*mix(.5,1.35,z);
 vec3 sand=lite>.5?vec3(.25,.245,.235)+vec3(.45,.44,.425)*(1.-clamp(tone*1.25,0.,1.)):vec3(1.,.985,.955)*min(tone,1.);
 if(toDune>.5)sand=mix(sand,s<.24?vec3(.80,.47,.12):s<.74?vec3(.94,.61,.19):vec3(1.,.79,.46),smoothstep(foot-170.,foot-10.,P.y)); // it only turns amber as it reaches the dune
 vec4 pa=texture(ta,(ca+.5)/ga),pb=toDune>.5?vec4(.94,.61,.19,1.):texture(tb,(cb+.5)/gb);float ka=max(pa.a,.001),kb=max(pb.a,.001);
 vec3 k=mix(mix(pa.rgb/ka,sand,smoothstep(0.,.16,u)),pb.rgb/kb,smoothstep(.88,1.,u)*(1.-toDune));
 float al=mix(pa.a,1.,smoothstep(0.,.1,u))*mix(1.,pb.a,smoothstep(.92,1.,u));al*=mix(1.,lite>.5?.72:.9,air);if(pa.a<.02)al*=smoothstep(.1,.3,u);
 float over=0.;for(int w=0;w<3;w++){vec2 f=smoothstep(vec2(0.),vec2(96.),min(P-wb[w].xy,wb[w].zw-P)+80.);over=max(over,f.x*f.y);}al*=1.-over*.86; // it goes quiet behind anything you read
 col=vec4(k*al,al);}`,
FG=`#version 300 es
precision mediump float;in vec4 col;out vec4 o;void main(){o=col;}`,
VB=SHARED+`uniform vec2 view;uniform float off,which;out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);uv=q;vec4 R=which<.5?A:B;vec2 P=R.xy+q*R.zw;gl_Position=vec4(P.x/view.x*2.-1.,1.-(P.y-off)/view.y*2.,0.,1.);}`,
FB=SHARED+`uniform float which;uniform sampler2D ta,tb;in vec2 uv;out vec4 o;void main(){if(which<.5){if(p>leave(floor(uv*ga)))discard;o=texture(ta,uv);}else{if(p<land(floor(uv*gb)))discard;o=texture(tb,uv);}}`;
function make(v,f){const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const S=gl.createShader(t);gl.shaderSource(S,s);gl.compileShader(S);if(!gl.getShaderParameter(S,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(S));gl.attachShader(P,S)}gl.linkProgram(P);const u={};for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(P,i);u[a.name]=gl.getUniformLocation(P,a.name)}return{P,u}}
function setup(){prog.g=make(VG,FG);prog.b=make(VB,FB);gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);devs.forEach(v=>{v.tex=null;v.dirty=true})}
if(gl)try{setup()}catch(e){console.warn(e);gl=null}
c.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;devs.forEach(v=>v.box.classList.remove('gone'))});c.addEventListener('webglcontextrestored',()=>{gl=c.getContext('webgl2');setup()});
function load(v){if(!v.dirty&&v.tex)return;v.tex||=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,v.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v.cv);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);v.dirty=false}
const CELL=()=>innerWidth<600?3.2:3.6;
function drawJoin(j,y,clock){
 const{P:_,u:__}=prog.g,S=CELL(),a=j.a,b=j.b,ga=[Math.round(a.w/S),Math.round(a.h/S)],gb=b?[Math.round(b.w/S),Math.round(b.h/S)]:[100,160],n=Math.round(Math.max(ga[0]*ga[1],b?gb[0]*gb[1]:0)*(innerWidth<600?2.1:2.7));
 load(j.A);if(j.B)load(j.B);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,j.A.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(j.B||j.A).tex);gl.activeTexture(gl.TEXTURE0);
 const common=q=>{gl.useProgram(q.P);const u=q.u;gl.uniform4f(u.A,a.l,a.t,a.w,a.h);if(b)gl.uniform4f(u.B,b.l,b.t,b.w,b.h);else gl.uniform4f(u.B,0,0,Math.max(120,W*.15),1);gl.uniform2f(u.ga,...ga);gl.uniform2f(u.gb,...gb);gl.uniform1f(u.p,j.p);gl.uniform1f(u.wide,innerWidth>=860?1:0);gl.uniform2f(u.view,c.width/D,c.height/D);gl.uniform1f(u.off,y);gl.uniform1i(u.ta,0);gl.uniform1i(u.tb,1);return u};
 let u=common(prog.b);for(const k of b?[0,1]:[0]){gl.uniform1f(u.which,k);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 u=common(prog.g);gl.uniform1f(u.toDune,b?0:1);gl.uniform2f(u.c0,...j.c0);gl.uniform2f(u.c1,...j.c1);gl.uniform1f(u.S,Math.min(vh*.98,W*1.2));gl.uniform1f(u.foot,foot+62);gl.uniform4fv(u['wb[0]'],[0,1,2].flatMap(k=>{const w=j.words[k];return w?[w.l,w.t,w.r,w.b]:[-9e3,-9e3,-8999,-8999]}));gl.uniform2f(u.dune,landX,foot+18);gl.uniform1f(u.dpr,D);gl.uniform1f(u.cell,S);gl.uniform1f(u.clock,clock%1000);gl.uniform1f(u.count,n);gl.uniform1f(u.lite,theme()==='light'?1:0);gl.drawArrays(gl.POINTS,0,n)}

// ---- the footer is the dune the sand lands on; draw in it and it fills back in ----
const DN=$('dune'),d=DN.getContext('2d');let tile=null,cuts=[],shown=0,last=null;
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^(s+=Math.imul(s^s>>>7,61|s)),((s^s>>>14)>>>0)/4294967296))(7);
function grainTile(){const k=document.createElement('canvas'),n=k.width=k.height=256,x=k.getContext('2d'),m=x.createImageData(n,n);for(let i=0;i<n*n;i++){const r=rnd(),v=r<.07?[190,106,16,120]:r<.16?[255,202,120,120]:[0,0,0,0];m.data.set(v,i*4)}x.putImageData(m,0,0);return k}
const crest=x=>{const u=x/FW,p=(x-landX)/Math.max(120,FW*.13),h=40+70*shown;return 150-34-16*Math.sin(u*5.2+.6)-10*Math.sin(u*11)-h*Math.exp(-p*p*.5)*.72};
function dune(){
 d.setTransform(DW,0,0,DW,0,0);d.clearRect(0,0,FW,FH);d.beginPath();d.moveTo(0,FH);for(let x=0;x<=FW+6;x+=6)d.lineTo(x,crest(x));d.lineTo(FW,FH);d.closePath();d.fillStyle='#f09c30';d.fill();
 d.save();d.clip();const s=d.createLinearGradient(0,20,0,230);s.addColorStop(0,'rgb(255 205 125/.75)');s.addColorStop(1,'rgb(255 205 125/0)');d.fillStyle=s;d.fillRect(0,0,FW,230);
 d.lineCap=d.lineJoin='round';const now=performance.now();cuts=cuts.filter(q=>now-q.t<5200);
 for(const[dx,w,col]of[[1.5,15,'255 222 160'],[-1,13,'150 78 8']])for(const q of cuts){const k=Math.max(0,1-(now-q.t)/5200);d.strokeStyle=`rgb(${col}/${.62*k})`;d.lineWidth=w*(.5+.5*k);d.beginPath();d.moveTo(q.a+dx,q.b+dx);d.lineTo(q.x+dx,q.y+dx);d.stroke()}
 tile||=grainTile();d.fillStyle=d.createPattern(tile,'repeat');d.setTransform(1,0,0,1,0,0);d.fillRect(0,0,DN.width,DN.height);d.restore()}
DN.addEventListener('pointermove',e=>{const r=DN.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(last&&!calm.matches&&performance.now()-last.t<120){cuts.push({a:last.x,b:last.y,x,y,t:performance.now()});if(cuts.length>260)cuts.shift();wake()}last={x,y,t:performance.now()}});

// ---- the screens move while you look at them, and stop the moment they turn to sand ----
function run(v,fresh){if(v.on){v.on.e.pause();if(fresh){v.on.seen=false;if(v.on.e.currentTime>0)v.on.e.currentTime=0}}v.on=null;v.ran=false;if(v.mac)macT=.95;paint(v)}
function play(v,go,dt){
 v.rolling=false;if(calm.matches||!v.i)return;
 if(v.mac){if(go){v.ran=true;v.rolling=true;macT+=dt;if(macT>8.6)macT-=4;paint(v)}return}
 if(muted)return;const n=clipOf(v.i),c=clip(n);if(!c)return;
 if(!go){if(v.on&&!v.on.e.paused)v.on.e.pause();return}
 if(v.on!==c){if(v.on)v.on.e.pause();v.on=c;c.seen=false;c.by=v.i;c.e.currentTime=v.i===4&&answer===null?c.loop:0}
 if(c.by!==v.i){c.by=v.i;c.seen=false;if(v.i===4&&answer===null)c.e.currentTime=c.loop}
 v.ran=true;const e=c.e;if(e.ended||e.currentTime>=e.duration-.06)e.currentTime=c.loop;
 if(e.paused&&!c.ask){c.ask=true;e.play().then(()=>c.ask=false,err=>{c.ask=false;if(err.name==='NotAllowedError'){muted=true;paintAll()}})}
 v.rolling=true;if(!sheet&&c.got&&e.readyState>=2&&!e.seeking){c.got=false;const b=v.buf??=document.createElement('canvas');if(b.width!==e.videoWidth){b.width=e.videoWidth;b.height=e.videoHeight}b.getContext('2d').drawImage(e,0,0);v.held=c;c.seen=true;paint(v)}}
addEventListener('pointerdown',()=>{if(muted){muted=false}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k in clips)clips[k].e.pause()});

// ---- one clock ----
let D=1,CH=0,clock=0,prev=0,drew=false,began=false,tick=0,warm=false;
function fit(){vh=innerHeight;DW=Math.min(devicePixelRatio||1,2);D=Math.min(devicePixelRatio||1,2.5);const r=c.getBoundingClientRect();CH=r.height;c.width=Math.round(r.width*D);c.height=Math.round(CH*D);FW=DN.clientWidth;FH=DN.clientHeight;DN.width=FW*DW;DN.height=FH*DW;paintAll();measure();dune();wake()}
function frame(t){
 requestAnimationFrame(frame);const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;clock+=dt;
 const s=scrollY,live=[];
 for(const j of joins){const want=calm.matches||!gl?(0):clamp((s-j.from)/Math.max(1,j.to-j.from)),far=want-(j.p??want);j.p=Math.abs(far)<.0008||Math.abs(far)>.9?want:(j.p??want)+far*(1-Math.exp(-dt*13))+Math.sign(far)*Math.min(Math.abs(far)*.5,dt*.35);if(j.p>0&&j.p<1)live.push(j)}
 const going=joins[0].p>0||s>vh*.5;if(!calm.matches){if(!going)type(dt);else if(typed<1){typed=1;heroT=.5+JOBS[job].job.length*.046;hero();paint(devs[0])}}
 const landed=innerWidth>=860?.975:.825; // by here every cell of the arriving screen is down
 devs.forEach((v,i)=>{const inn=i?joins[i-1]:null,out=joins[i],away=!!gl&&!calm.matches&&((inn&&inn.p<landed)||(out&&out.p>0));v.box.classList.toggle('gone',away);
  if(inn&&inn.p<.3&&v.ran&&!calm.matches)run(v,true); // far enough back up: the screen starts over the next time it lands
  const see=v.r.t<s+vh*.9&&v.r.b>s+vh*.1;play(v,!away&&see,dt)});
 const near=live.filter(j=>j.a.t-60<s+vh*1.1&&(j.b?j.b.b:foot+80)+60>s-vh*.1);
 if(gl&&(near.length||drew)){const y=clamp(s-vh*.1,0,Math.max(0,root.scrollHeight-CH));c.style.transform=`translateY(${y}px)`;gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const j of near)drawJoin(j,y,clock);drew=near.length>0}
 if(gl&&!typing&&++tick%4===0){const v=devs.find(v=>v.dirty&&!v.rolling&&v.cv.width>10&&!near.some(j=>j.A===v||j.B===v));if(v)load(v); // one screen at a time, before it's needed
  else if(!warm&&!near.length&&devs.every(v=>v.tex)){warm=true;const p=joins[0].p;joins[0].p=.5;gl.viewport(0,0,1,1);drawJoin(joins[0],0,0);joins[0].p=p;drew=true}}
 const fall=calm.matches?1:smooth(.8,1,joins[4]?.p??0);if(Math.abs(fall-shown)>.01||cuts.length){shown=fall;dune()}
}
pick(0);words();fit();requestAnimationFrame(frame);setTimeout(()=>swap());
addEventListener('resize',fit);addEventListener('load',fit);document.fonts?.ready.then(fit);new ResizeObserver(()=>{measure()}).observe(document.querySelector('main'));
// The pictures for a theme come first; each job's film follows once it is the one showing.
window.CLIPSRC=true;const asked={};
const js=(f,then)=>{if(asked[f])return;asked[f]=1;const s=document.createElement('script');s.src=f;s.onload=then;document.head.append(s)};
const need=k=>{if(!calm.matches)js(`film-${theme()}-${k}.js`,()=>{let i=0;const next=()=>{const n=['work','ask','yes','no','done'][i++];if(!n||job!==k&&!window.CLIPS[theme()]?.[k])return;const was=job;job=k;clip(n);job=was;setTimeout(next,60)};setTimeout(next,60)})}; // one clip at a time, long before the scroll needs it
const swap=()=>{devs.forEach(v=>run(v,true));need(job);const k=theme();if(window.SHOTS?.[k])return paintAll();js(`screens-${k}.js`,()=>{words();paintAll()})};
darkQ.addEventListener('change',swap);calm.addEventListener('change',()=>{pick(job);swap()});new MutationObserver(swap).observe(root,{attributes:true,attributeFilter:['data-theme']});
for(const a of document.querySelectorAll('a[href^="#"]'))a.onclick=e=>{const id=a.getAttribute('href').slice(1),t=$(id);e.preventDefault();if(/^s\d$/.test(id))return goTo(id,t.querySelector('h2'),t.querySelector('h2'));t.scrollIntoView({behavior:calm.matches?'auto':'smooth'});if(t.hasAttribute('tabindex'))t.focus({preventScroll:true})};
window.story={pick,clips,get muted(){return muted},get state(){return{job,answer,typed,sheet,p:joins.map(j=>+(j.p||0).toFixed(3)),gl:!!gl}},joins:()=>joins,devs};
}
