/* The bar above an app speaks the language of the page the visitor came from.
   --gk is the part of the bar that is still in the window, for a header that is fixed to its top. */
{const bar=document.querySelector('.gk-try'),set=()=>document.documentElement.style.setProperty('--gk',Math.max(0,bar.offsetHeight-Math.max(0,scrollY))+'px');addEventListener('scroll',set,{passive:true});addEventListener('resize',set);addEventListener('load',set);set()}
if(/[?&]lang=en/.test(location.search)){const q=n=>document.querySelector('[data-gk="'+n+'"]');q('back').textContent='← Đặng Gia Khánh’s site';q('back').href=q('back').getAttribute('href').replace('index.html','index.html?lang=en');q('what').textContent=q('what').dataset.en;q('code').textContent='Source code'}
