// Estado JS
document.documentElement.classList.remove('no-js');

// Utils
const map    = (v,a1,a2,b1=0,b2=1)=>Math.min(Math.max((v-a1)/(a2-a1),0),1)*(b2-b1)+b1;
const smooth = t=>t*t*(3-2*t);
const easeOut= t=>t*(2-t);

// HERO elements
const hero = document.getElementById('hero');
const ph1  = hero.querySelector('.phrase--1');
const ph2  = hero.querySelector('.phrase--2');
const words= Array.from(hero.querySelectorAll('.word'));
const chars= [];
words.forEach(el=>{
  const txt = el.textContent; el.textContent='';
  [...txt].forEach(ch=>{
    const s=document.createElement('span');
    s.className='char'; s.textContent=ch;
    s.dataset.dx =(Math.random()*8-4).toFixed(2);
    s.dataset.rot=(Math.random()*2-1).toFixed(2);
    el.appendChild(s); chars.push(s);
  });
});

// Progress en el hero (0→1)
function progress(){
  const total = hero.scrollHeight - innerHeight;
  const start = hero.offsetTop;
  const y = Math.min(Math.max(scrollY - start, 0), total);
  return total ? y/total : 0;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let ticking=false;
function onScroll(){ if(!ticking){ ticking=true; requestAnimationFrame(update); } }
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', onScroll);
addEventListener('DOMContentLoaded', onScroll);

function update(){
  const p = progress();

  if (reduceMotion){
    // Estados estáticos accesibles
    chars.forEach(s=>{ s.style.transform='none'; s.style.opacity='1'; });
    ph1.style.opacity='1'; ph1.style.transform='none';
    ph2.style.opacity='1'; ph2.style.transform='none';
  }else{
    // Título por letras
    const tTitle = map(p,0.00,0.62,0,1);
    chars.forEach((span,i)=>{
      const start=i*0.03, end=start+0.22;
      const lt=smooth(map(tTitle,start,end,0,1));
      const y=-26*lt, x=parseFloat(span.dataset.dx)*lt, r=parseFloat(span.dataset.rot)*lt;
      span.style.transform=`translate(${x}px, ${y}vh) rotate(${r}deg)`;
      span.style.opacity=1 - easeOut(lt);
    });
    // Frases
    const p1=smooth(map(p,0.64,0.84,0,1));
    ph1.style.opacity=p1; ph1.style.transform=`translate3d(0, ${map(1-p1,0,1,0,18)}px, 0)`;
    const p2=smooth(map(p,0.84,0.98,0,1));
    ph2.style.opacity=p2; ph2.style.transform=`translate3d(0, ${map(1-p2,0,1,0,18)}px, 0)`;
  }

  // Fondo del hero: pan + parallax + zoom sutil
  const poster = document.getElementById('heroPoster');
  if (poster){
    const q = smooth(p);
    const pan = Math.round(q*95);           // 0 → 95%
    const zoom = 1 + q*0.06;                // hasta +6%
    const parY = -(q*14);                   // -14px
    const parX = Math.sin(q*Math.PI)*6;     // ±6px
    poster.style.setProperty('--hero-pan', pan+'%');
    poster.style.setProperty('--hero-zoom', zoom.toFixed(3));
    poster.style.setProperty('--hero-parallax-y', parY.toFixed(1)+'px');
    poster.style.setProperty('--hero-parallax-x', parX.toFixed(1)+'px');
  }

  ticking=false;
}

// Navbar: elevación glass
const header = document.querySelector('.hdr.glass');
function setNavElevation(){ header && header.classList.toggle('is-scrolled', window.scrollY>8); }
document.addEventListener('scroll', setNavElevation, {passive:true});
document.addEventListener('DOMContentLoaded', setNavElevation);

// Figures: soporte táctil/click
document.querySelectorAll('.portrait').forEach(card=>{
  const prefersHover = window.matchMedia('(hover:hover)').matches;
  function toggle(){ if(!prefersHover) card.classList.toggle('reveal'); }
  card.addEventListener('click', toggle);
  card.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
});

// Artwork: slideshow rápido (pausa en hover/focus)
(function(){
  const frame=document.getElementById('artFrame'); if(!frame) return;
  const slides=[...frame.querySelectorAll('.slide')];
  let i=0, timer=null;
  const TICK=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--tick-ms'))||300;
  function show(n){ slides[i].classList.remove('show'); i=(n+slides.length)%slides.length; slides[i].classList.add('show'); }
  function next(){ show(i+1); }
  function start(){ if(!timer) timer=setInterval(next,TICK); }
  function stop(){ clearInterval(timer); timer=null; }
  start(); frame.addEventListener('mouseenter',stop); frame.addEventListener('mouseleave',start);
  frame.addEventListener('focusin',stop); frame.addEventListener('focusout',start);
  frame.addEventListener('keydown',e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); timer?stop():start(); } });
})();

// Today: doble marquee (loop perfecto)
(function(){
  const root=document.getElementById('tickerToday'); if(!root) return;
  const rows=root.querySelectorAll('.ticker__row');

  function buildRow(row){
    const track=row.querySelector('.ticker__track');
    const unit=track.querySelector('.tick');
    track.querySelectorAll('.tick:not(:first-child)').forEach(n=>n.remove());
    const gap=parseFloat(getComputedStyle(unit).marginRight)||0;
    const ghost=unit.cloneNode(true); ghost.style.position='absolute'; ghost.style.visibility='hidden';
    track.appendChild(ghost);
    const unitW=Math.round(ghost.getBoundingClientRect().width); ghost.remove();
    const singleWidth=unitW+gap;
    track.appendChild(unit.cloneNode(true));
    const PX_PER_SEC=130; const duration=singleWidth/PX_PER_SEC;
    track.style.setProperty('--marquee-w', singleWidth+'px');
    track.style.setProperty('--ticker-duration', duration+'s');
  }
  function buildAll(){ rows.forEach(buildRow); }
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(buildAll); }
  else{ window.addEventListener('load', buildAll); }
  window.addEventListener('resize', buildAll);
})();
