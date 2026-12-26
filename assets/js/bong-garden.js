
(()=>{
const R=document.documentElement,$=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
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
function garland(p,W,H,foot){seed=11;uid=foot?200:100;const n=Math.max(2,Math.round(W/260)),w=W/n,y=foot?24:6,sag=H<90?15:24;let a='',b='',c='',k=0;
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
let fl='';for(let i=0;i<34;i++)fl+=`<circle class="g-flake" style="animation-delay:-${f(rnd(0,6))}s" cx="${f(rnd(30,210))}" cy="${f(rnd(20,60))}" r="${f(rnd(.8,2.4))}" fill="${p.snow}"/>`;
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
/* ═══ THE SECRET GARDEN — hoa, lá, vịt, cổng trăng ═══ */
const FAM={sugar:'noel',mid:'noel',bloom:'garden',moon:'garden'},DK={mid:1,moon:1};
PAL.bloom={dark:0,pet:['#fde6ea','#f0aebf','#cc6f8b'],leaf:['#c9dcb8','#9dbf95','#6c9274'],duck:['#fff3b4','#f7d476','#dca83f'],sky:['#fff1e6','#fbd6dd'],water:['#dcefe9','#b4d9d3'],hill:['#fbdfe3','#f6c7d1'],glow:'#ffe08a',pt:'#fff3f6'};
PAL.moon={dark:1,pet:['#f2b8c6','#bf6a85','#6f2441'],leaf:['#65906a','#406449','#243f30'],duck:['#f7e19b','#dcb75d','#a98431'],sky:['#0c1a26','#2a1d33'],water:['#1f4048','#10262d'],hill:['#1f3d2d','#12281d'],glow:'#ffd27a',pt:'#ffe9a6'};
function GK(p,k){
const dk=p.dark;
const defs=`<defs><radialGradient id="${k}a" cx=".5" cy="1" r="1"><stop offset="0" stop-color="${p.pet[2]}"/><stop offset=".5" stop-color="${p.pet[1]}"/><stop offset="1" stop-color="${p.pet[0]}"/></radialGradient><radialGradient id="${k}b" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#f1cf72"/><stop offset=".35" stop-color="${dk?'#efe3cf':'#fff'}"/><stop offset="1" stop-color="${dk?'#efe3cf':'#fffaf0'}"/></radialGradient><linearGradient id="${k}l" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.leaf[0]}"/><stop offset=".55" stop-color="${p.leaf[1]}"/><stop offset="1" stop-color="${p.leaf[2]}"/></linearGradient><radialGradient id="${k}d" cx=".35" cy=".25" r=".95"><stop stop-color="${p.duck[0]}"/><stop offset=".6" stop-color="${p.duck[1]}"/><stop offset="1" stop-color="${p.duck[2]}"/></radialGradient><radialGradient id="${k}w" cx=".35" cy=".3" r=".8"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="${dk?'#bfe3da':'#d6efe9'}" stop-opacity=".6"/><stop offset="1" stop-color="${dk?'#7fb7ad':'#9fd0c8'}" stop-opacity=".9"/></radialGradient><radialGradient id="${k}g"><stop stop-color="${p.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient></defs>`;
const PET='M0 0C-15 -4 -19 -26 0 -35C19 -26 15 -4 0 0Z',THIN='M0 0C-5 -8 -6 -26 0 -33C6 -26 5 -8 0 0Z',RND='M0 0C-16 -6 -17 -30 0 -30C17 -30 16 -6 0 0Z';
const ring=(d,n,sc,off,fill,st)=>{let s='';for(let i=0;i<n;i++)s+=`<path d="${d}" transform="rotate(${f(off+i*360/n)}) scale(${sc})" fill="${fill}" stroke="${st}" stroke-opacity=".3" stroke-width=".9"/>`;return s};
/* v0 mẫu đơn · v1 cúc trắng · v2 hoa nhỏ */
const flower=(x,y,r,v=0,rot=0)=>{let b;
if(v===0)b=ring(PET,9,1,0,`url(#${k}a)`,p.pet[2])+ring(PET,8,.76,20,`url(#${k}a)`,p.pet[2])+ring(PET,6,.5,10,`url(#${k}a)`,p.pet[2])+`<circle r="5" fill="#f3cd6c"/><circle r="2.2" cx="-1" cy="-1" fill="#fff6c9"/>`;
else if(v===1)b=ring(THIN,13,1,0,`url(#${k}b)`,'#b9a88c')+`<circle r="6.5" fill="#f3cd6c" stroke="#d9a63e" stroke-width=".8"/><circle r="2.4" cx="-1.5" cy="-1.5" fill="#fff3b0"/>`;
else b=ring(RND,5,.9,0,p.pet[0],p.pet[2])+ring(RND,5,.55,36,p.pet[1],p.pet[2])+`<circle r="4" fill="#f3cd6c"/>`;
return`<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(r/35)})">${b}</g>`};
const leaf=(x,y,len,ang,c)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="M0 0C${f(len*.25)} ${f(-len*.32)} ${f(len*.72)} ${f(-len*.3)} ${f(len)} 0C${f(len*.72)} ${f(len*.3)} ${f(len*.25)} ${f(len*.32)} 0 0Z" fill="${c||`url(#${k}l)`}"/><path d="M0 0H${f(len*.9)}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/></g>`;
const vine=(x0,y0,x1,y1,sag,step,len,w=2)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/step));let d=`M${f(x0)} ${f(y0)}`,L='';
for(let i=1;i<=n;i++){const t=i/n;d+=`L${f(x0+(x1-x0)*t)} ${f(y0+(y1-y0)*t+4*sag*t*(1-t))}`}
for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+4*sag*t*(1-t),a=Math.atan2(y1-y0+4*sag*(1-2*t),x1-x0)*57.3;L+=leaf(x,y,len*rnd(.7,1.15),a+(i%2?1:-1)*rnd(35,70),i%3?'':p.leaf[0])}
return`<path d="${d}" stroke="${p.leaf[2]}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`+L};
/* vịt con: gốc toạ độ = giữa đáy; hướng sang phải */
const duck=(x,y,s,pose='sit',flip=0,cls='')=>{const sl=pose==='sleep';
const head=`<g${sl?' transform="rotate(14 60 46) translate(-1 6)"':''}><circle cx="64" cy="30" r="19" fill="url(#${k}d)"/><path d="M58 12Q55 4 61 8Q63 2 67 9Q72 5 70 13Z" fill="${p.duck[1]}"/><path d="M80 30C90 28 96 31 94 35C92 39 84 39 79 37Z" fill="#f2a24b"/><path d="M81 34Q88 35 93 34" stroke="#c9782a" stroke-width=".9" fill="none"/>${sl?'<path d="M64 27q3.5 3.5 7 0" stroke="#4a3027" stroke-width="2" fill="none" stroke-linecap="round"/>':'<circle cx="70" cy="26" r="2.6" fill="#3b2a24"/><circle cx="71" cy="25" r=".9" fill="#fff"/>'}<ellipse cx="65" cy="36" rx="4.4" ry="2.9" fill="#f29bb0" opacity=".62"/>${pose==='flower'?flower(89,42,10,2):''}${pose==='hat'?flower(57,13,9,2):''}</g>`;
return`<g transform="translate(${f(x)} ${f(y)})"><g class="${cls}"><g transform="scale(${flip?-s:s} ${s}) translate(-50 -90)"><path d="M38 82l-4 7h11zM54 82l-4 7h11z" fill="#f2a24b"/><path d="M14 60L1 47Q11 44 21 52Z" fill="${p.duck[1]}"/><path d="M10 60C8 44 24 36 46 38C68 40 82 50 80 64C78 78 56 84 36 82C20 80 11 72 10 60Z" fill="url(#${k}d)"/><ellipse cx="44" cy="71" rx="18" ry="7" fill="#fff" opacity=".22"/><path d="M30 58C36 47 55 48 60 61C54 71 37 72 30 58Z" fill="${p.duck[2]}" opacity=".45" stroke="${p.duck[2]}" stroke-opacity=".4"/>${head}${sl?`<text class="zz" x="84" y="16" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="13" fill="${dk?'#cfe8dc':'#6d9a86'}">z</text>`:''}</g></g></g>`};
const drop=(x,y,r)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(r/8)})"><path d="M0 -12C5 -4 8 0 8 5A8 8 0 0 1 -8 5C-8 0 -5 -4 0 -12Z" fill="url(#${k}w)" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/><ellipse cx="-3" cy="3" rx="1.7" ry="3" fill="#fff" opacity=".9" transform="rotate(20 -3 3)"/></g>`;
const jar=(x,y,i)=>`<g transform="translate(${f(x)} ${f(y)})"><circle cy="6" r="13" fill="url(#${k}g)" class="tw" style="animation-delay:${f(i*.5%2.4)}s"/><rect x="-5.5" y="-3" width="11" height="14" rx="3.5" fill="#ffe9b0" fill-opacity=".16" stroke="#ead29a" stroke-opacity=".8"/><rect x="-4.5" y="-6" width="9" height="3.5" rx="1" fill="#8b6b3b"/><circle cy="6" r="2.3" fill="#ffe08a" class="tw" style="animation-delay:${f(i*.5%2.4)}s"/></g>`;
const fly=(x,y,i,r=9)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${k}g)" class="tw" style="animation-delay:${f((i*.43)%2.6)}s"/><circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#fff6c9"/>`;
const bud=(x,y,s,rot=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})"><path d="M0 0C-14 -6 -14 -26 0 -40C14 -26 14 -6 0 0Z" fill="url(#${k}a)" stroke="${p.pet[2]}" stroke-opacity=".3"/><path d="M0 0C-5 -8 -4 -28 0 -40C4 -28 5 -8 0 0Z" fill="${p.pet[0]}" opacity=".7"/><path d="M-9 0C-10 -8 -4 -12 0 -8C4 -12 10 -8 9 0Z" fill="${p.leaf[1]}"/></g>`;
const petal1=(x,y,s,rot)=>`<path transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})" d="M0 0C-8 -3 -10 -14 0 -19C10 -14 8 -3 0 0Z" fill="${p.pet[0]}" stroke="${p.pet[1]}" stroke-opacity=".6" stroke-width=".8"/>`;
return{defs,flower,leaf,vine,duck,drop,jar,fly,bud,petal1}}
const wrap=(vb,body)=>svg(vb,body);
function bowG(p){seed=5;const g=GK(p,'a');return wrap('0 0 200 164',g.defs+g.leaf(100,118,60,-148)+g.leaf(100,118,60,-32)+g.leaf(100,126,44,-172)+g.leaf(100,126,44,-8)+g.flower(50,102,19,2,-10)+g.flower(152,102,19,1,12)+g.flower(100,86,50,0)+g.leaf(100,134,30,100,p.leaf[1]))}
function wreathG(p,k='u'){seed=23;const g=GK(p,k);let s=g.defs+`<circle cx="80" cy="80" r="54" fill="none" stroke="${p.leaf[2]}" stroke-width="2.4"/>`;
for(let i=0;i<22;i++){const a=i/22*6.283,x=80+54*Math.cos(a),y=80+54*Math.sin(a),t=a*57.3+90;s+=g.leaf(x,y,rnd(11,16),t+(i%2?1:-1)*rnd(32,62),i%3?'':p.leaf[0])}
[[-2.5,0,14],[-1.3,1,9],[-.35,2,9],[.7,0,13],[1.75,1,9],[2.55,2,9],[-1.85,2,7]].forEach(([a,v,r])=>s+=g.flower(80+54*Math.cos(a),80+54*Math.sin(a),r,v,a*57));
return wrap('0 0 160 160',s+g.duck(80,113,.52,'hat'))}
function hollyG(p){seed=3;const g=GK(p,'h');return wrap('0 0 60 54',g.defs+g.leaf(30,44,26,-155)+g.leaf(30,44,26,-25)+g.flower(30,30,17,0)+g.flower(12,40,8,2)+g.flower(48,40,8,1))}
function duckIcoG(p){const g=GK(p,'i');return wrap('0 0 60 54',g.defs+g.duck(30,52,.52,'hat'))}
function sprigG(p){seed=9;const g=GK(p,'s');let s=g.defs+g.vine(6,24,140,18,-5,6,11,1.8);[[40,21,2],[78,19,1],[116,17,2]].forEach(([x,y,v])=>s+=g.flower(x,y,v===1?9:8,v));return wrap('0 0 150 40',s+g.flower(140,18,10,0))}
function divG(p){seed=13;const g=GK(p,'v');return wrap('0 0 300 52',g.defs+g.vine(128,30,12,26,4,7,11,1.8)+g.vine(172,30,288,26,4,7,11,1.8)+g.flower(100,28,9,2)+g.flower(200,28,9,1)+g.flower(60,27,7,1)+g.flower(240,27,7,2)+g.duck(150,50,.46,'flower'))}
function laceG(p){const c=p.dark?'#e9d3a0':'#fff',st=p.dark?'#e9d3a0':'#e2b7b2';let d='';for(let i=0;i<5;i++){const a=i/5*6.283;d+=`<circle cx="${f(12+3.4*Math.cos(a))}" cy="${f(9+3.4*Math.sin(a))}" r="1.9" fill="${p.pet[1]}"/>`}
return svg('0 0 24 20',`<path d="M0 0H24V8Q24 18 12 18T0 8Z" fill="${c}" fill-opacity="${p.dark?.14:.85}" stroke="${st}" stroke-width=".9"/>${d}<circle cx="12" cy="9" r="1.7" fill="#f3cd6c"/>`)}
function hillsG(p){seed=17;let dots='';for(let i=0;i<30;i++){const x=rnd(10,990);dots+=`<circle cx="${f(x)}" cy="${f(78+Math.sin(x/140)*10+rnd(0,6))}" r="2.4" fill="${i%3?p.pet[1]:'#f3cd6c'}" opacity=".85"/>`}
return svg('0 0 1000 120" preserveAspectRatio="none',`<path d="M0 60Q170 14 340 54T700 44T1000 60V120H0Z" fill="${p.hill[0]}" opacity="${p.dark?.7:.75}"/><path d="M0 84Q200 52 420 82T800 74T1000 82V120H0Z" fill="${p.hill[1]}" opacity="${p.dark?.85:.8}"/>${dots}`)}
function leafpatG(p){const c=p.dark?'#f1d78d':'#fff',o=p.dark?.06:.1;return svg('0 0 70 70',`<g fill="${c}" fill-opacity="${o}"><path d="M10 20C16 6 30 8 34 14C26 24 16 26 10 20Z"/><path d="M44 52C50 38 62 40 66 46C58 56 50 58 44 52Z"/><circle cx="52" cy="14" r="2.2"/><circle cx="14" cy="54" r="2.2"/><circle cx="58" cy="22" r="1.4"/></g>`)}
/* cổng trăng */
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
function gate(p){if(p.dark)return gateV1(p);seed=41;const k='gG',g=GK(p,k),dk=p.dark,[s0,s1]=p.sky,C='cx="120" cy="112"';
let air='';
if(dk){for(let i=0;i<10;i++)air+=g.fly(rnd(36,204),rnd(110,200),i,8)}
else for(let i=0;i<16;i++)air+=`<ellipse class="g-flake" style="animation-delay:-${f(rnd(0,7))}s;animation-duration:${f(rnd(5,9))}s" cx="${f(rnd(36,204))}" cy="${f(rnd(20,60))}" rx="${f(rnd(2,3.4))}" ry="${f(rnd(1.2,2))}" fill="#f7bccb" opacity=".9"/>`;
const sky=dk?`<circle cx="72" cy="56" r="38" fill="url(#${k}g)" opacity=".5"/><circle cx="72" cy="56" r="16" fill="#fff2cf"/><circle cx="79" cy="51" r="14" fill="${mix(s0,s1,.19)}"/>`+Array.from({length:10},(_,i)=>`<circle class="tw" style="animation-delay:${f(i*.31)}s" cx="${f(rnd(40,200))}" cy="${f(rnd(24,100))}" r="${f(rnd(.7,1.5))}" fill="#fff6dc"/>`).join(''):`<circle cx="158" cy="56" r="44" fill="url(#${k}g)" opacity=".7"/><g class="sunrays" stroke="#ffd96b" stroke-width="2.4" stroke-linecap="round">${Array.from({length:12},(_,i)=>`<path d="M158 ${56-24}V${56-31}" transform="rotate(${i*30} 158 56)"/>`).join('')}</g><circle cx="158" cy="56" r="16" fill="#fff1b8"/><g fill="#fff" opacity=".88"><ellipse cx="66" cy="52" rx="20" ry="6"/><ellipse cx="80" cy="46" rx="14" ry="7"/><ellipse cx="176" cy="92" rx="16" ry="5"/></g>`;
const cot=(x,y)=>{const w=dk?'#ead6c4':'#fffaf0',lit=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dk?'#ffd27a':'#ffeaa8'}" stroke="#c99aa0" stroke-width=".7"/>`+(dk?`<circle cx="${cx}" cy="${cy}" r="${r*2.6}" fill="url(#${k}g)" class="tw"/>`:'');return`<g transform="translate(${x} ${y})"><rect x="-18" y="-22" width="36" height="22" rx="2" fill="${w}" stroke="#c99aa0" stroke-width=".8"/><rect x="8" y="-44" width="6" height="14" fill="#b87a82"/><path d="M-24 -21L0 -43L24 -21Z" fill="${dk?'#b4506b':'#dc7a93'}" stroke="#9a3550" stroke-width=".8"/><path d="M-5 0V-11Q0 -17 5 -11V0Z" fill="#8a4a52"/>${lit(-10,-13,4.2)}${lit(10,-13,4)}${g.flower(-17,-3,6,0)}${g.flower(17,-2,5,2)}${g.flower(0,-1,4,1)}</g>`};
const tree=(x,y,r)=>`<rect x="${x-1.5}" y="${y}" width="3" height="${r}" fill="${p.leaf[2]}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${p.leaf[1]}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.55}" fill="${p.leaf[0]}" opacity=".7"/>`;
let reeds='';[30,37,45].forEach((x,i)=>reeds+=`<path d="M${x} 214Q${x-3} 186 ${x+(i-1)*4} ${150+i*6}" stroke="${p.leaf[2]}" stroke-width="2" fill="none"/><ellipse cx="${x+(i-1)*4}" cy="${150+i*6}" rx="3" ry="8" fill="#7a4a2b"/>`);
let fr='';for(let i=0;i<18;i++){const a=i/18*6.283,x=120+101*Math.cos(a),y=112+101*Math.sin(a);fr+=g.leaf(x,y,rnd(13,18),a*57.3+90+(i%2?1:-1)*rnd(30,60),i%3?'':p.leaf[0])}
[[-125,0,17],[-72,1,11],[-18,2,12],[38,0,16],[102,2,10],[158,1,13],[212,0,12]].forEach(([d,v,r])=>fr+=g.flower(120+101*Math.cos(d/57.3),112+101*Math.sin(d/57.3),r,v,d));
const wood=dk?['#6d4c35','#3f271a']:['#ebcb9e','#c89a63'];
return`<svg viewBox="0 0 240 284" aria-hidden="true">${g.defs}<defs><linearGradient id="${k}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient><linearGradient id="${k}t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.water[0]}"/><stop offset="1" stop-color="${p.water[1]}"/></linearGradient><linearGradient id="${k}r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1b8"/><stop offset=".5" stop-color="#d7ad55"/><stop offset="1" stop-color="#f6df98"/></linearGradient><linearGradient id="${k}o" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${wood[0]}"/><stop offset="1" stop-color="${wood[1]}"/></linearGradient><clipPath id="${k}c"><circle ${C} r="96"/></clipPath></defs>
<g clip-path="url(#${k}c)"><rect x="10" y="8" width="220" height="230" fill="url(#${k}s)"/>${sky}
<path d="M20 148Q70 110 120 138T220 128V230H20Z" fill="${p.hill[0]}"/>${tree(46,128,11)}${cot(160,141)}<path d="M20 170Q80 140 140 164T220 156V230H20Z" fill="${p.hill[1]}"/>
<ellipse cx="120" cy="178" rx="92" ry="34" fill="url(#${k}t)"/><ellipse cx="96" cy="170" rx="30" ry="3" fill="#fff" opacity=".3"/><ellipse cx="160" cy="184" rx="22" ry="2.4" fill="#fff" opacity=".25"/>
<ellipse cx="70" cy="190" rx="14" ry="5" fill="${p.leaf[1]}"/>${g.flower(70,187,8,0)}<ellipse cx="172" cy="194" rx="12" ry="4.4" fill="${p.leaf[1]}"/><ellipse cx="150" cy="168" rx="9" ry="3.4" fill="${p.leaf[0]}"/>${g.flower(150,166,6,1)}
<ellipse class="rip" cx="118" cy="179" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".7"/><ellipse class="rip r2" cx="118" cy="179" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".7"/>
${g.duck(118,177,.6,'sit',0,'g-duck')}${g.duck(82,190,.3,'sit',0,'g-duck d2')}${g.duck(98,196,.25,'sit',0,'g-duck d3')}
<ellipse cx="118" cy="177" rx="36" ry="6" fill="${p.water[0]}" opacity=".8"/><ellipse cx="82" cy="189" rx="16" ry="3.4" fill="${p.water[0]}" opacity=".8"/><ellipse cx="98" cy="195" rx="14" ry="3" fill="${p.water[0]}" opacity=".8"/>
${reeds}<path d="M20 216Q60 198 100 212T220 206V240H20Z" fill="${p.hill[1]}"/>${Array.from({length:40},(_,i)=>`<path d="M${22+i*5} ${f(212-Math.sin(i/6)*3)}q${i%2?3:-3} -${6+i%4*2} ${i%3-1} -${9+i%5*2}" stroke="${p.leaf[i%3]}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`).join("")}${g.leaf(46,216,20,-150)}${g.leaf(60,214,22,-30)}${g.leaf(190,214,22,-155)}${g.flower(52,206,18,0)}${g.flower(84,220,11,1)}${g.flower(124,222,9,2)}${g.flower(160,218,12,1)}${g.flower(196,206,16,0)}${air}</g>
<circle ${C} r="100" fill="none" stroke="url(#${k}r)" stroke-width="8"/><circle ${C} r="95.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/><path d="M38 98Q46 48 94 26" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>${fr}
<path d="M86 205V228M154 205V228" stroke="#9b7a4f" stroke-width="1.8"/><rect x="52" y="226" width="136" height="36" rx="8" fill="url(#${k}o)" stroke="${dk?'#2c1a10':'#a47a46'}"/><path d="M60 236Q120 232 180 237M60 254Q120 258 180 253" stroke="${dk?'#2c1a10':'#a47a46'}" stroke-opacity=".35" fill="none"/><circle cx="60" cy="233" r="1.8" fill="#8a6a3f"/><circle cx="180" cy="233" r="1.8" fill="#8a6a3f"/><circle cx="60" cy="255" r="1.8" fill="#8a6a3f"/><circle cx="180" cy="255" r="1.8" fill="#8a6a3f"/>
<text x="116" y="250" text-anchor="middle" font-family="'Dancing Script',cursive" font-weight="700" font-size="19" fill="${dk?'#f8e2ab':'#6f2a41'}">Nhà của Bông</text>${g.flower(58,228,9,2)}${g.duck(170,228,.3,'sit',1,'g-duck d3')}</svg>`}
function gateV1(p){seed=41;const k='gG',g=GK(p,k),dk=p.dark,[s0,s1]=p.sky,C='cx="120" cy="112"';
let air='';
if(dk){for(let i=0;i<10;i++)air+=g.fly(rnd(36,204),rnd(110,200),i,8)}
else for(let i=0;i<16;i++)air+=`<ellipse class="g-flake" style="animation-delay:-${f(rnd(0,7))}s;animation-duration:${f(rnd(5,9))}s" cx="${f(rnd(36,204))}" cy="${f(rnd(20,60))}" rx="${f(rnd(2,3.4))}" ry="${f(rnd(1.2,2))}" fill="#f7bccb" opacity=".9"/>`;
const sky=dk?`<circle cx="72" cy="56" r="38" fill="url(#${k}g)" opacity=".5"/><circle cx="72" cy="56" r="16" fill="#fff2cf"/><circle cx="79" cy="51" r="14" fill="${mix(s0,s1,.19)}"/>`+Array.from({length:10},(_,i)=>`<circle class="tw" style="animation-delay:${f(i*.31)}s" cx="${f(rnd(40,200))}" cy="${f(rnd(24,100))}" r="${f(rnd(.7,1.5))}" fill="#fff6dc"/>`).join(''):`<circle cx="158" cy="56" r="44" fill="url(#${k}g)" opacity=".7"/><g class="sunrays" stroke="#ffd96b" stroke-width="2.4" stroke-linecap="round">${Array.from({length:12},(_,i)=>`<path d="M158 ${56-24}V${56-31}" transform="rotate(${i*30} 158 56)"/>`).join('')}</g><circle cx="158" cy="56" r="16" fill="#fff1b8"/><g fill="#fff" opacity=".88"><ellipse cx="66" cy="52" rx="20" ry="6"/><ellipse cx="80" cy="46" rx="14" ry="7"/><ellipse cx="176" cy="92" rx="16" ry="5"/></g>`;
const tree=(x,y,r)=>`<rect x="${x-1.5}" y="${y}" width="3" height="${r}" fill="${p.leaf[2]}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${p.leaf[1]}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.55}" fill="${p.leaf[0]}" opacity=".7"/>`;
let reeds='';[30,37,45].forEach((x,i)=>reeds+=`<path d="M${x} 214Q${x-3} 186 ${x+(i-1)*4} ${150+i*6}" stroke="${p.leaf[2]}" stroke-width="2" fill="none"/><ellipse cx="${x+(i-1)*4}" cy="${150+i*6}" rx="3" ry="8" fill="#7a4a2b"/>`);
let fr='';for(let i=0;i<18;i++){const a=i/18*6.283,x=120+101*Math.cos(a),y=112+101*Math.sin(a);fr+=g.leaf(x,y,rnd(13,18),a*57.3+90+(i%2?1:-1)*rnd(30,60),i%3?'':p.leaf[0])}
[[-125,0,17],[-72,1,11],[-18,2,12],[38,0,16],[102,2,10],[158,1,13],[212,0,12]].forEach(([d,v,r])=>fr+=g.flower(120+101*Math.cos(d/57.3),112+101*Math.sin(d/57.3),r,v,d));
const wood=dk?['#6d4c35','#3f271a']:['#ebcb9e','#c89a63'];
return`<svg viewBox="0 0 240 284" aria-hidden="true">${g.defs}<defs><linearGradient id="${k}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient><linearGradient id="${k}t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.water[0]}"/><stop offset="1" stop-color="${p.water[1]}"/></linearGradient><linearGradient id="${k}r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1b8"/><stop offset=".5" stop-color="#d7ad55"/><stop offset="1" stop-color="#f6df98"/></linearGradient><linearGradient id="${k}o" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${wood[0]}"/><stop offset="1" stop-color="${wood[1]}"/></linearGradient><clipPath id="${k}c"><circle ${C} r="96"/></clipPath></defs>
<g clip-path="url(#${k}c)"><rect x="10" y="8" width="220" height="230" fill="url(#${k}s)"/>${sky}
<path d="M20 148Q70 110 120 138T220 128V230H20Z" fill="${p.hill[0]}"/>${tree(52,128,12)}${tree(184,122,10)}<path d="M20 170Q80 140 140 164T220 156V230H20Z" fill="${p.hill[1]}"/>
<ellipse cx="120" cy="178" rx="92" ry="34" fill="url(#${k}t)"/><ellipse cx="96" cy="170" rx="30" ry="3" fill="#fff" opacity=".3"/><ellipse cx="160" cy="184" rx="22" ry="2.4" fill="#fff" opacity=".25"/>
<ellipse cx="70" cy="190" rx="14" ry="5" fill="${p.leaf[1]}"/>${g.flower(70,187,8,0)}<ellipse cx="172" cy="194" rx="12" ry="4.4" fill="${p.leaf[1]}"/><ellipse cx="150" cy="168" rx="9" ry="3.4" fill="${p.leaf[0]}"/>${g.flower(150,166,6,1)}
<ellipse class="rip" cx="118" cy="179" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".7"/><ellipse class="rip r2" cx="118" cy="179" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".7"/>
${g.duck(118,177,.6,'sit',0,'g-duck')}${g.duck(82,190,.3,'sit',0,'g-duck d2')}${g.duck(98,196,.25,'sit',0,'g-duck d3')}
<ellipse cx="118" cy="177" rx="36" ry="6" fill="${p.water[0]}" opacity=".8"/><ellipse cx="82" cy="189" rx="16" ry="3.4" fill="${p.water[0]}" opacity=".8"/><ellipse cx="98" cy="195" rx="14" ry="3" fill="${p.water[0]}" opacity=".8"/>
${reeds}<path d="M20 216Q60 198 100 212T220 206V240H20Z" fill="url(#${k}l)"/>${g.leaf(46,216,20,-150)}${g.leaf(60,214,22,-30)}${g.leaf(190,214,22,-155)}${g.flower(52,206,18,0)}${g.flower(84,220,11,1)}${g.flower(124,222,9,2)}${g.flower(160,218,12,1)}${g.flower(196,206,16,0)}${air}</g>
<circle ${C} r="100" fill="none" stroke="url(#${k}r)" stroke-width="8"/><circle ${C} r="95.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/><path d="M38 98Q46 48 94 26" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>${fr}
<path d="M86 205V228M154 205V228" stroke="#9b7a4f" stroke-width="1.8"/><rect x="52" y="226" width="136" height="36" rx="8" fill="url(#${k}o)" stroke="${dk?'#2c1a10':'#a47a46'}"/><path d="M60 236Q120 232 180 237M60 254Q120 258 180 253" stroke="${dk?'#2c1a10':'#a47a46'}" stroke-opacity=".35" fill="none"/><circle cx="60" cy="233" r="1.8" fill="#8a6a3f"/><circle cx="180" cy="233" r="1.8" fill="#8a6a3f"/><circle cx="60" cy="255" r="1.8" fill="#8a6a3f"/><circle cx="180" cy="255" r="1.8" fill="#8a6a3f"/>
<text x="116" y="250" text-anchor="middle" font-family="'Dancing Script',cursive" font-weight="700" font-size="19" fill="${dk?'#f8e2ab':'#6f2a41'}">Nhà của Bông</text>${g.flower(58,228,9,2)}${g.duck(170,228,.3,'sit',1,'g-duck d3')}</svg>`}
/* dây leo đầu hero */
function vineG(p,W,H){seed=11;const g=GK(p,'gH'),top=8,n=Math.max(2,Math.round(W/240)),w=W/n,sag=H<90?14:22,small=H<90;let s=g.defs,hang='',fl='';
for(let i=0;i<n;i++){const x=i*w;s+=g.vine(x-2,top,x+w+2,top,sag,small?7:9,small?11:15,2.2);
for(const t of[.3,.7]){const hx=x+w*t,hy=top+4*sag*t*(1-t),len=rnd(20,36);hang+=`<path d="M${f(hx)} ${f(hy)}V${f(hy+len)}" stroke="${p.leaf[2]}" stroke-width="1" opacity=".7"/>`+(p.dark?g.jar(hx,hy+len,i*2+(t>.5)):g.drop(hx,hy+len+8,small?5:7))}
fl+=g.flower(x+w*.5,top+sag+2,small?9:12,i%2?1:2,rnd(0,40))}
for(let i=0;i<=n;i++)fl+=g.leaf(i*w,top,small?18:24,-150)+g.leaf(i*w,top,small?18:24,-30)+g.flower(i*w,top+2,small?15:21,0,rnd(0,40));
return`<svg viewBox="0 0 ${W} ${H}">${s}${hang}${fl}</svg>`}
/* bãi cỏ chân trang */
function footG(p,W,H){seed=71;const g=GK(p,'gF'),y0=H-10,sp=[W*.13,W*.8,W*.88,W*.72];let s=g.defs,a='',b='',bl='',fl='';
const gy=(x,o,h)=>y0-h+Math.sin(x/90+o)*6;
for(let x=0;x<=W+24;x+=24){a+=(x?'L':'M')+f(x)+' '+f(gy(x,1,28))+' ';b+=(x?'L':'M')+f(x)+' '+f(gy(x,0,16))+' '}
s+=`<path d="${a}V${H}H0Z" fill="${p.hill[0]}" opacity=".8"/><path d="${b}V${H}H0Z" fill="${p.hill[1]}"/>`;
for(let x=2;x<W;x+=6){const h=rnd(8,20),y=gy(x,0,16)+2;bl+=`<path d="M${f(x)} ${f(y)}Q${f(x+rnd(-3,3))} ${f(y-h*.6)} ${f(x+rnd(-5,5))} ${f(y-h)}" stroke="${p.leaf[(rnd(0,3))|0]}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`}
for(let x=34;x<W-20;x+=rnd(56,104)){if(sp.some(d=>Math.abs(x-d)<48))continue;const by=gy(x,0,16)+2,h=rnd(22,46),v=(rnd(0,3))|0;fl+=`<path d="M${f(x)} ${f(by)}Q${f(x+rnd(-5,5))} ${f(by-h*.5)} ${f(x)} ${f(by-h)}" stroke="${p.leaf[2]}" stroke-width="1.6" fill="none"/>`+g.leaf(x,by-h*.35,12,-140)+g.leaf(x,by-h*.5,12,-40)+g.flower(x,by-h,v===0?13:9,v,rnd(0,40))}
let fx='';if(p.dark)for(let i=0;i<9;i++)fx+=g.fly(rnd(20,W-20),rnd(8,H-34),i,10);
const D=(x,sc,pose,fl,c)=>g.duck(x,gy(x,0,16)+8,sc,pose,fl,c);
return`<svg viewBox="0 0 ${W} ${H}">${s}${bl}${fl}${D(sp[0],.56,'sleep',0,'g-duck sl')}${D(sp[1],.5,'flower',0,'g-duck')}${D(sp[2],.28,'sit',0,'g-duck d2')}${D(sp[3],.26,'sit',0,'g-duck d3')}${fx}</svg>`}

