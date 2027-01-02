import {OPEN,CLOSE,EVE,COURTS,TXT} from './data.js?v=1';
import {steps} from './steps.js?v=2';
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return JSON.parse(localStorage.getItem('setbol-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('setbol-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=matchMedia('(max-width:940px),(pointer:coarse) and (max-width:1180px)'),tall=matchMedia('(max-aspect-ratio:3/4)');
{const u=new URL(location.href),w=u.searchParams.get('lang');if(w==='en'||w==='bg'){store.set('lang',w);u.searchParams.delete('lang');history.replaceState(null,'',u)}}   // ?lang=en отваря направо английския
let lang=store.get('lang')==='en'?'en':'bg',t=TXT[lang],mine=store.get('mine');if(!Array.isArray(mine))mine=[];
const KC={g:'g',b:'b_',k:'k_',h:'h_'},ic=n=>`<svg class="ic" aria-hidden="true"><use href="#${n}"/></svg>`,bl='<svg aria-hidden="true"><use href="#ball"/></svg>';
// ---------- дати и часове
const DAY=864e5,key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,at=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const days=()=>{const n=new Date();return Array.from({length:14},(_,i)=>key(new Date(n.getFullYear(),n.getMonth(),n.getDate()+i)))};
const hh=s=>`${String(s>>1).padStart(2,'0')}:${s%2?'30':'00'}`,loc=()=>lang==='bg'?'bg-BG':'en-GB';
const dayW=k=>{const i=days().indexOf(k);return i===0?t.today:i===1?t.tom:at(k).toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'})};
const nowS=()=>{const n=new Date();return n.getHours()*2+n.getMinutes()/30+.5};
const money=v=>lang==='bg'?`${String(+v.toFixed(2)).replace('.',',')} €`:`€${+v.toFixed(2)}`;
const court=id=>COURTS.find(c=>c.id===id),price=(id,k,s,n)=>{const c=court(id),w=[0,6].includes(at(k).getDay());let p=0;for(let i=s;i<s+n;i++)p+=(w||i>=EVE?c.eve:c.day)/2;return p};
// измислена заетост: една и съща за един и същи ден
const memo={};function taken(id,k){const q=id+k;if(memo[q])return memo[q];let h=2166136261;for(const c of q)h=Math.imul(h^c.charCodeAt(0),16777619);const r=()=>{h=h+0x6D2B79F5|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
  const w=[0,6].includes(at(k).getDay()),far=Math.max(0,(at(k)-new Date())/DAY),S=new Set;let s=OPEN;while(s<CLOSE){const p=(s>=EVE&&s<42?.74:s<18?.28:w?.55:.36)*(1-far*.035);if(r()<p){const n=[2,3,2,4][r()*4|0];for(let i=0;i<n&&s<CLOSE;i++)S.add(s++)}else s+=1+(r()*3|0)}return memo[q]=S}
const own=(id,k,s)=>mine.find(m=>m.c===id&&m.d===k&&s>=m.s&&s<m.s+m.n);
const past=(k,s)=>k===days()[0]&&s<nowS();
const open=(id,k,s)=>s>=OPEN&&s<CLOSE&&!past(k,s)&&!taken(id,k).has(s)&&!own(id,k,s);
const fits=(id,k,s,n)=>{for(let i=0;i<n;i++)if(!open(id,k,s+i))return false;return true};
function first(ids,n=2,from=OPEN,list=days(),to=CLOSE){for(const k of list)for(let s=from;s+n<=to;s++)for(const id of ids)if(fits(id,k,s,n))return{id,k,s};return null}
const ALL=COURTS.map(c=>c.id);
// ---------- състояние на графика
const st={k:days()[0],n:2,part:2,sel:null,view:'pick',filt:'all'};
{const f=first(ALL);if(f){st.k=f.k;st.part=f.s<24?0:f.s<34?1:2}}
const PART=[[14,24],[24,34],[34,46]];
// ---------- текстове
function texts(){t=TXT[lang];document.documentElement.lang=lang;document.title=t.title;$$('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  const nav=t.nav.map(([h,n])=>`<a href="${h}">${n}</a>`).join('');$('nav').innerHTML=nav;$('menu').innerHTML=nav+`<a href="#vaprosi">${t.fH}</a>`;$('menuB').setAttribute('aria-label',t.menu);$('logo').setAttribute('aria-label',t.home);
  $('lang').textContent=t.lang;$('lang').setAttribute('aria-label',t.langL);$('mail').textContent=t.mail;$('mail').href='mailto:'+t.mail;$('mineD').querySelector('.x').setAttribute('aria-label',t.close);
  $('filt').setAttribute('aria-label',t.filtL);$('filt').innerHTML=t.filt.map(([k,n])=>radio(k,n,k===st.filt)).join('');
  $('ex').innerHTML=t.ex.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('price').innerHTML=`<thead><tr>${t.cT.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${COURTS.map(c=>`<tr><th scope="row" class="${KC[c.c]}"><i></i>${t.names[c.id]}</th><td>${money(c.day)}</td><td>${money(c.eve)}</td></tr>`).join('')}</tbody>`;
  $('faq').innerHTML=t.faq.map(([q,a])=>`<details name="f"><summary>${q}${ic('i-plus')}</summary><p>${a}</p></details>`).join('');
  $('leg').innerHTML=`<span><i class="w"></i>${t.lFree}</span><span><i class="off"></i>${t.lBusy}</span><span><i class="no"></i>${t.lShort}</span>`;
  live();ctl();grid();tick();count()}
const radio=(v,n,on,x='')=>`<button role="radio" data-v="${v}" aria-checked="${on}" tabindex="${on?0:-1}"${x}>${n}</button>`;
// всичко, което зависи от свободните часове
function live(){const f=first(ALL);if(f){$('endP').textContent=t.endP(t.names[f.id],dayW(f.k),hh(f.s));$('endA').onclick=()=>take(f)}$('endA').hidden=!f;$('endP').hidden=!f;courts();
  const k0=days()[0];let n=0;for(const id of ALL)for(let s=EVE;s+2<=CLOSE;s++)if(fits(id,k0,s,2)){n++;s++}
  const e=first(ALL,2,EVE,[k0]),g=e||f;$('tH').textContent=e?t.tH(n):t.tH0;$('tP').textContent=g?e?t.tP(t.names[g.id],hh(g.s)):t.tP0(t.names[g.id],dayW(g.k),hh(g.s)):'';$('tB').firstChild.textContent=e?t.tB:t.tB0;$('tB').hidden=!g;$('tB').onclick=()=>take(g)}
function courts(){const L=COURTS.filter(c=>st.filt==='all'||c.kind===st.filt);$('courts').className='courts'+(L.length===1?' one':L.length<4?' few':'');
  $('courts').innerHTML=L.map(c=>{const f=first([c.id]);return`<article class="ct"><figure><img src="img/${c.id}.webp" alt="${t.alt[c.id]}" loading="lazy" width="1600" height="900"></figure><div class="t"><h3>${t.names[c.id]}</h3><p class="k">${t.about[c.id][0]}</p><p>${t.about[c.id][1]}</p><div class="b"><button class="cta" data-c="${c.id}" aria-label="${t.times}: ${t.names[c.id]}"><span>${t.times}</span></button><span>${t.from(c.day)}</span><span class="nx">${f?bl+t.next(dayW(f.k),hh(f.s)):t.full}</span></div></div></article>`}).join('')}
// ---------- график
function ctl(){$('days').setAttribute('aria-label',t.day);$('days').innerHTML=days().map((k,i)=>{const d=at(k);return`<button role="radio" data-v="${k}" aria-checked="${k===st.k}" tabindex="${k===st.k?0:-1}" aria-label="${d.toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'})}"><span>${i===0?t.today:d.toLocaleDateString(loc(),{weekday:'short'})}</span><b>${d.getDate()}</b></button>`}).join('');
  $('dur').setAttribute('aria-label',t.dur);$('dur').innerHTML=[2,3,4].map(n=>radio(n,`${n*30} ${t.min}`,n===st.n)).join('');$('part').setAttribute('aria-label',t.part);$('part').innerHTML=t.parts.map((n,i)=>radio(i,n,i===st.part)).join('')}
function grid(){const S=small.matches,[A,B]=S?PART[st.part]:[OPEN,CLOSE],k=st.k,p=[];$('grid').setAttribute('aria-label',`${t.gH} ${dayW(k)}`);
  for(let s=A;s<B;s+=2)p.push(`<span class="hr" aria-hidden="true" style="--s:${s-A}">${S?hh(s):s>>1}</span>`);
  let any=false;const cell=(cl,c,s,n,x='')=>`<span class="${cl}" style="--c:${c};--s:${s-A};--n:${n}">${x}</span>`;
  COURTS.forEach((c,i)=>{p.push(`<span class="nm" style="--c:${i}">${t.names[c.id]}</span><span class="lane ${KC[c.c]}" style="--c:${i}"></span>`);
    for(let s=A;s<B;){const m=own(c.id,k,s);if(m){let e=s;while(e<B&&own(c.id,k,e)===m)e++;p.push(cell('me',i,s,e-s,S?t.mineS:t.mineB));s=e;continue}
      if(!open(c.id,k,s)){let e=s;while(e<B&&!open(c.id,k,e)&&!own(c.id,k,e))e++;p.push(cell('off',i,s,e-s));s=e;continue}
      if(fits(c.id,k,s,st.n)){any=true;p.push(`<button class="sl" data-c="${i}" data-s="${s}" tabindex="-1" style="--c:${i};--s:${s-A}" aria-label="${t.names[c.id]}, ${hh(s)}–${hh(s+st.n)}, ${money(price(c.id,k,s,st.n))}"><i>${S?hh(s):s%2?'':s>>1}</i></button>`)}else p.push(cell('no',i,s,1));s++}});
  p.push('<span class="gh"></span>');const x=st.sel;if(x&&x.k===k&&x.s>=A&&x.s<B)p.push(`<span class="sel" style="--c:${ALL.indexOf(x.id)};--s:${x.s-A};--n:${Math.min(x.n,B-x.s)}">${S?`<span>${hh(x.s)}</span>`:hh(x.s)}</span>`);
  $('grid').style.setProperty('--R',B-A);$('grid').innerHTML=p.join('');st.any=any;const b=$('grid').querySelector(x?`.sl[data-c="${ALL.indexOf(x.id)}"][data-s="${x.s}"]`:'.sl')||$('grid').querySelector('.sl');if(b)b.tabIndex=0}
function ghost(b){const g=$('grid').querySelector('.gh');if(!g)return;if(!b)return g.classList.remove('on');const A=small.matches?PART[st.part][0]:OPEN;g.style.cssText=`--c:${b.dataset.c};--s:${b.dataset.s-A};--n:${st.n}`;g.classList.add('on')}
if(matchMedia('(hover:hover)').matches)$('grid').addEventListener('pointerover',e=>ghost(e.target.closest('.sl')));$('grid').addEventListener('pointerleave',()=>ghost());
$('grid').addEventListener('focusin',e=>{const b=e.target.closest('.sl');if(b?.matches(':focus-visible'))ghost(b)});
$('grid').addEventListener('keydown',e=>{const b=e.target.closest('.sl'),d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(!b||!d)return;e.preventDefault();const S=small.matches,[ds,dc]=S?[d[1],d[0]]:d,L=$$('.sl',$('grid')),c=+b.dataset.c,s=+b.dataset.s;
  const n=ds?L.filter(x=>+x.dataset.c===c&&Math.sign(x.dataset.s-s)===ds).sort((x,y)=>Math.abs(x.dataset.s-s)-Math.abs(y.dataset.s-s))[0]:L.filter(x=>Math.sign(x.dataset.c-c)===dc).sort((x,y)=>Math.abs(x.dataset.c-c)*99+Math.abs(x.dataset.s-s)-Math.abs(y.dataset.c-c)*99-Math.abs(y.dataset.s-s))[0];
  if(n){b.tabIndex=-1;n.tabIndex=0;n.focus()}});
// топката скача до избрания час
let ballAt=null;function hop(){const el=$('grid').querySelector('.sel');if(!el)return;const G=$('grid').getBoundingClientRect(),r=el.getBoundingClientRect(),x=r.left-G.left+r.width/2-15,y=r.top-G.top+r.height/2-15,from=ballAt||[x-120,y-190];ballAt=[x,y];if(calm)return;
  const b=document.createElementNS('http://www.w3.org/2000/svg','svg');b.setAttribute('class','fly');b.innerHTML='<use href="#ball"/>';b.style.cssText='--s:0;--c:0';$('grid').append(b);const h=Math.min(150,60+Math.hypot(x-from[0],y-from[1])*.22),K=[];for(let i=0;i<=16;i++){const q=i/16;K.push({transform:`translate(${from[0]+(x-from[0])*q}px,${from[1]+(y-from[1])*q-4*h*q*(1-q)}px) rotate(${q*300}deg)`})}
  el.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(.6)',opacity:0,offset:.62},{transform:'scale(1.07,.9)',opacity:1,offset:.8},{transform:'none'}],{duration:520,easing:'ease-out'});b.animate(K,{duration:330,easing:'linear'}).finished.finally(()=>b.remove())}
$('grid').onclick=e=>{const b=e.target.closest('.sl');if(!b)return;const kb=!e.detail;st.sel={id:ALL[b.dataset.c],k:st.k,s:+b.dataset.s,n:st.n};st.view='pick';grid();hop();tick();if(kb)$('grid').querySelector('.sl[tabindex="0"]')?.focus()};
function radios(el,fn){const pick=b=>{$$('[role=radio]',el).forEach(x=>{const on=x===b;x.setAttribute('aria-checked',on);x.tabIndex=on?0:-1});fn(b.dataset.v)};el.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(b)pick(b)});
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=$$('[role=radio]',el),n=L[(L.indexOf(document.activeElement)+d+L.length)%L.length];pick(n);n.focus()})}
const drop=()=>{if(st.sel&&(st.sel.k!==st.k||st.sel.n!==st.n)){st.sel=null;ballAt=null}if(st.view==='ok')st.view='pick'};
radios($('days'),v=>{st.k=v;drop();grid();tick()});radios($('dur'),v=>{const o=st.sel;st.n=+v;drop();if(o&&fits(o.id,o.k,o.s,st.n))st.sel={...o,n:st.n};grid();tick()});radios($('part'),v=>{st.part=+v;grid()});radios($('filt'),v=>{st.filt=v;const f=()=>courts();document.startViewTransition&&!calm?(x=>{x.ready.catch(()=>{});x.finished.catch(()=>{})})(document.startViewTransition(f)):f()});
// ---------- резервация
let form={name:'',phone:''};
function tick(focus){const E=$('tick'),x=st.sel;
  if(st.view==='ok'){const m=mine.at(-1);E.innerHTML=`<div class="okr"><h3 tabindex="-1">${bl}${t.okH}</h3><p class="w">${line(m)}<br>${t.okP(m.id)}</p><div class="row"><button class="cta" data-my><span>${t.okB}</span></button><button class="ghost" data-new>${t.okN}</button></div></div>`;if(focus)E.querySelector('h3').focus();return}
  if(!x){E.innerHTML=st.any?`<p class="none">${t.none}</p><p class="w">${t.noneP}</p>`:`<p class="none">${t.nofree}</p>`;return}
  E.innerHTML=`<form novalidate><div><h3>${t.sumC(t.names[x.id])}</h3><p class="w">${dayW(x.k)}, ${hh(x.s)}–${hh(x.s+x.n)}</p><p class="p">${t.total}: ${money(price(x.id,x.k,x.s,x.n))}</p></div><div class="fs"><label>${t.name}<input name="name" autocomplete="name" enterkeyhint="next" value="${esc(form.name)}"><em id="e1" role="alert"></em></label><label>${t.phone}<input name="phone" type="tel" autocomplete="tel" enterkeyhint="done" value="${esc(form.phone)}"><em id="e2" role="alert"></em></label><button class="cta"><span>${t.go}</span></button></div></form>`}
const line=m=>`${t.sumC(t.names[m.c])}, ${dayW(m.d)}, ${hh(m.s)}–${hh(m.s+m.n)}, ${money(m.p)}`;
$('tick').addEventListener('input',e=>{form[e.target.name]=e.target.value;if(e.target.getAttribute('aria-invalid')){e.target.removeAttribute('aria-invalid');e.target.nextElementSibling.textContent=''}});
$('tick').addEventListener('submit',e=>{e.preventDefault();const f=e.target,a=f.elements.name,b=f.elements.phone,bad=(i,m)=>{i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',i.nextElementSibling.id);i.nextElementSibling.textContent=m;return i};let w=null;
  if(b.value.replace(/\D/g,'').length<8)w=bad(b,t.phoneE);if(a.value.trim().length<2)w=bad(a,t.nameE);if(w)return w.focus();const x=st.sel;if(!fits(x.id,x.k,x.s,x.n)){st.sel=null;grid();$('tick').innerHTML=`<p class="none">${t.taken}</p>`;return}
  mine.push({id:'СБ-'+(1000+Math.random()*9000|0),c:x.id,d:x.k,s:x.s,n:x.n,p:price(x.id,x.k,x.s,x.n)});save();st.sel=null;ballAt=null;st.view='ok';grid();live();tick(true)});
$('tick').addEventListener('click',e=>{if(e.target.closest('[data-my]'))openMine();if(e.target.closest('[data-new]')){st.view='pick';tick();$('grid').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}});
function save(){store.set('mine',mine);count()}
const coming=()=>mine.filter(m=>+at(m.d)+(m.s+m.n)*18e5>Date.now()).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.s-b.s);
function count(){const n=coming().length;$('mineN').textContent=n;$('mineN').hidden=!n;$('mineB').setAttribute('aria-label',`${t.mine}: ${n}`)}
function take(f){Object.assign(st,{k:f.k,n:2,part:f.s<24?0:f.s<34?1:2,sel:{id:f.id,k:f.k,s:f.s,n:2},view:'pick'});ctl();grid();tick();go('grafik');setTimeout(()=>hop(),calm?0:650)}
$('courts').onclick=e=>{const b=e.target.closest('[data-c]');if(b)take({...first([b.dataset.c])})};
// ---------- моите резервации
let ask='',msg='';function openMine(){ask=msg='';list();$('mineD').showModal()}
function list(){const L=coming();$('mineL').innerHTML=`<h2 id="mH" tabindex="-1">${t.mH}</h2>${msg?`<p class="msg" role="status">${msg}</p>`:''}`+(L.length?L.map(m=>{const late=+at(m.d)+m.s*18e5-Date.now()<432e5;return`<div class="bk"><h3 class="${KC[court(m.c).c]}"><i></i>${t.sumC(t.names[m.c])}</h3><p>${dayW(m.d)}, ${hh(m.s)}–${hh(m.s+m.n)}</p><p>${m.id}, ${money(m.p)}</p>${late?`<p>${t.late}</p>`:`<div class="a">${ask===m.id?`<button class="d" data-yes="${m.id}">${t.sure}</button><button data-no>${t.keep}</button>`:`<button data-ask="${m.id}">${t.cancel}</button>`}</div>`}</div>`}).join(''):`<p>${t.mE}</p><button class="cta" data-pick><span>${t.mEb}</span></button>`)}
$('mineB').onclick=openMine;$('mineL').onclick=e=>{const c=s=>e.target.closest(s);let b;if(b=c('[data-ask]')){ask=b.dataset.ask;list();$('mineL').querySelector('[data-yes]').focus()}else if(c('[data-no]')){const i=ask;ask='';list();$('mineL').querySelector(`[data-ask="${i}"]`)?.focus()}else if(b=c('[data-yes]')){mine=mine.filter(m=>m.id!==b.dataset.yes);msg=t.gone;ask='';if(st.view==='ok')st.view='pick';save();grid();tick();live();list();$('mH').focus()}else if(c('[data-pick]')){$('mineD').close();go('grafik')}};
$('mineD').addEventListener('click',e=>{if(e.target===$('mineD')||e.target.closest('[data-x]'))$('mineD').close()});
const go=id=>$(id).scrollIntoView({behavior:calm?'auto':'smooth'});
$('menu').onclick=e=>{if(e.target.closest('a'))$('menu').hidePopover()};
$('lang').onclick=()=>{lang=lang==='bg'?'en':'bg';store.set('lang',lang);texts()};small.addEventListener('change',()=>{ballAt=null;grid()});
// ---------- филмът
const stage=$('stage'),vid=$('vid'),ral=$('ral'),film=$('film');let want=0,ralOk=false,busy=false,ready=false,url='';
if(calm)document.documentElement.classList.add('calm');
async function load(){const src=`video/film-${tall.matches?'tall':'wide'}.mp4?v=2`;if(src===url||calm)return;url=src;ready=ralOk=false;film.classList.remove('on','rally');ral.pause();try{const r=await fetch(src);if(!r.ok)throw r.status;const b=await r.blob();if(url!==src)return;vid.src=URL.createObjectURL(b)}catch{return}
  await new Promise(r=>vid.readyState>1?r():(vid.onloadeddata=r,vid.load()));await vid.play().then(()=>vid.pause()).catch(()=>{});ready=true;busy=false;last=-1;draw(true);film.classList.add('on');loadRally(src)}
// след края на филма играта продължава: вторият клип започва точно от следващия кадър и се върти без спиране
async function loadRally(src){try{const r=await fetch(src.replace('film-','loop-'));if(!r.ok)throw 0;const b=await r.blob();if(url!==src)return;ral.src=URL.createObjectURL(b);await new Promise(r=>ral.readyState>1?r():(ral.onloadeddata=r,ral.load()));await ral.play();ral.pause();ral.currentTime=READY;if(url!==src)return;ralOk=true;rally()}catch{}}
// краят на клипа е същата игра като края на филма: тръгва скрит там, изравнява се и поема точно в края
const LN=152/30,PRE=24/170,READY=(152-20)/30,off=()=>ral.currentTime>LN/2?ral.currentTime-LN:ral.currentTime;let atEnd=false,pre=false,seen=true,w0=0;
function park(){pre=false;setTimeout(()=>{if(!atEnd&&!pre){ral.pause();ral.playbackRate=1;ral.currentTime=READY}},220)}
function rally(){const w=want,up=w>w0;w0=w;if(!ralOk)return;const on=w>=.9985;
  if(on&&!atEnd){atEnd=true;const run=pre&&!ral.paused;pre=false;ral.playbackRate=1;if(run){const show=()=>{if(!atEnd)return;off()>-.04?film.classList.add('rally'):requestAnimationFrame(show)};show();return}
    ral.currentTime=0;if(seen)ral.play().then(()=>{const show=()=>{if(atEnd)film.classList.add('rally')};ral.requestVideoFrameCallback?ral.requestVideoFrameCallback(show):show()}).catch(()=>{atEnd=false})}
  else if(!on&&atEnd){atEnd=false;film.classList.remove('rally');park()}
  else if(!on&&!pre&&up&&w>1-PRE&&w<1-PRE*.4&&ral.paused){pre=true;ral.play().catch(()=>{pre=false})}
  else if(!on&&pre){if(!up&&w<1-PRE)park();else if(!ral.paused){const left=(1-w)*170/30,m=off();if(left>.05)ral.playbackRate=Math.min(1.8,Math.max(.5,-m/left))}}}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(!atEnd)return;if(!seen)ral.pause();else ral.play().then(()=>film.classList.add('rally')).catch(()=>{})}).observe(film);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&atEnd&&seen)ral.play().catch(()=>{})});
