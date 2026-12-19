(()=>{
const SRC=document.currentScript&&document.currentScript.src,BASE=SRC?SRC.replace(/js\/main\.js.*$/,''):'';const NE=(()=>{try{return localStorage.n4lang==='ne'}catch(e){return false}})(),LOW=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2;if(LOW)document.documentElement.classList.add('low');
const d=document,top=d.querySelector('.top'),nav=d.querySelector('.top nav'),bu=d.querySelector('.burger'),rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
bu?.addEventListener('click',()=>{const o=nav.classList.toggle('open');bu.setAttribute('aria-expanded',o);bu.textContent=o?'Close':'Menu';d.body.style.overflow=o?'hidden':''});
nav?.addEventListener('click',e=>{if(e.target.closest('a')&&nav.classList.contains('open'))bu.click()});
// scroll: header state + parallax (one rAF per frame, transform only)
const pk=[...d.querySelectorAll('.peaks svg')];let tk=false;
const on=()=>{const y=scrollY;top?.classList.toggle('stuck',y>30);if(!rm&&y<innerHeight*1.2)pk.forEach((s,i)=>s.style.transform=`translate3d(0,${y*(.08+i*.12)}px,0)`);tk=false};
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(on)}},{passive:true});on();
// reveal on scroll, staggered, also for items rendered later from Firestore
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08}):null;
const scan=()=>d.querySelectorAll('main :is(.card,h2,.prose>*,.form,.filters,.cta,.empty,.tabs):not(.rv)').forEach(el=>{if(!io||el.closest('.hero'))return;el.style.setProperty('--i',Math.min([...el.parentNode.children].indexOf(el),6));el.classList.add('rv');io.observe(el)});
scan();let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,60)}).observe(d.querySelector('main'),{childList:true,subtree:true});
// pointer effects (fine pointers only)
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!rm&&!LOW){
 d.addEventListener('pointermove',e=>{const c=e.target.closest?.('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}},{passive:true});
 const cr=d.querySelector('.cred');if(cr){cr.parentNode.addEventListener('pointermove',e=>{const r=cr.getBoundingClientRect();cr.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*14+'deg');cr.style.setProperty('--rx',(-(e.clientY-r.top)/r.height+.5)*14+'deg')});cr.parentNode.addEventListener('pointerleave',()=>{cr.style.setProperty('--rx','0deg');cr.style.setProperty('--ry','0deg')})}}
// theme toggle (dark by default, remembered)
// From Uiverse.io by MuhammadHasann - https://uiverse.io/MuhammadHasann/nasty-moth-15
// MIT License, Copyright (c) MuhammadHasann (Muhammad Hasan). Theme switch markup, adapted (tm- classes).
const rt=d.documentElement,SP=[[2,25,11],[1,100,18],[1,280,5],[2,200,3],[2,30,20],[2,300,9],[1,250,4],[2,210,8],[2,100,9],[1,15,13],[1,75,18],[2,65,6],[2,50,7],[1,320,5],[1,220,5],[1,215,2],[2,135,9],[2,45,4],[1,78,16],[1,89,19],[2,65,14],[2,97,1],[1,174,10],[1,236,5]];
const tmHTML=id=>`<div class="tm-cont"><input class="tm-input" id="${id}" type="checkbox" aria-label="Light theme"><label class="tm-label" for="${id}"><div class="tm-icon">${SP.map(([w,g,u])=>`<span class="tm-sparkle" style="--width:${w};--deg:${g};--duration:${u}"></span>`).join('')}<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 30 30" class="tm-svg" aria-hidden="true"><path d="M0.96233 28.61C1.36043 29.0081 1.96007 29.1255 2.47555 28.8971L10.4256 25.3552C13.2236 24.11 16.4254 24.1425 19.2107 25.4401L27.4152 29.2747C27.476 29.3044 27.5418 29.3023 27.6047 29.32C27.6563 29.3348 27.7079 29.3497 27.761 29.3574C27.843 29.3687 27.9194 29.3758 28 29.3688C28.1273 29.3617 28.2531 29.3405 28.3726 29.2945C28.4447 29.262 28.5162 29.2287 28.5749 29.1842C28.6399 29.1446 28.6993 29.0994 28.7509 29.0477L28.9008 28.8582C28.9468 28.7995 28.9793 28.7274 29.0112 28.656C29.0599 28.5322 29.0811 28.4036 29.0882 28.2734C29.0939 28.1957 29.0868 28.1207 29.0769 28.0415C29.0705 27.9955 29.0585 27.9524 29.0472 27.9072C29.0295 27.8343 29.0302 27.7601 28.9984 27.6901L25.1638 19.4855C23.8592 16.7073 23.8273 13.5048 25.0726 10.7068L28.6145 2.75679C28.8429 2.24131 28.7318 1.63531 28.3337 1.2372C27.9165 0.820011 27.271 0.721743 26.7491 0.9961L19.8357 4.59596C16.8418 6.15442 13.2879 6.18696 10.2615 4.70062L1.80308 0.520214C1.7055 0.474959 1.60722 0.441742 1.50964 0.421943C1.44459 0.409215 1.37882 0.395769 1.3074 0.402133C1.14406 0.395769 0.981436 0.428275 0.818095 0.499692C0.77284 0.519491 0.719805 0.545671 0.67455 0.578198C0.596061 0.617088 0.524653 0.675786 0.4596 0.74084C0.394546 0.805894 0.335843 0.877306 0.296245 0.956502C0.263718 1.00176 0.237561 1.05477 0.217762 1.10003C0.152708 1.24286 0.126545 1.40058 0.120181 1.54978C0.120181 1.61483 0.126527 1.6735 0.132891 1.73219C0.15269 1.85664 0.178881 1.97332 0.237571 2.08434L4.41798 10.5427C5.91139 13.5621 5.8725 17.1238 4.3204 20.1099L0.720514 27.0233C0.440499 27.5536 0.545137 28.1928 0.96233 28.61Z"></path></svg></div></label></div>`;
const setT=t=>{rt.dataset.theme=t;d.querySelectorAll('.tm-input').forEach(i=>i.checked=t==='light');try{localStorage.n4t=t}catch(e){}};
const tgw=d.createElement('div');tgw.className='tm-wrap tm-head';tgw.innerHTML=tmHTML('tm-h');nav&&top.insertBefore(tgw,bu||nav);
d.querySelectorAll('.tm-slot').forEach((s,i)=>s.innerHTML=tmHTML('tm-s'+i));
d.addEventListener('change',e=>{if(e.target.classList?.contains('tm-input'))setT(e.target.checked?'light':'dark')});setT(rt.dataset.theme||'dark');
// custom cursor: dot (instant), ring (eased), soft light (slow)
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!rm&&!LOW){
 rt.classList.add('cur');const mk=c=>{const e=d.createElement('div');e.className=c;e.setAttribute('aria-hidden','true');d.body.append(e);return e},G=mk('cg'),Rg=mk('cr'),D=mk('cd');
 let x=0,y=0,gx=0,gy=0,rx=0,ry=0,run=false;
 const f=()=>{gx+=(x-gx)*.07;gy+=(y-gy)*.07;rx+=(x-rx)*.22;ry+=(y-ry)*.22;
  G.style.transform=`translate3d(${gx}px,${gy}px,0)`;Rg.style.transform=`translate3d(${rx}px,${ry}px,0)`;D.style.transform=`translate3d(${x}px,${y}px,0)`;
  if(Math.abs(x-gx)+Math.abs(y-gy)>.3||Math.abs(x-rx)+Math.abs(y-ry)>.3)requestAnimationFrame(f);else run=false};
 addEventListener('pointermove',e=>{if(!rt.classList.contains('vis')){gx=rx=x=e.clientX;gy=ry=y=e.clientY;rt.classList.add('vis')}x=e.clientX;y=e.clientY;if(!run){run=true;requestAnimationFrame(f)}},{passive:true});
 d.addEventListener('pointerover',e=>Rg.classList.toggle('hov',!!e.target.closest?.('a,button,label,select,.card,[role=button]')));
 d.addEventListener('pointerdown',()=>Rg.classList.add('dn'));d.addEventListener('pointerup',()=>Rg.classList.remove('dn'));
 d.documentElement.addEventListener('pointerleave',()=>rt.classList.remove('vis'));}
// ---- v5 ----
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
// 1) entry loader: text reveal + text morph, then curtain split (once per session)
const pre=d.getElementById('pre');
if(pre)(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>pre.querySelector(s),pm=q('#pm'),pn=q('#pn'),pg=q('.prg'),C=2*Math.PI*54;let skip=false;
 pg.style.strokeDasharray=C;const P=v=>{pg.style.strokeDashoffset=C*(1-v);pn.textContent=Math.round(v*100)};P(0);
 q('.pskip').onclick=()=>skip=true;addEventListener('keydown',e=>{if(e.key==='Escape')skip=true});
 await Promise.race([d.fonts.ready,sl(800)]);pre.classList.add('go');
 const W=['Excellence','Leadership','Unity','Opportunity','Contribution'],G='ABCDEFGHKLMNOPRSTUVXYZ#%&@';
 const morph=(a,b,dur)=>new Promise(res=>{const t0=performance.now(),n=Math.max(a.length,b.length);const f=t=>{const k=Math.min(1,(t-t0)/dur);let o='';for(let i=0;i<n;i++){const r=i/n;o+=k>=.2+r*.8?(b[i]||''):k<r*.25?(a[i]||''):G[Math.random()*G.length|0]}pm.textContent=o;if(k<1&&!skip)requestAnimationFrame(f);else{pm.textContent=b;res()}};f(t0)});
 let cur='';for(let i=0;i<W.length&&!skip;i++){const b=W[i].toUpperCase();await morph(cur,b,300);cur=b;P((i+1)/W.length*.92);await sl(skip?0:90)}
 P(1);pre.classList.add('fin');await sl(skip?150:1100);pre.classList.add('open');await sl(skip?400:950);
 pre.remove();rt.classList.remove('ld');try{sessionStorage.n4l=1}catch(e){}dispatchEvent(new Event('n4ready'))})();
