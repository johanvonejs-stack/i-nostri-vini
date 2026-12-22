/* I nostri vini – ekstra: ryst for en vin, Vin-Wrapped og spilcenter (live quiz) */
(()=>{
const {img,esc,kr,SCALES,$}=window.APP;
const LIB={peer:"https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",qr:"https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"};
const load=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>no(new Error("Kunne ikke hente "+src));document.head.appendChild(s)});
const E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const real=()=>APP.wines.filter(w=>w.status!=="pending");
const pic=w=>{const p=(w.images||[])[0];return p?img(p.id):""};
const YEAR=new Date().getFullYear();
const SH=['<path d="M12 3 22 20H2z"/>','<path d="M12 2 22 12 12 22 2 12z"/>','<circle cx="12" cy="12" r="10"/>','<rect x="3" y="3" width="18" height="18" rx="2"/>'];
const COL=["#ff2d1a","#1f4fd1","#e8a317","#7b3fb0"];
const shape=i=>`<svg viewBox="0 0 24 24" class="shp${i}">${SH[i]}</svg>`;

/* ---------- styles ---------- */
document.head.appendChild(E("style",null,`
.xtra{display:flex;justify-content:center;gap:6px;margin:26px 0 calc(var(--sb) + 120px);opacity:.85}
.xp{height:30px;padding:0 12px 0 10px;border-radius:99px;border:0;display:inline-flex;align-items:center;gap:8px;color:#fff;font:500 11.5px/1 Archivo,system-ui,sans-serif;letter-spacing:.02em;background:#ffffff14;backdrop-filter:blur(18px) saturate(1.6);-webkit-backdrop-filter:blur(18px) saturate(1.6);box-shadow:inset 0 .5px 0 #ffffff70,inset 0 0 0 .5px #ffffff38;transition:transform .3s var(--ios)}
.xp:active{transform:scale(.94)}.xp svg{width:14px;height:14px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.xov{position:fixed;inset:0;z-index:80;opacity:0;pointer-events:none;transition:opacity .45s var(--calm)}
.xov.on{opacity:1;pointer-events:auto}
/* random */
#rnd{background:#0f2a1c;display:grid;place-items:center;text-align:center;transition:opacity .55s var(--calm)}
#rnd .rc,#rnd .rl{transition:transform .7s cubic-bezier(.22,1.4,.36,1),opacity .4s ease}
#rnd.out .rc{transform:translate3d(0,-30px,0) scale(1.08) rotate(0);opacity:0;transition:transform .55s var(--calm),opacity .4s ease}#rnd.out .rl,#rnd.out .rx{opacity:0;transition:opacity .25s}
#rnd .rc{margin:0 auto;width:min(64vw,300px);aspect-ratio:4/5;border-radius:22px;overflow:hidden;background:#2b6a45;box-shadow:0 30px 60px #0007;transform:scale(.8) rotate(-4deg);transition:transform .7s cubic-bezier(.22,1.4,.36,1)}
#rnd.on .rc{transform:scale(1) rotate(-2deg)}#rnd .rc img{width:100%;height:100%;object-fit:cover;display:block}
#rnd .rc.tick{animation:tick .16s ease}@keyframes tick{50%{transform:scale(.965) rotate(-1deg)}}
#rnd .rl{margin-top:26px;min-height:96px}#rnd .rl small{display:block;font-size:12.5px;letter-spacing:.2em;text-transform:uppercase;opacity:.75;margin-bottom:8px}
#rnd .rl b{display:block;font-weight:900;font-stretch:62%;text-transform:uppercase;font-size:clamp(44px,13vw,70px);line-height:.88;color:#ff2d1a;transition:opacity .2s}
#rnd .rx{position:absolute;top:calc(var(--st) + 12px);right:12px;width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:#ffffff26;box-shadow:inset 0 0 0 .5px #ffffff4d}#rnd .rx:active{transform:scale(.88)}#rnd .rx svg{width:20px;height:20px;stroke:#fff;stroke-width:2;fill:none;stroke-linecap:round}
/* wrapped */
#wr{background:#000;color:#fff;--ac:#fff;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;bottom:auto;height:calc(100lvh + 120px);transition:opacity .45s var(--calm),background-color .5s ease,color .3s ease}
#wr .sl{bottom:120px}
#wr .bars{position:absolute;top:calc(var(--st) + 10px);left:12px;right:12px;display:flex;gap:4px;z-index:3}
#wr .bars i{flex:1;height:3px;border-radius:2px;background:color-mix(in srgb,currentColor 30%,transparent);overflow:hidden}#wr .bars i b{display:block;height:100%;width:0;background:currentColor}
#wr .wx{position:absolute;top:calc(var(--st) + 22px);right:10px;z-index:4;width:40px;height:40px;border:0;border-radius:50%;background:#0000;display:grid;place-items:center}
#wr .wx{color:inherit}#wr .wx svg{width:22px;height:22px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
#wr .sl{position:absolute;inset:0;padding:calc(var(--st) + 84px) 26px calc(var(--sb) + 40px);display:flex;flex-direction:column;justify-content:center;opacity:0;transform:scale(1.04);transition:opacity .5s ease,transform .8s var(--calm);pointer-events:none}
#wr .sl.on{opacity:1;transform:none}
.xov:not(.on),.xov:not(.on) *{pointer-events:none!important}
#wr .k{font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;margin:0 0 16px;display:flex;align-items:center;gap:10px}#wr .k:before{content:"";width:22px;height:2px;background:var(--ac)}
#wr .H{font-weight:900;font-stretch:62%;text-transform:uppercase;line-height:.86;margin:0;font-size:clamp(56px,17vw,104px);letter-spacing:-.01em}
#wr .N{font-weight:900;font-stretch:62%;line-height:.8;font-size:clamp(150px,52vw,260px);margin:0 0 6px -4px;font-variant-numeric:tabular-nums;color:var(--ac);letter-spacing:-.03em}
#wr .H em{font-style:normal;color:var(--ac)}
#wr .s{font-size:16px;font-weight:400;font-stretch:105%;line-height:1.4;margin:18px 0 0;opacity:.8;max-width:30ch}#wr .s b{font-weight:700;opacity:1}
#wr .in{opacity:0;transform:translate3d(0,26px,0);transition:opacity .7s ease,transform .9s var(--calm)}
#wr .sl.on .in{opacity:1;transform:none}
#wr .sl.on .d1{transition-delay:.15s}#wr .sl.on .d2{transition-delay:.4s}#wr .sl.on .d3{transition-delay:.7s}#wr .sl.on .d4{transition-delay:1s}#wr .sl.on .d5{transition-delay:1.3s}
#wr .thumbs{display:flex;gap:8px;margin-top:26px;flex-wrap:wrap}
#wr .thumbs img{width:54px;height:68px;object-fit:cover;border-radius:10px;opacity:0;transform:translateY(30px) rotate(var(--r));transition:opacity .5s ease,transform .8s cubic-bezier(.22,1.4,.36,1);transition-delay:calc(.6s + var(--i)*90ms)}
#wr .sl.on .thumbs img{opacity:1;transform:rotate(var(--r))}
#wr .ring{width:190px;height:190px;margin:26px 0 0}#wr .ring circle{fill:none;stroke-width:16}#wr .ring .t{stroke:color-mix(in srgb,currentColor 22%,transparent)}#wr .ring .v{stroke:var(--ac);stroke-linecap:round;stroke-dasharray:var(--L);stroke-dashoffset:var(--L);transition:stroke-dashoffset 1.6s var(--calm) .5s;transform:rotate(-90deg);transform-origin:50% 50%}
#wr .sl.on .ring .v{stroke-dashoffset:var(--O)}
#wr .ring text{fill:currentColor;font:900 46px Archivo;font-stretch:62%;text-anchor:middle;dominant-baseline:central}
#wr .rows{margin-top:26px;display:grid;gap:12px}
#wr .row{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;font-size:16px}
#wr .row .bar{height:12px;border-radius:6px;background:color-mix(in srgb,currentColor 18%,transparent);overflow:hidden}#wr .row .bar b{display:block;height:100%;width:0;background:var(--ac);border-radius:6px;transition:width 1.2s var(--calm);transition-delay:calc(.5s + var(--i)*.15s)}
#wr .sl.on .row .bar b{width:var(--w)}
#wr .row .n{font-weight:700;font-variant-numeric:tabular-nums}
#wr .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}#wr .chips span{padding:9px 14px;border-radius:99px;background:color-mix(in srgb,currentColor 16%,transparent);font-size:15px;font-weight:600;opacity:0;transform:scale(.6);transition:opacity .4s,transform .6s cubic-bezier(.22,1.5,.36,1);transition-delay:calc(.5s + var(--i)*110ms)}
#wr .sl.on .chips span{opacity:1;transform:none}
#wr .scs{margin-top:28px;display:grid;gap:18px}#wr .scr{display:grid;grid-template-columns:64px 1fr 64px;gap:10px;align-items:center;font-size:14px}#wr .scr .r{text-align:right}
#wr .scr .tr{position:relative;height:2px;background:color-mix(in srgb,currentColor 35%,transparent)}#wr .scr .tr i{position:absolute;top:50%;left:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--ac);transition:left 1.4s var(--calm);transition-delay:calc(.6s + var(--i)*.2s)}
#wr .sl.on .scr .tr i{left:var(--x)}
#wr .bg{position:absolute;inset:0;z-index:-1}#wr .bg img{width:100%;height:100%;object-fit:cover;transform:scale(1.12);transition:transform 6s linear}#wr .sl.on .bg img{transform:scale(1)}
#wr .bg:after{content:"";position:absolute;inset:0;background:linear-gradient(#0008,#0000 40%,#000a)}
#wr .pf{width:min(52vw,230px);aspect-ratio:4/5;border-radius:18px;overflow:hidden;margin:0 0 22px;box-shadow:0 18px 40px #0005;transform:rotate(-3deg) scale(.9);opacity:0;transition:transform .9s cubic-bezier(.22,1.4,.36,1),opacity .5s ease;flex:none}
#wr .pf img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.08);transition:transform 6s linear}
#wr .sl.on .pf{transform:rotate(-3deg);opacity:1}#wr .sl.on .pf img{transform:none}
#wr .sl.hp .H{font-size:clamp(46px,14vw,84px)}#wr .sl.hp .N{font-size:clamp(110px,36vw,190px)}
#wr .sl.hp .thumbs{display:none}#wr .sl.hp:last-child .pf{width:min(30vw,130px);margin-bottom:14px}#wr .sl.hp .ring{width:150px;height:150px;margin-top:16px}
#wr .bg.pb:after{background:linear-gradient(#0007,#0002 30%,#0006 55%,#000d)}#wr .sl.hp .k,#wr .sl.hp .s,#wr .sl.hp .H,#wr .sl.hp .row{text-shadow:0 2px 18px #0006}
#wr .sl:last-child{padding-top:calc(var(--st) + 40px);justify-content:center}
#wr .sl:last-child .bg.pb:after{background:linear-gradient(#0004,#0006)}
#wr .sl:last-child .sum{background:#ffffff1f;backdrop-filter:blur(22px) saturate(1.6);-webkit-backdrop-filter:blur(22px) saturate(1.6);box-shadow:inset 0 .5px 0 #ffffffb0,inset 0 0 0 .5px #ffffff59,0 20px 50px #0005}
#wr .sl:last-child .wbtn{background:#ffffff2e;color:#fff;backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);box-shadow:inset 0 .5px 0 #ffffffb0,inset 0 0 0 .5px #ffffff59}
#wr .stars{font-size:28px;letter-spacing:4px;margin-top:12px}
#wr .sum{background:#2b6a45;border-radius:26px;padding:22px 20px;margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:16px 14px}
#wr .sum .hd{grid-column:1/-1;display:flex;gap:14px;align-items:center}#wr .sum .hd img{width:84px;height:104px;object-fit:cover;border-radius:12px}
#wr .sum small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-bottom:4px}#wr .sum b{font-weight:800;font-size:19px;line-height:1.1}
#wr .wbtn{margin-top:18px;height:50px;border-radius:99px;border:0;background:#fff;color:#111;font:700 15px Archivo;width:100%}
/* quiz */
#qz{background:#2b6a45;color:#fff;overflow:auto;-webkit-overflow-scrolling:touch}
#qz .qi{min-height:100%;padding:calc(var(--st) + 70px) 22px calc(var(--sb) + 30px);display:flex;flex-direction:column;max-width:560px;margin:auto}
#qz .qx{position:fixed;top:calc(var(--st) + 10px);right:12px;z-index:2}
#qz h2{font-weight:900;font-stretch:62%;text-transform:uppercase;line-height:.88;font-size:clamp(46px,13vw,76px);margin:0 0 10px}
#qz .lead{opacity:.85;margin:0 0 20px;font-size:15px}
#qz .qr{background:#fff;border-radius:24px;padding:16px;align-self:center;width:min(70vw,270px);aspect-ratio:1;box-shadow:0 20px 40px #0004;transform:rotate(-1.5deg)}
#qz .qr svg,#qz .qr img{width:100%;height:100%;display:block}
#qz .code{text-align:center;margin:16px 0 4px;font-size:13px;opacity:.8}#qz .code b{display:block;font-size:40px;letter-spacing:.18em;font-weight:900;font-stretch:80%;opacity:1}
#qz .pl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px 0;min-height:40px}
#qz .pl span{padding:9px 14px;border-radius:99px;background:#ffffff2b;font-weight:600;animation:pin .5s cubic-bezier(.22,1.5,.36,1)}@keyframes pin{from{transform:scale(.4);opacity:0}}
#qz .bt{height:54px;border-radius:99px;border:0;background:#fff;color:#111;font:700 16px Archivo;width:100%;margin-top:auto;transition:transform .2s,opacity .2s}#qz .bt:disabled{opacity:.4}#qz .bt:active{transform:scale(.97)}
#qz .qn{font-size:13px;letter-spacing:.16em;text-transform:uppercase;opacity:.8;margin-bottom:10px}
#qz .qq{font-size:clamp(24px,6.4vw,32px);font-weight:700;line-height:1.15;margin:0 0 18px}
#qz .tm{height:8px;border-radius:4px;background:#ffffff33;overflow:hidden;margin-bottom:18px}#qz .tm b{display:block;height:100%;background:#fff;width:100%}
#qz .ops{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#qz .op{min-height:96px;border-radius:18px;border:0;color:#fff;font:600 16px/1.2 Archivo;padding:14px 14px 14px 46px;text-align:left;position:relative;transition:transform .25s var(--ios),opacity .3s,filter .3s}
#qz .op:active{transform:scale(.96)}#qz .op svg{position:absolute;left:14px;top:16px;width:22px;height:22px;fill:#fff}
#qz .op.dim{opacity:.28;filter:saturate(.4)}#qz .op.ok{box-shadow:0 0 0 4px #fff inset}
#qz .ans{margin-top:16px;font-size:14px;opacity:.85;text-align:center}
#qz .fact{margin-top:16px;background:#ffffff1f;border-radius:16px;padding:14px 16px;font-size:15px;line-height:1.4}
#qz .lb{display:grid;gap:10px;margin:8px 0 20px}
#qz .lr{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;background:#ffffff1a;border-radius:14px;padding:12px 14px;animation:pin .5s cubic-bezier(.22,1.4,.36,1) both;animation-delay:calc(var(--i)*90ms)}
#qz .lr b{font-weight:900}#qz .lr .p{font-variant-numeric:tabular-nums;font-weight:700}
#qz .pod{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:20px 0 26px;min-height:260px}
#qz .pod div{width:30%;text-align:center}#qz .pod .c{border-radius:14px 14px 0 0;background:#ffffff2e;display:grid;place-items:center;font:900 44px Archivo;font-stretch:62%;height:0;transition:height 1.2s var(--calm)}
#qz .pod .nm{font-weight:700;margin-bottom:8px;opacity:0;transition:opacity .5s 1s}#qz .pod.on .nm{opacity:1}
#qz .big{font-weight:900;font-stretch:62%;font-size:clamp(120px,40vw,200px);line-height:.8;text-align:center;margin:20px 0 6px}
#qz input{width:100%;height:56px;border-radius:16px;border:0;padding:0 18px;font:600 18px Archivo;margin:8px 0 14px;color:#111}
#qz .res{flex:1;display:grid;place-items:center;text-align:center}
#qz .res .ic{width:110px;height:110px;border-radius:50%;background:#ffffff26;display:grid;place-items:center;margin:0 auto 18px;animation:pin .6s cubic-bezier(.22,1.5,.36,1)}
#qz .res .ic svg{width:56px;height:56px;stroke:#fff;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
.gamebox{background:#ffffff14;border-radius:22px;padding:18px 18px 16px;margin:22px 0}
.gamebox h4{margin:0 0 4px}.gamebox p{margin:0 0 14px;font-size:14px;opacity:.8}
.gamebox button{width:100%;height:52px;border-radius:99px;border:0;background:#fff;color:#111;font:700 15px Archivo;display:flex;align-items:center;justify-content:center;gap:8px}
.gamebox button svg{width:20px;height:20px;fill:none;stroke:#111;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
`));