let last=-1;vid.addEventListener('seeked',()=>{busy=false;if(Math.abs(want-last)>.012)draw()});
function draw(force){if(!ready||busy&&!force)return;const T=clamp(want*vid.duration,.001,vid.duration-.02);if(!force&&Math.abs(want-last)<.0008)return;last=want;busy=true;vid.currentTime=T}
tall.addEventListener('change',load);
const place=()=>{if(!calm){const r=stage.getBoundingClientRect(),w=clamp(-r.top/(r.height-innerHeight));want=w;draw();rally();
    const h=1-sm(.02,.12,w),e=sm(.84,.98,w);$('hero').style.opacity=h;$('hero').style.visibility=h?'':'hidden';$('end').style.opacity=e;$('end').style.visibility=e>.02?'visible':'hidden';$('end').firstElementChild.style.transform=`translateY(${(1-e)*34}px)`}
  // лентата приема цвета на секцията под нея
  const s=[...$('main').children,document.querySelector('footer')].findLast(x=>x.getBoundingClientRect().top<=40),i=s?.id,bg={kortove:'#14503a',grafik:'#f3f6f1',ceni:'#f3f6f1',vecher:'#070d0b',vaprosi:'#14503a'}[i]||(s?.tagName==='FOOTER'?'#a4472a':'#070d0b'),H=$('top');H.classList.toggle('on',i!=='stage');H.style.setProperty('--hb',bg);H.style.setProperty('--hc',bg==='#f3f6f1'?'#0d1a15':'#f4f6f0');document.querySelector('.tint').style.background=bg};
addEventListener('scroll',place,{passive:true});addEventListener('resize',place);
// филмът тръгва плавно и накрая върви в истинската си скорост, за да се слее с подаването
const A=.1;steps(stage,{stops:[0,1],ms:170/30/(1-A/2)*1000,ease:k=>k<A?k*k/(2*A-A*A):(2*k-A)/(2-A)});
texts();place();load();setInterval(()=>{if(!document.hidden&&!$('mineD').open&&st.view!=='ok'){live();if(!st.sel&&!$('grid').contains(document.activeElement))grid()}},6e4);
window.__S={st,first,ALL,get mine(){return mine},seek:()=>[want,vid.currentTime,vid.duration,ready]};
