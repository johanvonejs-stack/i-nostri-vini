/* GitHub-backend for I nostri vini: same interface as the Claude page (claude.use("db"/"assets")) */
(()=>{
const R={o:"johanvonejs-stack",r:"i-nostri-vini",b:"main",f:"data/wines.json"};
const API=`https://api.github.com/repos/${R.o}/${R.r}/contents/`;
const tok=()=>{try{return localStorage.getItem("gh-token")||""}catch(e){return ""}};
const H=()=>{const h={Accept:"application/vnd.github+json"};const t=tok();if(t)h.Authorization="Bearer "+t;return h};
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));
const b64e=u8=>{let s="";for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
let data=[],subs=[];
async function pull(){
 try{const r=await fetch(API+R.f+"?ref="+R.b+"&t="+Date.now(),{headers:H(),cache:"no-store"});if(!r.ok)throw r.status;const j=await r.json();data=JSON.parse(b64d(j.content))}
 catch(e){const r=await fetch(R.f+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("Kunne ikke hente");data=await r.json()}
 emit()}
function emit(){const docs=data.map(d=>({id:d.id,data:()=>JSON.parse(JSON.stringify(d))}));subs.forEach(([cb])=>cb({docs}))}
function need(){if(!tok()){setTimeout(keySheet,50);throw new Error("Forbind GitHub først – tryk på \"Forbind GitHub\" nederst.")}}
async function commit(fn,msg){need();
 for(let k=0;k<4;k++){
  const r=await fetch(API+R.f+"?ref="+R.b+"&t="+Date.now(),{headers:H(),cache:"no-store"});
  if(!r.ok)throw new Error(r.status===401?"GitHub-nøglen virker ikke":"GitHub svarede "+r.status);
  const j=await r.json();const cur=fn(JSON.parse(b64d(j.content)));
  const p=await fetch(API+R.f,{method:"PUT",headers:{...H(),"Content-Type":"application/json"},body:JSON.stringify({message:msg,content:b64e(new TextEncoder().encode(JSON.stringify(cur,null,1)+"\n")),sha:j.sha,branch:R.b})});
  if(p.ok){data=cur;emit();return}
  if(p.status!==409&&p.status!==422)throw new Error(p.status===401||p.status===403||p.status===404?"GitHub-nøglen har ikke adgang til at gemme":"Kunne ikke gemme ("+p.status+")");
  await new Promise(z=>setTimeout(z,400*(k+1)))}
 throw new Error("Kunne ikke gemme – prøv igen")}
function setPath(o,k,v){const ps=k.split(".");let t=o;for(let i=0;i<ps.length-1;i++){t[ps[i]]=t[ps[i]]&&typeof t[ps[i]]==="object"?{...t[ps[i]]}:{};t=t[ps[i]]}const l=ps[ps.length-1];if(v&&v.__delete__)delete t[l];else t[l]=v}
const db={
 collection:()=>({onSnapshot(cb,err){subs.push([cb,err]);pull().catch(e=>err&&err(e));return()=>{}}}),
 doc(path){const id=path.split("/").pop();return{
  set:d=>commit(a=>{const v={...d,id},i=a.findIndex(x=>x.id===id);if(i<0)a.push(v);else a[i]=v;return a},"Gem "+(d.name||id)),
  update:ch=>commit(a=>{const i=a.findIndex(x=>x.id===id);if(i<0)throw new Error("Vinen findes ikke længere");const v={...a[i]};for(const k in ch)setPath(v,k,ch[k]);a[i]=v;return a},"Opdatér "+(ch.name||id)),
  delete:()=>commit(a=>a.filter(x=>x.id!==id),"Slet "+id)}}};
async function shrink(file){
 const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();
  const s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
  c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("Billedet kunne ikke læses")),"image/jpeg",.86))}finally{URL.revokeObjectURL(u)}}
const assets={async upload(file){need();
 const blob=await shrink(file),id="u"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const p=await fetch(API+"img/"+id+".jpg",{method:"PUT",headers:{...H(),"Content-Type":"application/json"},body:JSON.stringify({message:"Billede "+id,content:b64e(new Uint8Array(await blob.arrayBuffer())),branch:R.b})});
 if(!p.ok)throw new Error(p.status===401||p.status===403||p.status===404?"GitHub-nøglen har ikke adgang":"Upload fejlede ("+p.status+")");
 return {id,url:RAW(id)}}};
const RAW=id=>`https://raw.githubusercontent.com/${R.o}/${R.r}/${R.b}/img/${encodeURIComponent(id)}.jpg`;
window.IMG=id=>/^u/.test(id)?RAW(id):"img/"+encodeURIComponent(id)+".jpg";
window.claude={use:async n=>n==="db"?db:n==="assets"?assets:null};
addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&subs.length)pull().catch(()=>{})});
/* key sheet */
function keySheet(){
 let el=document.getElementById("ghKey");
 if(!el){el=document.createElement("div");el.id="ghKey";el.innerHTML=`<div class="ghk"><h3>Forbind GitHub</h3><p>For at gemme ændringer og billeder skal appen have en GitHub-nøgle med adgang til repoet <b>i-nostri-vini</b> (Contents: Read and write). Nøglen gemmes kun i denne browser.</p><input id="ghTok" type="password" autocomplete="off" placeholder="github_pat_…"><div class="ghb"><button id="ghCancel">Luk</button><button id="ghForget">Glem nøgle</button><button id="ghSave">Gem</button></div><p id="ghMsg"></p></div>`;
  document.body.appendChild(el);
  el.addEventListener("click",e=>{if(e.target===el)el.classList.remove("on")});
  el.querySelector("#ghCancel").onclick=()=>el.classList.remove("on");
  el.querySelector("#ghForget").onclick=()=>{try{localStorage.removeItem("gh-token")}catch(e){}foot();el.querySelector("#ghMsg").textContent="Nøglen er glemt."};
  el.querySelector("#ghSave").onclick=async()=>{const v=el.querySelector("#ghTok").value.trim(),m=el.querySelector("#ghMsg");if(!v)return;m.textContent="Tjekker…";
   const r=await fetch(`https://api.github.com/repos/${R.o}/${R.r}`,{headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+v}}).catch(()=>null);
   const j=r&&r.ok?await r.json():null;
   if(!j||!j.permissions||!j.permissions.push){m.textContent="Nøglen virker ikke eller må ikke skrive i repoet.";return}
   try{localStorage.setItem("gh-token",v)}catch(e){m.textContent="Kunne ikke gemme nøglen i browseren.";return}
   el.querySelector("#ghTok").value="";m.textContent="";el.classList.remove("on");foot();pull().catch(()=>{})}}
 el.querySelector("#ghMsg").textContent="";requestAnimationFrame(()=>el.classList.add("on"))}
function foot(){let f=document.getElementById("ghFoot");if(!f){f=document.createElement("button");f.id="ghFoot";f.onclick=keySheet;(document.querySelector("main")||document.body).appendChild(f)}f.textContent=tok()?"GitHub forbundet ✓":"Forbind GitHub";f.classList.toggle("ok",!!tok())}
addEventListener("DOMContentLoaded",foot);
})();