/* ---------- knapper på forsiden ---------- */
const logo=document.querySelector(".top h1.logo");
const gridEl=$("grid");if(gridEl&&!document.querySelector(".xtra")){const r=E("div","xtra",`<button class="xp" id="rndBtn"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="#fff"/><circle cx="15.5" cy="15.5" r="1.2" fill="#fff"/><circle cx="12" cy="12" r="1.2" fill="#fff"/></svg>Ryst for en vin</button><button class="xp" id="wrBtn"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/></svg>Wrapped ${YEAR}</button>`);gridEl.after(r)}

/* ================= RYST FOR EN VIN ================= */
const rnd=E("div","xov",`<div><div class="rc"><img alt=""></div><div class="rl"><small>Ryster reolen…</small><b>&nbsp;</b></div></div><button class="rx" aria-label="Luk"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`);rnd.id="rnd";document.body.appendChild(rnd);
let rolling=false,rollId=0;
const dec=src=>new Promise(r=>{const i=new Image();i.src=src;(i.decode?i.decode():Promise.reject()).then(()=>r(i),()=>{i.complete?r(i):(i.onload=i.onerror=()=>r(i))})});
async function roll(){
 if(rolling||APP.cur)return;const all=real().filter(w=>pic(w));if(!all.length)return;
 rolling=true;const my=++rollId,gone=()=>my!==rollId;const pool=all.filter(w=>(Number(w.stock)||0)>0);const cand=pool.length?pool:all;
 const pick=cand[Math.floor(Math.random()*cand.length)];
 const im=rnd.querySelector("img"),rc=rnd.querySelector(".rc"),lb=rnd.querySelector(".rl b"),sm=rnd.querySelector(".rl small");
 sm.textContent="Ryster reolen…";lb.innerHTML="&nbsp;";rnd.classList.remove("out");
 const ready=Promise.race([Promise.all(all.map(w=>dec(pic(w)))),sleep(1800)]);
 rnd.classList.add("on");await ready;if(gone())return;let t=55,k=Math.floor(Math.random()*all.length);
 while(t<420){k=(k+1)%all.length;const w=all[k];im.src=pic(w);lb.textContent=w.name;rc.classList.remove("tick");void rc.offsetWidth;rc.classList.add("tick");await sleep(t);if(gone())return;t*=1.17}
 im.src=pic(pick);lb.textContent=pick.name;sm.textContent="I aften drikker I";rc.classList.remove("tick");void rc.offsetWidth;rc.classList.add("tick");
 await Promise.all([sleep(1500),dec(pic(pick))]);if(gone())return;
 /* vinen åbner under overlayet, mens kortet løfter sig og overlayet toner ud */
 location.hash="#vin-"+pick.id;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 rnd.classList.add("out");rnd.classList.remove("on");await sleep(600);if(!gone()){rnd.classList.remove("out");rolling=false}}
