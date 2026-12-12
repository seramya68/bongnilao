
(()=>{
const R=document.documentElement,$=s=>document.querySelector(s),motion=matchMedia('(prefers-reduced-motion:reduce)'),touch=matchMedia('(pointer:coarse)'),compact=()=>innerWidth<=760||touch.matches;
let calm=motion.matches;
const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const svg=(vb,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${b}</svg>`;
let seed=7;const rnd=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647);
const f=n=>n.toFixed(1);
const PAL={sugar:{v:['#e7a0b0','#b14b69','#6e1a37'],n:['#86a694','#5f8270','#476655'],b:[['#f7c5cf','#c25f7a'],['#fbefd4','#c8a262'],['#b23b59','#5d0f28']],sky:['#fbdde4','#c9dbd5'],snow:'#fffaf6'},
 mid:{v:['#c43b56','#7c1129','#3b0512'],n:['#3f7257','#24503c','#143427'],b:[['#d9405a','#510716'],['#ffe3a3','#8f6526'],['#8a5a44','#2e150e']],sky:['#0e2036','#4a1a30'],snow:'#fff6e6'}};
/* nơ nhung */
function bow(p){const[h,m,d]=p.v;
const L=`<path d="M92 62C70 22 24 6 12 30C0 56 10 92 34 94C58 96 80 80 92 70Z" fill="url(#v)"/><path d="M90 63C68 46 42 36 28 46C20 58 40 76 90 70Z" fill="${d}" opacity=".85"/><path d="M84 52C64 24 32 14 18 32" stroke="#fff" stroke-opacity=".38" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#b)"/><path d="M88 62C68 28 30 13 18 33C8 54 17 85 36 88C56 90 76 77 89 68" stroke="#fff" stroke-opacity=".34" stroke-width=".9" stroke-dasharray="2.5 2.5" fill="none"/>`;
const T=`<path d="M90 70C78 100 62 122 40 142L60 140L66 158C86 134 98 104 104 76Z" fill="url(#t)"/><path d="M92 76C84 104 72 126 62 140" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" filter="url(#b)"/>`;
return svg('0 0 200 164',`<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${h}"/><stop offset=".45" stop-color="${m}"/><stop offset=".8" stop-color="${d}"/><stop offset="1" stop-color="${m}"/></linearGradient><linearGradient id="t" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="${m}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${d}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="2.5"/></filter><radialGradient id="p" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f3e3d3"/><stop offset="1" stop-color="#a98a7c"/></radialGradient></defs>${T}<g transform="matrix(-1 0 0 1 200 0)">${T}</g>${L}<g transform="matrix(-1 0 0 1 200 0)">${L}</g><path d="M84 50Q100 44 116 50Q122 66 116 82Q100 88 84 82Q78 66 84 50Z" fill="url(#v)"/><path d="M90 52Q86 66 91 80M110 52Q114 66 109 80" stroke="${d}" stroke-width="3" fill="none"/><circle cx="100" cy="66" r="8.5" fill="url(#p)"/>`)}
/* cành thông: kim lá theo đường cong */
function needles(p,x0,y0,x1,y1,sag,step=4.2,len=17){const o=['','',''],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/step);
for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+4*sag*t*(1-t),a=Math.atan2(y1-y0+4*sag*(1-2*t),x1-x0);
for(const s of[1,-1]){const g=a+s*rnd(.45,1.15),l=len*rnd(.6,1.15);o[rnd(0,3)|0]+=`M${f(x)} ${f(y)}l${f(Math.cos(g)*l)} ${f(Math.sin(g)*l)}`}}
return o.map((d,i)=>`<path d="${d}" stroke="${p.n[i]}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('')}
let uid=0;
function bauble(p,x,y,r,k){const id='bb'+(uid++),[a,b]=p.b[k%3];return`<defs><radialGradient id="${id}" cx=".34" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".18" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect x="${x-r*.28}" y="${y-r-4}" width="${r*.56}" height="6" rx="1.5" fill="#c9a262"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/><path d="M${x-r*.9} ${y+r*.1}q${r*.9} ${r*.45} ${r*1.8} 0" stroke="#f6dfa8" stroke-opacity=".75" fill="none"/>`}
const bulb=(x,y,i)=>`<g class="tw" style="animation-delay:${f((i*.37)%2.4)}s"><circle cx="${f(x)}" cy="${f(y)}" r="9" fill="#ffc667" opacity=".25"/><circle cx="${f(x)}" cy="${f(y)}" r="4.5" fill="#ffd68a" opacity=".45"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="2.2" ry="3" fill="#fff4cf" stroke="#e0a548" stroke-width=".6"/></g>`;
const pearls=(x0,y0,x1,y1,sag)=>{let s='';const n=Math.ceil((x1-x0)/8);for(let i=0;i<=n;i++){const t=i/n;s+=`<circle cx="${f(x0+(x1-x0)*t)}" cy="${f(y0+(y1-y0)*t+4*sag*t*(1-t))}" r="2.7" fill="#fbf1e6" stroke="#b99b84" stroke-width=".6"/>`}return s};
function garland(p,W,H,foot){seed=11;uid=foot?2000:1000;const n=Math.max(2,Math.round(W/260)),w=W/n,y=foot?24:6,sag=H<90?15:24;let a='',b='',c='',k=0;
for(let i=0;i<n;i++){const x=i*w;a+=needles(p,x,y,x+w,y,sag,4,H<90?13:18);c+=pearls(x,y+6,x+w,y+6,sag+7);
for(let j=1;j<6;j++){const t=j/6;b+=bulb(x+w*t,y+4*sag*t*(1-t)+rnd(-6,8),k++)}
b+=bauble(p,x+w*.5,y+sag+(H<90?19:28),H<90?8:11,i)+bauble(p,x+w*.73,y+sag*.8+15,6,i+1)}
let bows='';for(let i=0;i<=n;i++)bows+=`<image href="data:image/svg+xml,${encodeURIComponent(bow(p))}" x="${i*w-(H<90?24:32)}" y="${y-18}" width="${H<90?48:64}" height="${H<90?40:54}"/>`;
return`<svg viewBox="0 0 ${W} ${H}">${a}${c}${b}${bows}</svg>`}
/* vòng nguyệt quế */
function wreath(p){seed=23;uid=300;let s='';const P=a=>[80+52*Math.cos(a),80+52*Math.sin(a)];
for(let i=0;i<14;i++){const a=i/14*6.283,[x,y]=P(a),[u,v]=P(a+.56);s+=needles(p,x,y,u,v,0,4,15)}
for(let i=0;i<9;i++){const[x,y]=P(i/9*6.283+.3);s+=i%3?bulb(x,y,i):bauble(p,x,y,7,i/3)}
return svg('0 0 160 160',s+`<image href="data:image/svg+xml,${encodeURIComponent(bow(p))}" x="48" y="112" width="64" height="52"/>`)}
/* quả cầu tuyết: Nhà của Bông */
function globe(p){seed=41;uid=400;const[s0,s1]=p.sky;
const tree=(x,y,h)=>{let s='';for(let i=0;i<3;i++){const t=y-h+i*h*.26,w=h*(.2+i*.09);s+=`<path d="M${x} ${t}L${x+w} ${t+h*.4}Q${x} ${t+h*.33} ${x-w} ${t+h*.4}Z" fill="${p.n[i]}"/>`}return s+bulb(x,y-h+4,x)+bulb(x-5,y-h*.45,x+3)+bulb(x+7,y-h*.25,x+7)};
let fl='';for(let i=0;i<18;i++)fl+=`<circle class="g-flake" style="animation-delay:-${f(rnd(0,6))}s" cx="${f(rnd(30,210))}" cy="${f(rnd(20,60))}" r="${f(rnd(.8,2.4))}" fill="${p.snow}"/>`;
return`<svg viewBox="0 0 240 284" aria-hidden="true"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient><radialGradient id="gl"><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></radialGradient><radialGradient id="gw"><stop stop-color="#ffc56b" stop-opacity=".8"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient><linearGradient id="gb"><stop stop-color="#3a1a14"/><stop offset=".3" stop-color="#8a4a38"/><stop offset="1" stop-color="#2b100d"/></linearGradient><clipPath id="gc"><circle cx="120" cy="112" r="104"/></clipPath></defs>
<g clip-path="url(#gc)"><rect width="240" height="230" fill="url(#gs)"/><circle cx="68" cy="52" r="15" fill="#fff0c9"/><circle cx="74" cy="47" r="13" fill="${s0}"/>
<path d="M0 172Q60 138 122 166T240 158V240H0Z" fill="#f2e6e6"/><ellipse cx="124" cy="156" rx="78" ry="52" fill="url(#gw)"/>
${tree(46,184,86)}${tree(198,182,74)}${tree(174,174,48)}
<rect x="145" y="94" width="12" height="28" fill="#6d2a2c"/><rect x="87" y="125" width="76" height="55" fill="#a5415a"/><path d="M76 130L125 86L174 130Z" fill="#661a2f"/><path d="M76 130L125 86L174 130L168 135L125 97L82 135Z" fill="#fffaf5"/><rect x="143" y="91" width="16" height="6" rx="3" fill="#fff"/>
<g fill="#ffd783" stroke="#fff3da" stroke-width="2"><rect x="94" y="140" width="17" height="19" rx="8"/><rect x="141" y="140" width="17" height="19" rx="8"/><circle cx="125" cy="116" r="8"/></g><path d="M102.5 140v19M149.5 140v19M94 150h17M141 150h17" stroke="#8a4a38"/>
<path d="M115 180v-22q11-14 22 0v22Z" fill="#3f1420"/><circle cx="126" cy="161" r="6" fill="none" stroke="#5f8270" stroke-width="3.5"/><circle cx="126" cy="167" r="2.4" fill="#e0566f"/>
<path d="M0 190Q70 170 130 184T240 180V240H0Z" fill="#fffaf7"/>${fl}</g>
<circle cx="120" cy="112" r="104" fill="url(#gl)" stroke="#fff" stroke-opacity=".8" stroke-width="1.5"/><path d="M36 96Q44 44 94 24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="37" cy="116" r="4" fill="#fff" opacity=".7"/>
<path d="M48 202Q120 228 192 202L206 262Q120 290 34 262Z" fill="url(#gb)"/><path d="M48 202Q120 228 192 202" stroke="#e6c583" stroke-width="7" fill="none"/><path d="M35 260Q120 288 205 260" stroke="#e6c583" stroke-width="5" fill="none"/>
<rect x="72" y="232" width="96" height="27" rx="13" fill="#f7e6c4" stroke="#b08a48"/><text x="120" y="251" text-anchor="middle" font-family="'Dancing Script',cursive" font-weight="700" font-size="14.5" fill="#6c1731">Nhà của Bông</text>
<image href="data:image/svg+xml,${encodeURIComponent(bow(p))}" x="91" y="197" width="58" height="47"/></svg>`}
/* DOM */
const add=(parent,tag,cls,where='append')=>{const e=document.createElement(tag);e.className=cls;parent[where](e);return e};
const cv=add(document.body,'canvas','noel-only','prepend');cv.id='noelSnow';cv.setAttribute('aria-hidden','true');
const sw=document.createElement('div');sw.className='noel-switch';sw.setAttribute('role','group');sw.setAttribute('aria-label','Chọn giao diện');
sw.innerHTML='<button data-m="bow">🎀 Nơ Lụa</button><button data-m="sugar">❄ Sugarplum</button><button data-m="mid">☾ Midnight</button>';
$('.top-actions-v5').before(sw);
const hero=$('.hero'),gar=add(hero,'div','noel-only noel-garland'),gl=add(hero,'button','noel-only noel-globe');gl.type='button';gl.setAttribute('aria-label','Lắc quả cầu tuyết');
gl.onclick=e=>{gl.classList.remove('shake');void gl.offsetWidth;gl.classList.add('shake');burst(e.clientX,e.clientY,14);setTimeout(()=>gl.classList.remove('shake'),1400)};
const side=add($('.sidebar'),'div','noel-only noel-side'),foot=add($('.main'),'div','noel-only noel-foot');
const rb=document.createElement('button');rb.className='noel-only noel-read';rb.type='button';$('.reader-right-tools').prepend(rb);
let mode='bow';
let lastGarland='';
function hang(){if(mode==='bow')return;const p=PAL[mode],w=hero.clientWidth,h=gar.clientHeight||100,fw=foot.clientWidth,key=[mode,w,h,fw].join(':');if(key===lastGarland)return;lastGarland=key;gar.innerHTML=garland(p,w,h);if(fw)foot.innerHTML=garland(p,fw,80,1)}
function set(m,save){mode=m;if(m==='bow')delete R.dataset.noel;else R.dataset.noel=m;
sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
if(save)try{localStorage.setItem('bongNoelThemeV51',m)}catch(e){}
if(m==='bow'){stopSnow();lastGarland='';return}
const p=PAL[m],v=(k,x)=>R.style.setProperty(k,x);
v('--bow',uri(bow(p)));v('--wreath',uri(wreath(p)));
seed=5;uid=0;const holly=`<path d="M30 32C14 34 4 22 4 10C14 14 18 8 26 10C24 18 34 22 30 32ZM30 32C46 34 56 22 56 10C46 14 42 8 34 10C36 18 26 22 30 32Z" fill="${p.n[1]}"/>`+[[25,34],[35,34],[30,43]].map(([x,y],i)=>bauble(p,x,y,6.5,i?2:0)).join('');
v('--holly',uri(svg('0 0 60 54',holly)));
seed=9;v('--sprig',uri(svg('0 0 150 40',needles(p,6,24,140,18,-5,3.6,14)+[[66,22],[75,18],[76,27]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#b02d48"/>`).join(''))));
seed=13;v('--divider2',uri(svg('0 0 300 52',needles(p,150,28,36,26,6,3.6,13)+needles(p,150,28,264,26,6,3.6,13)+`<image href="data:image/svg+xml,${encodeURIComponent(bow(p))}" x="120" y="2" width="60" height="49"/>`)));
const lace=m==='mid'?'#e9cf9f':'#fff';
v('--lace',uri(svg('0 0 24 20',`<path d="M0 0H24V6Q24 18 12 18T0 6Z" fill="${lace}" fill-opacity="${m==='mid'?.2:1}" stroke="${m==='mid'?'#e9cf9f':'#d9a9a6'}" stroke-width=".9"/><circle cx="12" cy="11" r="3" fill="none" stroke="#bd8c86" stroke-width=".8"/><g fill="#c99a94"><circle cx="6" cy="6" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="12" cy="4" r="1.2"/></g>`)));
v('--grain','repeating-linear-gradient(115deg,#ffffff04 0 1px,transparent 1px 4px)');
side.innerHTML=wreath(p);gl.innerHTML=globe(p);rb.textContent=m==='mid'?'❄ Sáng':'☾ Tối';rb.setAttribute('aria-label','Đổi sáng hoặc tối');hang();size();syncSnow()}
sw.onclick=e=>{const b=e.target.closest('button');if(b){set(b.dataset.m,1);if(e.clientX)burst(e.clientX,e.clientY,8)}};
rb.onclick=()=>set(mode==='mid'?'sugar':'mid',1);
/* tuyết: nằm sau nội dung */
let raf=0,flakes=[],W=0,H=0,last=0;const cx=cv.getContext('2d');
function size(){const w=innerWidth,h=innerHeight;if(w===W&&h===H)return;W=w;H=h;const scale=compact()?.65:1;cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);cx.setTransform(scale,0,0,scale,0,0);flakes=Array.from({length:compact()?24:Math.min(64,Math.round(W/20))},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.6,s:Math.random()*35+12,a:Math.random()*6}));}
function stopSnow(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
function overlayOpen(){return !!document.querySelector('.overlay.show,.welcome-overlay:not(.hidden)');}
function syncSnow(){const paused=mode==='bow'||calm||document.hidden||overlayOpen();R.classList.toggle('noel-paused',paused);if(paused){stopSnow();return;}if(!raf){last=0;raf=requestAnimationFrame(tick);}}
function tick(now){if(mode==='bow'||calm||document.hidden){stopSnow();return;}const interval=compact()?1000/24:1000/30;if(!last||now-last>=interval){const dt=last?Math.min(.08,(now-last)/1000):1/30;last=now;cx.clearRect(0,0,W,H);cx.fillStyle=mode==='mid'?'#fff1d8':'#fff';cx.shadowBlur=0;for(const p of flakes){p.y+=p.s*dt;p.a+=dt*.35;p.x+=Math.sin(p.a)*dt*8;if(p.y>H+5){p.y=-5;p.x=Math.random()*W}cx.globalAlpha=.4+p.r/7;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fill()}}raf=requestAnimationFrame(tick);}
document.addEventListener('visibilitychange',syncSnow);
motion.addEventListener?.('change',()=>{calm=motion.matches;syncSnow()});
const obs=new MutationObserver(syncSnow);document.querySelectorAll('.overlay,.welcome-overlay').forEach(el=>obs.observe(el,{attributes:true,attributeFilter:['class']}));
function burst(x,y,n=10){if(calm||mode==='bow')return;n=Math.min(n,compact()?5:9);for(let i=0;i<n;i++){const s=add(document.body,'span','noel-spark');s.textContent=['✦','❄','♡'][i%3];const a=i/n*6.28,d=28+Math.random()*34;s.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;setTimeout(()=>s.remove(),850)}}
document.addEventListener('click',e=>{if(e.target.closest('.fav-btn,.profile-heart-v12,.hero-random-button'))burst(e.clientX,e.clientY)},true);

let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(mode!=='bow'){size();hang();syncSnow()}},150)});
// Keep the existing preference key; only follow the OS when no manual choice exists.
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
const validTheme=m=>['bow','sugar','mid'].includes(m);
let manualTheme=null;
try{const saved=localStorage.getItem('bongNoelThemeV51');if(validTheme(saved))manualTheme=saved}catch(e){}
set(manualTheme || (systemTheme.matches?'mid':'sugar'));
// Explicit selections win even if localStorage is unavailable for this session.
sw.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b&&validTheme(b.dataset.m))manualTheme=b.dataset.m},true);
rb.addEventListener('click',()=>{manualTheme=mode==='mid'?'sugar':'mid'},true);
const followSystem=()=>{if(!manualTheme)set(systemTheme.matches?'mid':'sugar')};
if(systemTheme.addEventListener)systemTheme.addEventListener('change',followSystem);
else if(systemTheme.addListener)systemTheme.addListener(followSystem);

if(typeof readerSize==='number') readerSize=matchMedia('(max-width:600px)').matches?15:matchMedia('(max-width:1024px)').matches?16:17;
})();