/* bó hoa đỉnh card: 6 kiểu khác nhau */
function clusterG(p,v){seed=100+v*7;const g=GK(p,'c');let s=g.defs;const L=g.leaf;
if(v===1)return bowG(p);
if(v===2)s+=L(100,142,60,-150)+L(100,142,60,-30)+L(100,150,42,-118)+L(100,150,42,-62)+g.bud(68,140,.95,-16)+g.bud(134,140,.85,15)+g.bud(100,142,1.3,0)+g.flower(44,126,11,2)+g.flower(158,124,10,1)+g.petal1(24,70,1,-30)+g.petal1(176,60,.9,40);
else if(v===3)s+=L(100,142,52,-162)+L(100,142,52,-18)+L(96,146,36,-98)+g.flower(64,106,27,1,10)+g.flower(140,100,22,1,-8)+g.flower(102,72,19,1,4)+g.flower(104,124,13,2)+g.flower(40,130,8,2)+g.petal1(170,40,.9,20);
else if(v===4)s+=g.vine(18,40,178,96,-30,11,17,2.2)+g.flower(24,42,24,0,8)+g.flower(92,60,12,2)+g.flower(172,94,17,2)+g.bud(132,78,.6,72)+g.flower(56,66,9,1)+g.petal1(120,30,1,30)+g.petal1(60,120,.9,-20)+g.petal1(150,130,.8,60);
else if(v===5){for(let i=0;i<14;i++){const a=rnd(0,6.283),r=rnd(0,36);s+=L(100+a*3%40-20,150,30,-90+rnd(-70,70),i%3?'':'')}
for(let i=0;i<30;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd(0,1))*46;s+=g.flower(100+Math.cos(a)*r*1.15,92+Math.sin(a)*r*.8,rnd(10,14),2,rnd(0,70))}s+=g.flower(150,128,12,1)+g.flower(52,128,10,0)}
else{[[-34,'0'],[0,'1'],[34,'2']].forEach(([a,_],i)=>{const x=100+a*1.4,y=60-i%2*8;s+=`<path d="M100 150Q${100+a*.7} 110 ${x} ${y}" stroke="${p.leaf[2]}" stroke-width="2" fill="none"/>`;for(let j=0;j<8;j++){const t=j/8;s+=`<ellipse cx="${f(100+(x-100)*(.35+t*.65)+(j%2?4:-4))}" cy="${f(110-(110-y)*t)}" rx="4.4" ry="7" fill="${j%2?p.pet[1]:p.pet[0]}" stroke="${p.pet[2]}" stroke-opacity=".4" transform="rotate(${a*.6+(j%2?30:-30)} ${f(100+(x-100)*(.35+t*.65))} ${f(110-(110-y)*t)})"/>`}});s=g.defs+L(100,150,56,-150)+L(100,150,56,-30)+s.replace(g.defs,'')+g.flower(100,128,24,0)}
return wrap('0 0 200 164',s)}
function cornerG(p,v){seed=200+v*5;const g=GK(p,'k');let s=g.defs;
if(v===1)s+=g.vine(8,0,34,96,16,10,14,2)+g.flower(36,98,13,0)+g.bud(22,60,.42,25)+g.petal1(52,40,.8,40)+g.flower(14,34,7,2);
else if(v===2)s+=g.vine(6,0,22,40,-4,9,12,1.6)+[[20,48,9,2],[34,70,10,1],[16,86,8,2]].map(([x,y,r,t])=>`<path d="M22 40Q${x-6} ${y-14} ${x} ${y-r}" stroke="${p.leaf[2]}" stroke-width="1.4" fill="none"/>`+g.flower(x,y,r,t)).join('')+g.petal1(50,60,.8,-30);
else s+=g.vine(40,0,14,92,-12,9,15,1.8)+g.leaf(14,92,18,100)+g.flower(30,50,8,2)+g.petal1(50,30,.9,20)+g.petal1(46,84,.7,-40)+g.bud(18,70,.38,-20);
return wrap('0 0 66 110',s)}