rnd.querySelector(".rx").onclick=e=>{e.stopPropagation();rollId++;rolling=false;rnd.classList.remove("on","out")};
let motionOn=false,lastShake=0,lastA=null;
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a)return;if(lastA){const d=Math.abs(a.x-lastA.x)+Math.abs(a.y-lastA.y)+Math.abs(a.z-lastA.z);const now=Date.now();if(d>34&&now-lastShake>2500&&!document.querySelector(".xov.on")&&!document.querySelector(".sheet.on")){lastShake=now;roll()}}lastA={x:a.x,y:a.y,z:a.z}}
const needPerm=typeof DeviceMotionEvent!=="undefined"&&typeof DeviceMotionEvent.requestPermission==="function";
const remembered=()=>{try{return localStorage.getItem("vin-shake")==="1"}catch(e){return false}};
function listen(){if(!motionOn){addEventListener("devicemotion",onMotion);motionOn=true}}
async function enableMotion(){if(motionOn)return true;try{if(needPerm){const r=await DeviceMotionEvent.requestPermission();if(r!=="granted")return false}listen();try{localStorage.setItem("vin-shake","1")}catch(e){}return true}catch(e){return false}}
/* iOS forlanger et tryk før sensoren må bruges igen efter genstart: bruger husker vi valget og slår den til ved første berøring */
if(remembered()){if(!needPerm)listen();else{const first=()=>{removeEventListener("pointerup",first,true);enableMotion()};addEventListener("pointerup",first,true)}}
$("rndBtn").onclick=async()=>{if(!motionOn&&needPerm)await enableMotion();else enableMotion();roll()};

