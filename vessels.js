/* Schematic cutaways for the educational panel, independent of the prediction model. */
(()=>{
 'use strict';
 function artery(rupture){
  const k=rupture?'tear':'clot';
  const use=id=>'url(#'+k+id+')';
  const cells=Array.from({length:10},(_,i)=>{
   const x=rupture?(i*32+8):i*13;
   const y=90+Math.round(12*Math.sin(i*1.9));
   const angle=Math.round(38*Math.sin(i*5.43));
   return `<g transform="translate(${x},${y})"><g class="drift" style="--lag:-${.42*i}s;--span:${rupture?35:13}px"><use href="#${k}red" transform="rotate(${angle}) scale(${.68+.26*Math.cos(i)})"/></g></g>`;
  }).join('');
  const barrier=Array.from({length:35},(_,i)=>{
   const angle=i*2.4,r=Math.sqrt(i/35);
   return `<use href="#${k}red" transform="translate(${169+27*Math.cos(angle)*r} ${90+20*Math.sin(angle)*r}) rotate(${i*15}) scale(.79)" opacity="${.55+.44*(i/35)}"/>`;
  }).join('');
  const breach=`<path d="M146 70Q164 59 158 48C147 32 166 17 183 23C202 9 241 28 235 47C231 60 211 66 192 60L187 72Z" fill="${use('pool')}"/>
    <path d="M143 71l9 -5 6 -13 4 6 6 -5M189 70l-7 -4 4 -9 -7 -5" stroke="#f98f85" stroke-width="3"/>
    <g class="leak"><use href="#${k}red" transform="translate(176 52) rotate(-64) scale(.65)"/>
    <use href="#${k}red" transform="translate(190 41) rotate(-21) scale(.82)"/>
    <use href="#${k}red" transform="translate(209 45) rotate(43) scale(.58)"/></g>`;
  return `<svg viewBox="0 0 330 152" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="${k}wall" x2="0" y2="1">
     <stop stop-color="#82343e"/><stop offset=".08" stop-color="#ffc4a6"/><stop offset=".25" stop-color="#cb6156"/><stop offset=".61" stop-color="#cf5b50"/><stop offset=".86" stop-color="#ffad82"/><stop offset="1" stop-color="#602b40"/>
    </linearGradient>
    <linearGradient id="${k}lumen" x2="0" y2="1">
     <stop stop-color="#380d21"/><stop offset=".43" stop-color="#951f2e"/><stop offset=".75" stop-color="#670e21"/><stop offset="1" stop-color="#390d21"/>
    </linearGradient>
    <radialGradient id="${k}body" cx=".44" cy=".45" r=".56">
     <stop stop-color="#7a1024"/><stop offset=".65" stop-color="#fc443b"/><stop offset=".86" stop-color="#cc1721"/><stop offset="1" stop-color="#91162a"/>
    </radialGradient>
    <radialGradient id="${k}pool"><stop stop-color="#de3134"/><stop offset="1" stop-color="#791426"/></radialGradient>
    <g id="${k}red">
     <ellipse rx="13" ry="7.5" cy="1.5" fill="#460717"/><ellipse rx="13" ry="7" fill="${use('body')}"/>
     <path d="M-10 -3Q-6 -6 2 -5" stroke="#ff9582" stroke-width="1.45" opacity=".82"/>
    </g>
   </defs>
   <g transform="rotate(-7 165 88)">
    <rect x="-18" y="53" width="367" height="74" fill="${use('wall')}"/>
    <rect x="-18" y="66" width="367" height="48" fill="${use('lumen')}"/>
    <path d="M-18 66H348M-18 114H348" stroke="#fbb693" stroke-width="2" opacity=".75"/>
    <path d="M-18 61H348M-18 121H348" stroke="#ad3540" stroke-width="3" opacity=".5"/>
    ${rupture?breach:'<rect x="169" width="185" y="67" height="46" fill="#15192d" opacity=".69"/>'}
    ${cells}
    ${rupture?'':`<ellipse cx="169" cy="90" rx="30" ry="24" fill="#531627"/>${barrier}<path d="M151 68q-7 14 19 27l-14 17M162 67q34 23 16 46M147 105l45 -31M141 82l54 21" stroke="#ffc79f" stroke-width=".95" opacity=".46"/>`}
   </g>
  </svg>`;
 }
 window.showVessels=function(){
  openDialog(`<div class="medical">
   <p class="overline">Kiến thức y khoa · Minh họa</p>
   <h2 id="panel-title">Hai thể đột quỵ não</h2>
   <div class="vessel-pair">
    <figure>${artery(false)}<figcaption><strong>Nhồi máu não</strong><p>Cục máu đông có thể làm tắc động mạch, khiến một vùng não không nhận đủ máu và oxy.</p></figcaption></figure>
    <figure>${artery(true)}<figcaption><strong>Xuất huyết não</strong><p>Khi mạch máu trong não bị vỡ, máu thoát ra ngoài mạch và có thể làm tổn thương mô não xung quanh.</p></figcaption></figure>
   </div>
   <p class="emergent">Nếu đột ngột méo miệng, yếu một bên người hoặc nói khó, hãy gọi cấp cứu ngay, kể cả khi các dấu hiệu đã hết.</p>
   <p class="credit">Tài liệu tham khảo · ${ext('https://bvdklangson.com.vn/y-hoc-thuong-thuc/dot-quy-nao-nguyen-nhan-dau-hieu-nhan-biet-va-cach-phong-benh.html','Bệnh viện Đa khoa tỉnh Lạng Sơn')} · ${ext('https://www.who.int/vietnam/news/fact-sheets/detail/stroke','WHO')}</p>
  </div>`);
 };
})();
