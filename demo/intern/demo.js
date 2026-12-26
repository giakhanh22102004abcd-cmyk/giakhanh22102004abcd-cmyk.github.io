/* Stands in for boot.js: the demo keeps what a visitor changes only until the page closes. */
(()=>{const kept={};window.TTS_DEMO=true;window.TTS_HOST='web';document.documentElement.classList.add('host-web');
window.TTSStore={getItem:k=>Object.hasOwn(kept,k)?kept[k]:null,setItem:(k,v)=>{kept[k]=String(v)},removeItem:k=>{delete kept[k]}}})();
/* The sample interns are invented, so a tap on a number or an address must not reach a stranger. */
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="tel:"],a[href^="mailto:"]');if(!a)return;e.preventDefault();
let note=document.querySelector('#gk-sample');if(!note){note=document.createElement('p');note.id='gk-sample';note.setAttribute('role','status');note.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;margin:0;width:max-content;max-width:calc(100% - 32px);padding:10px 16px;border-radius:10px;background:#06121c;color:#e8f1f2;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgb(0 0 0/.35)'}
(a.closest('dialog')||document.body).append(note);note.textContent='Thực tập sinh mẫu: số và email không có thật.';clearTimeout(note.timer);note.timer=setTimeout(()=>note.remove(),3200)},true);