/* ================= VIN-WRAPPED ================= */
const wr=E("div","xov");wr.id="wr";document.body.appendChild(wr);
const cnt=(arr,f)=>{const m=new Map();arr.forEach(w=>{const v=f(w);if(v)(Array.isArray(v)?v:[v]).forEach(x=>m.set(x,(m.get(x)||0)+1))});return [...m.entries()].sort((a,b)=>b[1]-a[1])};
const GN={"chenin":"Chenin Blanc","groslot":"Grolleau","grolleau":"Grolleau"};
const grapesOf=w=>[...new Set(String(w.grapes||"").split(/,|og /).map(s=>s.replace(/\d+\s*%|\(.*?\)|lidt/gi,"").trim()).filter(s=>s&&s.length<30).map(s=>GN[s.toLowerCase()]||GN[s.toLowerCase().split(" ")[0]]||s))];
function persona(av){
 const c=av.clarity||4,d=av.dry||4,t=av.tannin||3;
 if(c>=4&&d>=4.5)return["De uklare romantikere","I går efter levende, frugtige naturvine, der gerne må være lidt grumsede."];
 if(c>=4)return["Naturvins-eventyrerne","Uklart, vildt og lidt skævt – jo mere karakter, jo bedre."];
 if(d>=4.8)return["Frugt-jægerne","Saftige, frugtige vine, der er nemme at holde af."];
 if(t>=4)return["Tannin-elskerne","I kan lide, når vinen tager fat."];
 return["De klare klassikere","Rene, præcise vine med styr på tingene."]}