/* DOM */
const add=(parent,tag,cls,where='append')=>{const e=document.createElement(tag);e.className=cls;parent[where](e);return e};
const cv=add(document.body,'canvas','noel-only','prepend');cv.id='noelSnow';cv.setAttribute('aria-hidden','true');
const sw=document.createElement('div');sw.className='noel-switch';sw.setAttribute('role','group');sw.setAttribute('aria-label','Chọn giao diện');
sw.innerHTML='<span class="bnl-garden-label">🌸 Khu vườn của Bông</span><span class="noel-dkg" role="group" aria-label="Chọn giao diện sáng hoặc tối"><button type="button" data-d="0">☀ Sáng</button><button type="button" data-d="1">☾ Tối</button></span>';
$('.top-actions-v5').before(sw);const dkg=sw.querySelector('.noel-dkg');
const hero=$('.hero'),gar=add(hero,'div','noel-only noel-garland'),gl=add(hero,'button','noel-only noel-globe');gl.type='button';gl.setAttribute('aria-label','Chạm vào khu vườn');
const side=add($('.sidebar'),'div','noel-only noel-side'),foot=add($('.main'),'div','noel-only noel-foot');
const rb=document.createElement('button');rb.className='noel-only noel-read';rb.type='button';$('.reader-right-tools').prepend(rb);
let mode='bow',curDark=0,raf=0,flakes=[],W=0,H=0,sprite,lastFrame=0;
const lowPower=matchMedia('(max-width: 768px), (pointer: coarse)').matches;
const frameGap=lowPower?100:66; // Phone: no continuous canvas; laptop: at most 15fps while idle near hero.
let bnlHeroVisible=true, bnlScrolling=false, bnlModalOpen=false;
const canAnimate=()=>!calm&&!lowPower&&!document.hidden&&mode!=='bow'
  &&bnlHeroVisible&&!bnlScrolling&&!bnlModalOpen;