// 2) glass indicator that slides between nav items, even across page loads
if(nav&&matchMedia('(min-width:1361px)').matches){const gl=d.createElement('i');gl.className='gl';nav.prepend(gl);
 const ls=[...nav.querySelectorAll('a:not(.btn)')],here=ls.find(a=>a.pathname===location.pathname);here?.setAttribute('aria-current','page');
 const pos=a=>({x:a.offsetLeft-8,w:a.offsetWidth+16}),put=(p,o)=>{gl.style.transform=`translate3d(${p.x}px,0,0)`;gl.style.width=p.w+'px';gl.style.opacity=o};
 const go=(from,to,o)=>{gl.style.transition='none';put(from,from===to?o:1-o);gl.offsetWidth;gl.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>put(to,o)))};
 d.fonts.ready.then(()=>{let pv=null;try{pv=JSON.parse(sessionStorage.n4g||'null')}catch(e){}
  if(here){const p=pos(here);gl.style.transition='none';put(pv||p,pv?1:0);gl.offsetWidth;gl.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>put(p,1)));try{sessionStorage.n4g=JSON.stringify(p)}catch(e){}}
  else{if(pv){gl.style.transition='none';put(pv,1);gl.offsetWidth;gl.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>put(pv,0)))}try{sessionStorage.removeItem('n4g')}catch(e){}}});
 ls.forEach(a=>{a.addEventListener('pointerenter',()=>put(pos(a),1));a.addEventListener('pointerleave',()=>here?put(pos(here),1):gl.style.opacity=0)})}