function slides(){
 const W=real(),yr=W.filter(w=>!w.createdAt||new Date(w.createdAt).getFullYear()===YEAR),L=yr.length?yr:W;
 const tried=L.filter(w=>w.tried),bottles=L.reduce((a,w)=>a+(Number(w.stock)||0),0);
 const countries=cnt(L,w=>w.country),types=cnt(L,w=>w.type),grapes=cnt(L,grapesOf),shops=cnt(L,w=>w.shop);
 const best=[...L].sort((a,b)=>(b.rating||0)-(a.rating||0)||(b.createdAt||0)-(a.createdAt||0))[0];
 const priced=L.filter(w=>Number(w.price)>0),avg=priced.length?Math.round(priced.reduce((a,w)=>a+Number(w.price),0)/priced.length):0;
 const value=L.reduce((a,w)=>a+(Number(w.price)||0)*(Number(w.stock)||0),0),dear=[...priced].sort((a,b)=>b.price-a.price)[0];
 const sc=L.filter(w=>w.scales),av={};SCALES.forEach(([k])=>{const v=sc.map(w=>w.scales[k]).filter(Boolean);av[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:0});
 const [pn,pt]=persona(av),pct=L.length?Math.round(tried.length/L.length*100):0,R=80,Lc=2*Math.PI*R;
 const bars=(arr,max)=>arr.slice(0,5).map(([n,c],i)=>`<div class="row"><span>${esc(n)}</span><span class="bar"><b style="--w:${Math.round(c/max*100)}%;--i:${i}"></b></span><span class="n">${c}</span></div>`).join("");
 const S=[];
 S.push({ph:"img/wr/wr-intro.jpg",bg:"#ff2a1f",fg:"#ffd9d3",ac:"#ffa196",h:`<p class="k in d1">Jeres vinår</p><h2 class="H in d2"><em>${YEAR}</em><br>er pakket ind</h2><p class="s in d3">Tryk for at se, hvad I har drukket, samlet og elsket i år.</p><img class="in d4" src="img/logo.png" alt="" style="width:62%;margin-top:34px">`});
 S.push({ph:"img/wr/wr-samlet.jpg",bg:"#ffd60a",fg:"#111111",ac:"#111111",h:`<p class="k in d1">I har samlet</p><p class="N in d2" data-n="${L.length}">0</p><h2 class="H in d3" style="font-size:clamp(40px,12vw,70px)">${L.length===1?"vin":"forskellige vine"}</h2><div class="thumbs">${L.slice(0,10).map((w,i)=>pic(w)?`<img src="${pic(w)}" style="--i:${i};--r:${(i%2?3:-3)+(i%3)}deg" alt="">`:"").join("")}</div>`});
 S.push({ph:"img/wr/wr-smagt.jpg",bg:"#1e0b2b",fg:"#f1e6ff",ac:"#b48cff",h:`<p class="k in d1">Og I har smagt</p><h2 class="H in d2">${tried.length} af dem</h2><svg class="ring in d3" viewBox="0 0 190 190" style="--L:${Lc};--O:${Lc*(1-pct/100)}"><circle class="t" cx="95" cy="95" r="${R}"/><circle class="v" cx="95" cy="95" r="${R}"/><text x="95" y="95">${pct}%</text></svg><p class="s in d4">${bottles} ${bottles===1?"flaske står":"flasker står"} stadig og venter på jer.</p>`});
 if(countries.length)S.push({ph:"img/wr/wr-lande.jpg",bg:"#ff6a13",fg:"#ffe6d4",ac:"#ffb684",h:`<p class="k in d1">I har rejst til</p><h2 class="H in d2">${esc(countries[0][0])}</h2><p class="s in d3">… og ${countries.length>1?`${countries.length-1} ${countries.length===2?"andet land":"andre lande"}`:"kun der – trofaste typer"}.</p><div class="rows in d4">${bars(countries,countries[0][1])}</div>`});
 if(types.length)S.push({ph:"img/wr/wr-farve.jpg",bg:"#ff5fb0",fg:"#5c0a33",ac:"#ffd0e8",h:`<p class="k in d1">Jeres farve i år</p><h2 class="H in d2">${esc(types[0][0])}</h2><div class="rows in d3">${bars(types,types[0][1])}</div>`});
 if(grapes.length)S.push({ph:"img/wr/wr-druer.jpg",bg:"#2236ff",fg:"#e3e7ff",ac:"#aab6ff",h:`<p class="k in d1">Jeres druer</p><h2 class="H in d2"><em>${grapes.length}</em> forskellige</h2><p class="s in d3">Mest af alt: <b>${esc(grapes[0][0])}</b>.</p><div class="chips">${grapes.slice(0,14).map(([g],i)=>`<span style="--i:${i}">${esc(g)}</span>`).join("")}</div>`});
 if(sc.length)S.push({ph:"img/wr/wr-persona.jpg",bg:"#6b2bff",fg:"#efe8ff",ac:"#c9b0ff",h:`<p class="k in d1">Jeres smagspersonlighed</p><h2 class="H in d2" style="font-size:clamp(46px,14vw,86px)">${esc(pn)}</h2><p class="s in d3">${esc(pt)}</p><div class="scs in d4">${SCALES.map(([k,a,b],i)=>`<div class="scr"><span>${a}</span><span class="tr"><i style="--x:${((av[k]||1)-1)/6*100}%;--i:${i}"></i></span><span class="r">${b}</span></div>`).join("")}</div>`});
 if(best)S.push({bg:"#000",fg:"#fff",ac:"#ff1f1f",img:pic(best),h:`<p class="k in d1">Årets vin</p><h2 class="H in d2" style="color:var(--ac)">${esc(best.name)}</h2><p class="s in d3">${esc(best.producer||"")}</p><div class="stars in d4">${"★".repeat(best.rating||0)}<span style="opacity:.3">${"★".repeat(5-(best.rating||0))}</span></div>`});
 if(priced.length)S.push({ph:"img/wr/wr-vaerdi.jpg",bg:"#c8ff2e",fg:"#1f3300",ac:"#4f7f00",h:`<p class="k in d1">Jeres reol er værd</p><p class="N in d2" style="font-size:clamp(100px,34vw,190px)" data-n="${value}" data-kr="1">0</p><p class="s in d3">En flaske koster i snit ${avg} kr.${dear?` Den dyreste er ${esc(dear.name)} til ${kr(dear.price)}.`:""}</p>`});
 if(shops.length)S.push({ph:"img/wr/wr-stamsted.jpg",bg:"#2b6a45",fg:"#e7f3ea",ac:"#a6e3bb",h:`<p class="k in d1">Jeres stamsted</p><h2 class="H in d2">${esc(shops[0][0])}</h2><p class="s in d3">${shops[0][1]} af jeres vine kom herfra.${shops.length>1?` Men I har også været forbi ${shops.slice(1).map(s=>esc(s[0])).join(" og ")}.`:""}</p>`});
 const sum={best,pct,n:L.length,country:countries[0]&&countries[0][0],grape:grapes[0]&&grapes[0][0],type:types[0]&&types[0][0],pn};
 S.push({ph:"img/wr/wr-skaal.jpg",bg:"#140d0a",fg:"#f6ece4",ac:"#ff5fb0",sum,h:`<p class="k in d1">Jeres ${YEAR} i vin</p><div class="sum in d2">${best?`<div class="hd"><img src="${pic(best)}" alt=""><div><small>Årets vin</small><b>${esc(best.name)}</b></div></div>`:""}<div><small>Vine</small><b>${L.length}</b></div><div><small>Smagt</small><b>${pct}%</b></div>${sum.country?`<div><small>Top land</small><b>${esc(sum.country)}</b></div>`:""}${sum.grape?`<div><small>Top drue</small><b>${esc(sum.grape)}</b></div>`:""}<div style="grid-column:1/-1"><small>Personlighed</small><b>${esc(pn)}</b></div></div><button class="wbtn in d3" id="wrShare">Del jeres Wrapped</button>`});
 return S}
let wi=0,wS=[],wT=null,wStart=0,wPaused=0,wDur=6000;
function wShow(i){
 wi=Math.max(0,Math.min(wS.length-1,i));
 wr.querySelectorAll(".sl").forEach((s,k)=>s.classList.toggle("on",k===wi));
 const sd=wS[wi],pm=!!sd.ph;wr.style.backgroundColor=pm?"#000":sd.bg;wr.style.color=pm?"#fff":(sd.fg||"#fff");wr.style.setProperty("--ac",pm?"#ff2d1a":(sd.ac||"#fff"));paintEdge(pm?"#000":sd.bg);
 wr.querySelectorAll(".bars i b").forEach((b,k)=>{b.style.transition="none";b.style.width=k<wi?"100%":"0%"});
 const cur=wr.querySelectorAll(".bars i b")[wi];void cur.offsetWidth;
 const last=wi===wS.length-1;
 if(!last){cur.style.transition=`width ${wDur}ms linear`;cur.style.width="100%"}else cur.style.width="100%";
 const sl=wr.querySelectorAll(".sl")[wi];sl.querySelectorAll("[data-n]").forEach(e=>{const N=Number(e.dataset.n),k=e.dataset.kr;const t0=performance.now()+400;const f=t=>{const p=Math.min(1,Math.max(0,(t-t0)/1300)),v=Math.round(N*(1-Math.pow(1-p,3)));e.textContent=k?v.toLocaleString("da-DK"):v;if(p<1&&wr.classList.contains("on"))requestAnimationFrame(f)};requestAnimationFrame(f)});
 clearTimeout(wT);wStart=Date.now();if(!last)wT=setTimeout(()=>wShow(wi+1),wDur)}
function wOpen(){
 wS=slides();wr.innerHTML=`<div class="bars">${wS.map(()=>"<i><b></b></i>").join("")}</div><button class="wx" aria-label="Luk"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`+wS.map(s=>`<section class="sl${s.ph?" hp":""}">${s.img?`<div class="bg"><img src="${s.img}" alt=""></div>`:""}${s.ph?`<div class="bg pb"><img src="${s.ph}" alt=""></div>`:""}${s.h}</section>`).join("");
 wr.classList.add("on");wShow(0);
 wr.querySelector(".wx").onclick=e=>{e.stopPropagation();wClose()};
 const sb=$("wrShare");if(sb)sb.onclick=e=>{e.stopPropagation();wShare(wS[wS.length-1].sum)}}
function wClose(){clearTimeout(wT);wr.classList.remove("on");paintEdge(null)}
const tm=document.querySelector('meta[name="theme-color"]'),tm0=tm&&tm.content;
function paintEdge(c){document.documentElement.style.backgroundColor=c||"";if(tm)tm.content=c||tm0}
let pd=0,px=0;
wr.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;pd=Date.now();px=e.clientX;wPaused=Date.now()-wStart;clearTimeout(wT);const b=wr.querySelectorAll(".bars i b")[wi];if(b){const w=getComputedStyle(b).width;b.style.transition="none";b.style.width=w}});
wr.addEventListener("pointerup",e=>{if(e.target.closest("button")||!pd)return;const held=Date.now()-pd;pd=0;
 if(held>280){const left=Math.max(500,wDur-wPaused);const b=wr.querySelectorAll(".bars i b")[wi];if(b&&wi<wS.length-1){b.style.transition=`width ${left}ms linear`;b.style.width="100%";wStart=Date.now()-wPaused;wT=setTimeout(()=>wShow(wi+1),left)}return}
 if(px<innerWidth*.3)wShow(wi-1);else if(wi<wS.length-1)wShow(wi+1);else wClose()});