function stopParticles(){if(raf)cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,W,H)}
function resumeParticles(){if(canAnimate()&&!raf){lastFrame=0;raf=requestAnimationFrame(tick)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopParticles();else resumeParticles()});
const pick=(fam,d)=>d?'moon':'bloom';
gl.onclick=e=>{gl.classList.remove('shake');void gl.offsetWidth;gl.classList.add('shake');burst(e.clientX,e.clientY,14);if(FAM[mode]==='garden')quack(e.clientX,e.clientY);setTimeout(()=>gl.classList.remove('shake'),1400)};
function quack(x,y){if(calm)return;const q=add(document.body,'span','noel-quack');q.textContent=['Quạc!','Quạc quạc~','Bông ơi!'][Math.random()*3|0];q.style.cssText=`left:${x}px;top:${y}px`;setTimeout(()=>q.remove(),1100)}
function hang(){if(mode==='bow')return;const p=PAL[mode],G=FAM[mode]==='garden',w=hero.clientWidth,h=gar.clientHeight||100;gar.innerHTML=G?vineG(p,w,h):garland(p,w,h);const fw=foot.clientWidth;if(fw)foot.innerHTML=G?footG(p,fw,112):garland(p,fw,80,1)}
function set(m,save){mode=m;const G=FAM[m]==='garden';
if(m==='bow'){delete R.dataset.noel;delete R.dataset.fam;delete R.dataset.dk}else{R.dataset.noel=m;R.dataset.fam=FAM[m];if(DK[m])R.dataset.dk='1';else delete R.dataset.dk;curDark=DK[m]?1:0}
sw.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===(m==='bow'?'bow':FAM[m])));
sw.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===curDark));dkg.hidden=m==='bow';
if(save)try{localStorage.setItem('bongThemeV2',m)}catch(e){}
if(m==='bow'){stopParticles();return}
const p=PAL[m],v=(k,x)=>R.style.setProperty(k,x);
v('--grain',uri('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .9 0 0 0 0 .9 0 0 0 .13 0"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>'));
if(G){v('--bow',uri(bowG(p)));for(let i=1;i<=6;i++)v('--c'+i,uri(clusterG(p,i)));for(let i=1;i<=3;i++)v('--s'+i,uri(cornerG(p,i)));v('--wreath',uri(wreathG(p)));v('--holly',uri(hollyG(p)));v('--duckico',uri(duckIcoG(p)));v('--sprig',uri(sprigG(p)));v('--divider2',uri(divG(p)));v('--lace',uri(laceG(p)));v('--hills',uri(hillsG(p)));v('--leafpat',uri(leafpatG(p)));side.innerHTML=wreathG(p,'gS');gl.innerHTML=gate(p)}
else{v('--bow',uri(bow(p)));v('--wreath',uri(wreath(p)));
seed=5;uid=0;const holly=`<path d="M30 32C14 34 4 22 4 10C14 14 18 8 26 10C24 18 34 22 30 32ZM30 32C46 34 56 22 56 10C46 14 42 8 34 10C36 18 26 22 30 32Z" fill="${p.n[1]}"/>`+[[25,34],[35,34],[30,43]].map(([x,y],i)=>bauble(p,x,y,6.5,i?2:0)).join('');
v('--holly',uri(svg('0 0 60 54',holly)));
seed=9;v('--sprig',uri(svg('0 0 150 40',needles(p,6,24,140,18,-5,3.6,14)+[[66,22],[75,18],[76,27]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#b02d48"/>`).join(''))));
seed=13;v('--divider2',uri(svg('0 0 300 52',needles(p,150,28,36,26,6,3.6,13)+needles(p,150,28,264,26,6,3.6,13)+`<image href="data:image/svg+xml,${encodeURIComponent(bow(p))}" x="120" y="2" width="60" height="49"/>`)));
const lace=m==='mid'?'#e9cf9f':'#fff';
v('--lace',uri(svg('0 0 24 20',`<path d="M0 0H24V6Q24 18 12 18T0 6Z" fill="${lace}" fill-opacity="${m==='mid'?.2:1}" stroke="${m==='mid'?'#e9cf9f':'#d9a9a6'}" stroke-width=".9"/><circle cx="12" cy="11" r="3" fill="none" stroke="#bd8c86" stroke-width=".8"/><g fill="#c99a94"><circle cx="6" cy="6" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="12" cy="4" r="1.2"/></g>`)));
side.innerHTML=wreath(p);gl.innerHTML=globe(p)}
rb.textContent=DK[m]?'☀ Sáng':'☾ Tối';rb.setAttribute('aria-label','Đổi sáng hoặc tối');hang();size();stopParticles();resumeParticles()}
sw.onclick=e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.f)set(pick(b.dataset.f==='bow'?'bow':b.dataset.f,curDark),1);else if(b.dataset.d){curDark=+b.dataset.d;if(mode!=='bow')set(pick(FAM[mode],curDark),1)}
if(e.clientX)burst(e.clientX,e.clientY,8)};
rb.onclick=()=>set(pick(FAM[mode],DK[mode]?0:1),1);
/* hạt bay: tuyết · cánh hoa · đom đóm */
const cx=cv.getContext('2d');
function mkSprite(){const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'#fff8d0');g.addColorStop(.18,'#ffe38a');g.addColorStop(.5,'#ffc85a55');g.addColorStop(1,'#ffc85a00');x.fillStyle=g;x.fillRect(0,0,48,48);return c}
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;const G=FAM[mode]==='garden';sprite=sprite||mkSprite();
flakes=Array.from({length:G?(DK[mode]?Math.min(lowPower?16:36,W/30|0):Math.min(lowPower?12:30,W/36|0)):Math.min(130,W/10|0)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.6+.7,s:Math.random()*.55+.2,a:Math.random()*6,rot:Math.random()*6,vr:(Math.random()-.5)*.03,c:['#f6bccb','#fde4ea','#fff4e2','#f2c27a'][Math.random()*4|0],ph:Math.random()*9}))}
function tick(t){raf=0;if(!canAnimate())return;if(lastFrame&&t-lastFrame<frameGap){raf=requestAnimationFrame(tick);return}lastFrame=t;cx.clearRect(0,0,W,H);const G=FAM[mode]==='garden';
if(!G){cx.fillStyle=mode==='mid'?'#fff1d8':'#fff';cx.shadowColor=mode==='mid'?'#ffc56b':'#c9798e';cx.shadowBlur=6;
for(const p of flakes){p.y+=p.s;p.a+=.01;p.x+=Math.sin(p.a)*.25;if(p.y>H+5){p.y=-5;p.x=Math.random()*W}cx.globalAlpha=.35+p.r/6;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}cx.shadowBlur=0}
else if(!DK[mode]){for(const p of flakes){p.y+=p.s*.8+.15;p.a+=.012;p.x+=Math.sin(p.a)*.6+.2;p.rot+=p.vr;if(p.y>H+10||p.x>W+10){p.y=-10;p.x=Math.random()*W}cx.globalAlpha=.8;cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.scale(1,.55+.45*Math.sin(p.a*2));cx.beginPath();cx.ellipse(0,0,p.r*2.6+2,p.r*1.5+1,0,0,7);cx.fill();cx.restore()}}
else{for(const p of flakes){p.a+=.012;p.x+=Math.cos(p.a)*.45;p.y+=Math.sin(p.a*.8)*.35-.05;if(p.x<-20)p.x=W+20;if(p.x>W+20)p.x=-20;if(p.y<-20)p.y=H+20;if(p.y>H+20)p.y=-20;const r=p.r*4+6;cx.globalAlpha=.2+.8*Math.abs(Math.sin((t||0)/900+p.ph));cx.drawImage(sprite,p.x-r,p.y-r,r*2,r*2)}}
cx.globalAlpha=1;if(canAnimate())raf=requestAnimationFrame(tick)}
function burst(x,y,n=10){if(calm||mode==='bow')return;const sy=FAM[mode]==='garden'?['✿','❀','♡']:['✦','❄','♡'];for(let i=0;i<n;i++){const s=add(document.body,'span','noel-spark');s.textContent=sy[i%3];const a=i/n*6.28,d=28+Math.random()*34;s.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;setTimeout(()=>s.remove(),850)}}
document.addEventListener('click',e=>{if(e.target.closest('.fav-btn,.profile-heart-v12,.hero-random-button'))burst(e.clientX,e.clientY)},true);
let pointerPending=false,pointerEvent=null;
document.addEventListener('pointermove',e=>{if(lowPower||mode==='bow')return;pointerEvent=e;if(pointerPending)return;pointerPending=true;requestAnimationFrame(()=>{pointerPending=false;const ev=pointerEvent;if(!ev)return;const w=ev.target.closest?.('.card-photo-wrap-v12');if(w){const r=w.getBoundingClientRect();w.style.setProperty('--mx',ev.clientX-r.left+'px');w.style.setProperty('--my',ev.clientY-r.top+'px')}})},{passive:true});
let tm;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(mode!=='bow'){size();hang()}},150)});
/* BNL Super Smooth: stop background painting when it cannot benefit the user.
   Keep decorations visible; restore the canvas when the top of the page is idle. */