// 4) magnetic headline letters + magnetic buttons
const h1=d.querySelector('h1[data-mag]');
if(h1&&fine&&!rm&&!NE&&!LOW){h1.setAttribute('aria-label',h1.textContent.replace(/\s+/g,' ').trim());const cs=[];
 h1.querySelectorAll('.ln>span').forEach(sp=>{const t=sp.textContent;sp.textContent='';sp.setAttribute('aria-hidden','true');t.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){sp.append(' ');return}const ws=d.createElement('span');ws.className='mw';[...w].forEach(ch=>{const c=d.createElement('span');c.className='mc';c.textContent=ch;ws.append(c);cs.push({el:c,x:0,y:0,cx:0,cy:0})});sp.append(ws)})});
 h1.classList.add('split');let px=-9e3,py=-9e3,run=false;const R=170;
 const meas=()=>cs.forEach(o=>{const r=o.el.getBoundingClientRect();o.cx=r.left+r.width/2+scrollX-o.x;o.cy=r.top+r.height/2+scrollY-o.y});
 const tick=()=>{let busy=false;for(const o of cs){let tx=0,ty=0;const dx=px-o.cx,dy=py-o.cy,dd=Math.hypot(dx,dy);if(dd<R&&dd>.5){const k=(1-dd/R)**2*24;tx=dx/dd*k;ty=dy/dd*k}
  o.x+=(tx-o.x)*.15;o.y+=(ty-o.y)*.15;if(Math.abs(o.x)+Math.abs(o.y)>.05||tx||ty){o.el.style.translate=o.x.toFixed(2)+'px '+o.y.toFixed(2)+'px';busy=true}else if(o.el.style.translate){o.el.style.translate='';o.x=o.y=0}}
  run=busy;if(busy)requestAnimationFrame(tick)};
 const last=h1.querySelector('.ln:last-child>span');const done=()=>{h1.classList.add('ready');meas()};last.addEventListener('animationend',done,{once:true});
 addEventListener('resize',meas);d.fonts.ready.then(meas);
 addEventListener('pointermove',e=>{px=e.pageX;py=e.pageY;if(!run){run=true;requestAnimationFrame(tick)}},{passive:true});d.documentElement.addEventListener('pointerleave',()=>{px=py=-9e3});
 d.querySelectorAll('.hero .btn,.cta .btn').forEach(b=>{if(b.classList.contains('sm'))return;b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px'});b.addEventListener('pointerleave',()=>b.style.translate='')})}

// ---- v8: extra styles, language switch, footer links, Nepali translation, analytics ----
(function(){if(!d.querySelector('link[href$="extra.css"]')){var l=d.createElement('link');l.rel='stylesheet';l.href=BASE+'css/extra.css';d.head.appendChild(l)}
 var lb=d.createElement('button');lb.type='button';lb.className='langtgl';lb.textContent=NE?'English':'नेपाली';lb.setAttribute('aria-label',NE?'Switch to English':'नेपालीमा हेर्नुहोस्');lb.onclick=function(){try{localStorage.n4lang=NE?'en':'ne'}catch(e){}location.reload()};
 if(top)top.insertBefore(lb,top.querySelector('.tm-wrap')||bu||nav);
  [['js/i18n.js',NE],['js/analytics.js',true]].forEach(function(s){if(!s[1])return;var e=d.createElement('script');e.src=BASE+s[0];e.defer=true;d.body.appendChild(e)})})();
// ---- footer: rebuilt on every page so it stays consistent ----
 (function(){var ft=d.querySelector('footer');if(!ft)return;var B=BASE,y=new Date().getFullYear(),L=function(h,t){return '<li><a href="'+B+h+'">'+t+'</a></li>'};
  var WA='https://chat.whatsapp.com/IJvuAu55ATGChlGQSA0QRX?s=cl&p=a&iam=2',IC='<svg class="wai" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  ft.className='ft';ft.innerHTML='<div class="ft-in"><div class="ft-grid"><div class="ft-brand"><a class="ft-logo" href="'+B+'index.html" aria-label="N4GT home"><span class="lg"><img src="'+B+'assets/images/logo.png" alt="" width="34" height="29"></span><strong>N4GT</strong></a>'
  +'<p>Nepal Association of 4.0 GPA Holders and National Toppers.</p><p class="ft-tag">Excellence Beyond Grades. Leadership Beyond Limits.</p>'
  +'<div class="ft-btns"><a class="btn sm wa" href="'+WA+'" target="_blank" rel="noopener">'+IC+'Join WhatsApp</a><a class="btn sm ghost" href="'+B+'apply.html">Apply</a></div></div>'
  +'<nav aria-label="Association"><h4>Association</h4><ul>'+L('about.html','About')+L('leadership.html','Leadership')+L('departments.html','Departments')+L('national-network.html','Network')+L('faq.html','FAQ')+'</ul></nav>'
  +'<nav aria-label="Membership"><h4>Membership</h4><ul>'+L('membership.html','Membership')+L('apply.html','Apply')+L('track.html','Track application')+L('directory.html','Directory')+L('verify.html','Verify ID')+'</ul></nav>'
  +'<nav aria-label="Programmes"><h4>Programmes</h4><ul>'+L('initiatives.html','Initiatives')+L('events.html','Events')+L('summit.html','Summit')+L('news.html','News')+L('opportunities.html','Opportunities')+L('resources.html','Resources')+'</ul></nav>'
  +'<nav aria-label="Contact and legal"><h4>Contact</h4><ul>'+L('contact.html','Contact')+L('privacy-policy.html','Privacy')+L('terms.html','Terms')+'<li><a href="'+WA+'" target="_blank" rel="noopener">WhatsApp</a></li>'+L('portal/login.html','Portal')+'</ul></nav></div>'
  +'<div class="ft-bar"><p>&copy; '+y+' N4GT. N4GT is a proposed academic association and does not claim legal registration or government recognition.</p><button type="button" class="ft-top" aria-label="Back to top">&uarr;</button></div>'
  +'<div class="ft-word" aria-hidden="true">N4GT</div></div>';
  ft.querySelector('.ft-top').onclick=function(){scrollTo({top:0,behavior:rm?'auto':'smooth'})}})();
})();