async function wShare(s){
 const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
 try{await document.fonts.load('900 100px Archivo')}catch(e){}
 const li=src=>new Promise(r=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
 x.fillStyle="#111";x.fillRect(0,0,W,H);x.fillStyle="#2b6a45";x.beginPath();x.roundRect(60,260,W-120,1420,48);x.fill();
 x.fillStyle="#fff";x.font='500 40px Archivo';x.fillText(`Jeres ${YEAR} i vin`,80,200);
 if(s.best){const i=await li(pic(s.best));if(i){x.save();x.beginPath();x.roundRect(120,320,300,375,28);x.clip();const r=Math.max(300/i.width,375/i.height);x.drawImage(i,120+(300-i.width*r)/2,320+(375-i.height*r)/2,i.width*r,i.height*r);x.restore()}
  x.fillStyle="#ffffffbb";x.font='500 30px Archivo';x.fillText("ÅRETS VIN",470,400);x.fillStyle="#ff2d1a";x.font='normal normal 900 extra-condensed 96px Archivo';
  String(s.best.name).toUpperCase().split(" ").reduce((a,w)=>{const t=a.length&&x.measureText(a[a.length-1]+" "+w).width<480?(a[a.length-1]+=" "+w,a):(a.push(w),a);return t},[]).slice(0,3).forEach((l,k)=>x.fillText(l,470,500+k*92))}
 const box=[["VINE",s.n],["SMAGT",s.pct+"%"],["TOP LAND",s.country],["TOP DRUE",s.grape],["FARVE",s.type]].filter(r=>r[1]);
 box.forEach(([k,v],i)=>{const cx=120+(i%2)*440,cy=820+Math.floor(i/2)*230;x.fillStyle="#ffffffbb";x.font='500 28px Archivo';x.fillText(k,cx,cy);x.fillStyle="#fff";x.font='800 64px Archivo';x.fillText(String(v).slice(0,14),cx,cy+80)});
 x.fillStyle="#ffffffbb";x.font='500 28px Archivo';x.fillText("PERSONLIGHED",120,1520);x.fillStyle="#fff";x.font='800 60px Archivo';x.fillText(s.pn,120,1600);
 const L=await li("img/logo.png");if(L){const lw=360;x.drawImage(L,(W-lw)/2,1720,lw,lw*L.height/L.width)}
 const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9)),f=new File([blob],`vin-wrapped-${YEAR}.jpg`,{type:"image/jpeg"});
 try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:`Vin-Wrapped ${YEAR}`});else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=f.name;a.click()}}catch(e){}}
$("wrBtn").onclick=wOpen;

/* ================= SPILCENTER: LIVE QUIZ ================= */
const qz=E("div","xov");qz.id="qz";document.body.appendChild(qz);
const xbtn='<button class="gb qx" aria-label="Luk"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let QZ=null;
async function quizFor(w){
 let bank=[];try{const r=await fetch("data/quiz.json?t="+Date.now(),{cache:"no-store"});const j=await r.json();bank=j[w.id]||[]}catch(e){}
 if(bank.length<4){const others=real().filter(o=>o.id!==w.id),pickO=(f,n=3)=>shuffle([...new Set(others.map(f).filter(Boolean))]).slice(0,n);
  const add=(q,right,wrong,fact)=>{if(right&&wrong.length>=3)bank.push({q,a:[right,...wrong.slice(0,3)],c:0,fact:fact||""})};
  if(w.vintage)add(`Hvilken årgang er ${w.name}?`,String(w.vintage),[w.vintage-1,w.vintage-2,w.vintage+1].map(String));
  add(`Hvilket land kommer ${w.name} fra?`,w.country,shuffle(["Frankrig","Italien","Spanien","Portugal","Tyskland","Østrig"].filter(c=>c!==w.country)));
  add(`Hvem har lavet ${w.name}?`,w.producer,pickO(o=>o.producer));
  if(w.price)add(`Hvad koster ${w.name}?`,kr(w.price),[w.price*0.5,w.price*1.6,w.price*2.3].map(v=>kr(Math.round(v/5)*5)));
  add(`Hvilken type vin er ${w.name}?`,w.type,shuffle(["Rødvin","Hvidvin","Orangevin","Rosé","Bobler"].filter(t=>t!==w.type)))}
 return shuffle(bank).slice(0,8).map(q=>{const o=shuffle(q.a.map((t,i)=>({t,ok:i===q.c})));return{q:q.q,a:o.map(x=>x.t),c:o.findIndex(x=>x.ok),fact:q.fact||""}})}