const bnlHtml=document.documentElement;
const bnlOverlays=[...document.querySelectorAll('.overlay, .welcome-overlay')];
function bnlSyncModal(){
  bnlModalOpen=bnlOverlays.some(el=>
    el.classList.contains('show') ||
    (el.classList.contains('welcome-overlay')&&!el.classList.contains('hidden'))
  );
  bnlHtml.classList.toggle('bnl-modal-active',bnlModalOpen);
  bnlHtml.classList.toggle('bnl-reading',!!document.querySelector('#readerOverlay.show'));
  if(bnlModalOpen)stopParticles();else resumeParticles();
}
const bnlOverlayObserver=new MutationObserver(bnlSyncModal);
bnlOverlays.forEach(el=>bnlOverlayObserver.observe(el,{attributes:true,attributeFilter:['class']}));
bnlSyncModal();

if('IntersectionObserver' in window){
  const bnlHeroObserver=new IntersectionObserver(entries=>{
    bnlHeroVisible=entries.some(entry=>entry.isIntersecting);
    if(!bnlHeroVisible)stopParticles();else resumeParticles();
  },{rootMargin:'100px 0px 100px 0px',threshold:0});
  bnlHeroObserver.observe(hero);
}

let bnlScrollEndTimer=0;
document.addEventListener('scroll',()=>{
  if(!bnlScrolling){
    bnlScrolling=true;
    bnlHtml.classList.add('bnl-scrolling');
    stopParticles();
  }
  clearTimeout(bnlScrollEndTimer);
  bnlScrollEndTimer=setTimeout(()=>{
    bnlScrolling=false;
    bnlHtml.classList.remove('bnl-scrolling');
    resumeParticles();
  },220);
},{passive:true,capture:true});

let saved;try{saved=localStorage.getItem('bongThemeV2')}catch(e){}
set(saved==='moon'?'moon':'bloom');
})();