const codeGen=()=>Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
function qShow(h){qz.innerHTML=xbtn+`<div class="qi">${h}</div>`;qz.querySelector(".qx").onclick=()=>qEnd(true);qz.classList.add("on")}
function qEnd(){if(QZ){try{QZ.peer&&QZ.peer.destroy()}catch(e){}clearTimeout(QZ.t);QZ=null}qz.classList.remove("on")}
async function host(w){
 qShow(`<h2>Vinquiz</h2><p class="lead">Laver quiz om ${esc(w.name)}…</p>`);
 let qs,peer,code;
 try{[qs]=await Promise.all([quizFor(w),load(LIB.peer),load(LIB.qr)])}catch(e){qShow(`<h2>Ups</h2><p class="lead">${esc(e.message)}. Tjek internettet og prøv igen.</p>`);return}
 for(let k=0;k<4&&!peer;k++){code=codeGen();peer=await new Promise(r=>{const p=new Peer("inostrivini-"+code);p.on("open",()=>r(p));p.on("error",()=>{try{p.destroy()}catch(e){}r(null)})})}
 if(!peer){qShow(`<h2>Ups</h2><p class="lead">Kunne ikke starte et spilrum lige nu. Prøv igen om lidt.</p>`);return}
 QZ={w,qs,peer,code,pl:new Map(),i:-1,t:null};
 const url=location.origin+location.pathname+"?quiz="+code;
 peer.on("connection",cn=>{cn.on("data",d=>onHost(cn,d));cn.on("close",()=>{const p=QZ&&QZ.pl.get(cn.peer);if(p&&QZ.i<0){QZ.pl.delete(cn.peer);lobby()}})});
 const q=qrcode(0,"M");q.addData(url);q.make();QZ.qr=q.createSvgTag({cellSize:6,margin:0,scalable:true});
 lobby()}
function lobby(){if(!QZ)return;const ps=[...QZ.pl.values()];
 qShow(`<h2>${esc(QZ.w.name)}</h2><p class="lead">Scan koden for at være med. ${QZ.qs.length} spørgsmål · hurtigst vinder.</p><div class="qr">${QZ.qr}</div><div class="code">Spilkode<b>${QZ.code}</b></div><div class="pl">${ps.map(p=>`<span>${esc(p.name)}</span>`).join("")||'<span style="background:none;opacity:.6;animation:none">Venter på spillere…</span>'}</div><button class="bt" id="qGo" ${ps.length?"":"disabled"}>Start quiz${ps.length?` · ${ps.length} ${ps.length===1?"spiller":"spillere"}`:""}</button>`);
 $("qGo").onclick=()=>next()}
const send=(cn,d)=>{try{cn.open&&cn.send(d)}catch(e){}};
const all=d=>QZ.pl.forEach(p=>send(p.cn,d));
function onHost(cn,d){if(!QZ||!d)return;
 if(d.t==="join"){let n=String(d.name||"Gæst").trim().slice(0,16)||"Gæst";const taken=[...QZ.pl.values()].map(p=>p.name);let k=2,b=n;while(taken.includes(n))n=b+" "+k++;
  QZ.pl.set(cn.peer,{cn,name:n,score:0,ans:null});send(cn,{t:"hi",name:n,wine:QZ.w.name,img:new URL(pic(QZ.w),location.href).href});if(QZ.i<0)lobby();else send(cn,{t:"wait"});}
 if(d.t==="a"){const p=QZ.pl.get(cn.peer),Q=QZ.qs[QZ.i];if(!p||!Q||p.ans||QZ.revealed||d.i!==QZ.i)return;const el=Date.now()-QZ.t0,ok=d.c===Q.c;
  p.ans={c:d.c,ok,pts:ok?Math.round(1000*(1-Math.min(1,el/QZ.dur)/2)):0};p.score+=p.ans.pts;
  const n=[...QZ.pl.values()].filter(x=>x.ans).length,e=$("qAns");if(e)e.textContent=`${n} af ${QZ.pl.size} har svaret`;
  if(n>=QZ.pl.size)reveal()}}
const DUR=20000;
function next(){
 QZ.i++;QZ.revealed=false;const Q=QZ.qs[QZ.i];if(!Q)return podium();
 QZ.pl.forEach(p=>p.ans=null);QZ.dur=DUR;QZ.t0=Date.now();
 all({t:"q",i:QZ.i,n:QZ.qs.length,q:Q.q,a:Q.a,dur:DUR});
 qShow(`<div class="qn">Spørgsmål ${QZ.i+1} af ${QZ.qs.length}</div><p class="qq">${esc(Q.q)}</p><div class="tm"><b id="qT"></b></div><div class="ops">${Q.a.map((t,i)=>`<div class="op" style="background:${COL[i]}">${shape(i)}${esc(t)}</div>`).join("")}</div><p class="ans" id="qAns">0 af ${QZ.pl.size} har svaret</p>`);
 const b=$("qT");b.style.transition="none";b.style.width="100%";void b.offsetWidth;b.style.transition=`width ${DUR}ms linear`;b.style.width="0%";
 clearTimeout(QZ.t);QZ.t=setTimeout(reveal,DUR+300)}
function reveal(){if(!QZ||QZ.revealed)return;QZ.revealed=true;clearTimeout(QZ.t);const Q=QZ.qs[QZ.i];
 const rank=[...QZ.pl.values()].sort((a,b)=>b.score-a.score);
 QZ.pl.forEach(p=>send(p.cn,{t:"r",ok:!!(p.ans&&p.ans.ok),pts:p.ans?p.ans.pts:0,total:p.score,rank:rank.indexOf(p)+1,right:Q.a[Q.c],fact:Q.fact}));
 const dist=Q.a.map((_,i)=>[...QZ.pl.values()].filter(p=>p.ans&&p.ans.c===i).length);
 qShow(`<div class="qn">Spørgsmål ${QZ.i+1} af ${QZ.qs.length}</div><p class="qq">${esc(Q.q)}</p><div class="ops">${Q.a.map((t,i)=>`<div class="op ${i===Q.c?"ok":"dim"}" style="background:${COL[i]}">${shape(i)}${esc(t)}<div style="margin-top:8px;font-weight:800">${dist[i]} ${dist[i]===1?"svar":"svar"}</div></div>`).join("")}</div>${Q.fact?`<div class="fact">${esc(Q.fact)}</div>`:""}<button class="bt" id="qNx" style="margin-top:22px">Stillingen</button>`);
 $("qNx").onclick=board}
function board(){const rank=[...QZ.pl.values()].sort((a,b)=>b.score-a.score);const last=QZ.i>=QZ.qs.length-1;
 qShow(`<h2>Stillingen</h2><div class="lb">${rank.slice(0,6).map((p,i)=>`<div class="lr" style="--i:${i}"><b>${i+1}</b><span>${esc(p.name)}</span><span class="p">${p.score}</span></div>`).join("")}</div><button class="bt" id="qNx">${last?"Se vinderen":"Næste spørgsmål"}</button>`);
 $("qNx").onclick=()=>last?podium():next()}
function podium(){const rank=[...QZ.pl.values()].sort((a,b)=>b.score-a.score);
 QZ.pl.forEach(p=>send(p.cn,{t:"end",rank:rank.indexOf(p)+1,total:p.score,of:rank.length,top:rank.slice(0,3).map(x=>x.name)}));
 const order=[1,0,2].filter(i=>rank[i]),hgt=[230,170,120];
 qShow(`<h2>Vinderen</h2><p class="lead">${esc(QZ.w.name)}-quizzen er slut.</p><div class="pod" id="pod">${order.map(i=>`<div><div class="nm">${esc(rank[i].name)}<br><small style="opacity:.7">${rank[i].score}</small></div><div class="c" data-h="${hgt[i]}">${i+1}</div></div>`).join("")}</div><button class="bt" id="qNx">Luk</button>`);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const p=$("pod");p.classList.add("on");p.querySelectorAll(".c").forEach(c=>c.style.height=c.dataset.h+"px")}));
 $("qNx").onclick=()=>qEnd()}

/* spiller-siden */
const joinCode=new URLSearchParams(location.search).get("quiz");
async function player(code){
 qShow(`<img src="img/logo.png" alt="" style="width:58%;align-self:center;margin:10px 0 26px"><h2>Vinquiz</h2><p class="lead">Skriv dit navn og vær med.</p><input id="qName" maxlength="16" placeholder="Dit navn" autocomplete="nickname"><button class="bt" id="qJoin" style="margin-top:0">Deltag</button><p class="ans" id="qMsg"></p>`);
 qz.querySelector(".qx").style.display="none";
 try{const n=localStorage.getItem("vin-name");if(n)$("qName").value=n}catch(e){}
 $("qJoin").onclick=async()=>{const name=$("qName").value.trim();if(!name){$("qName").focus();return}try{localStorage.setItem("vin-name",name)}catch(e){}
  $("qMsg").textContent="Forbinder…";$("qJoin").disabled=true;
  try{await load(LIB.peer)}catch(e){$("qMsg").textContent="Kunne ikke forbinde.";$("qJoin").disabled=false;return}
  const peer=new Peer();peer.on("error",()=>{$("qMsg")&&($("qMsg").textContent="Kunne ikke finde quizzen. Tjek koden.");$("qJoin")&&($("qJoin").disabled=false)});
  peer.on("open",()=>{const cn=peer.connect("inostrivini-"+String(code).toUpperCase(),{reliable:true});QZ={peer,cn,me:name};
   cn.on("open",()=>cn.send({t:"join",name}));cn.on("data",d=>onPlayer(cn,d));cn.on("close",()=>qShow(`<div class="res"><div><h2>Forbindelsen er lukket</h2><p class="lead">Quizzen er slut eller værten har lukket den.</p></div></div>`))})}}
function onPlayer(cn,d){if(!d)return;
 if(d.t==="hi"){QZ.me=d.name;qShow(`<div class="res"><div><img src="${esc(d.img)}" alt="" style="width:46vw;max-width:220px;aspect-ratio:4/5;object-fit:cover;border-radius:20px;transform:rotate(-2deg);box-shadow:0 20px 40px #0005"><h2 style="margin-top:24px">Du er med, ${esc(d.name)}!</h2><p class="lead">Quizzen handler om ${esc(d.wine)}. Vent på, at den starter.</p></div></div>`)}
 if(d.t==="wait")qShow(`<div class="res"><div><h2>Du er med</h2><p class="lead">Du kommer ind fra næste spørgsmål.</p></div></div>`);
 if(d.t==="q"){qShow(`<div class="qn">Spørgsmål ${d.i+1} af ${d.n}</div><p class="qq">${esc(d.q)}</p><div class="tm"><b id="qT"></b></div><div class="ops">${d.a.map((t,i)=>`<button class="op" data-c="${i}" style="background:${COL[i]}">${shape(i)}${esc(t)}</button>`).join("")}</div>`);
  const b=$("qT");b.style.transition="none";void b.offsetWidth;b.style.transition=`width ${d.dur}ms linear`;b.style.width="0%";
  qz.querySelectorAll(".op").forEach(o=>o.onclick=()=>{const c=Number(o.dataset.c);cn.send({t:"a",i:d.i,c});qz.querySelectorAll(".op").forEach(x=>{x.disabled=true;x.classList.toggle("dim",x!==o)});const p=E("p","ans","Svar sendt – venter på de andre…");qz.querySelector(".qi").appendChild(p)})}
 if(d.t==="r")qShow(`<div class="res"><div><div class="ic">${d.ok?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'}</div><h2>${d.ok?"Rigtigt!":"Ikke helt"}</h2><p class="lead">${d.ok?`+${d.pts} point`:`Svaret var: ${esc(d.right)}`}</p>${d.fact?`<div class="fact">${esc(d.fact)}</div>`:""}<p class="lead" style="margin-top:18px">${d.total} point · nr. ${d.rank}</p></div></div>`);
 if(d.t==="end")qShow(`<div class="res"><div><p class="lead">Du blev nummer</p><p class="big">${d.rank}</p><p class="lead">af ${d.of} · ${d.total} point</p><div class="fact">Top 3: ${d.top.map(esc).join(", ")}</div></div></div>`)}
if(joinCode)setTimeout(()=>player(joinCode),60);

/* spilcenter-boks på vinsiden */
window.onPaint=w=>{const dc=document.querySelector("#dbody .dc"),ed=$("edit2");if(!dc||!ed||w.status==="pending")return;
 const g=E("div","gamebox rv",`<h4>Spilcenter</h4><p>Lav en quiz om ${esc(w.name)}. Vennerne scanner en QR-kode og svarer fra deres egen telefon – hurtigst vinder.</p><button><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>Start vinquiz</button>`);
 g.querySelector("button").onclick=()=>host(w);dc.insertBefore(g,ed)};
})();
