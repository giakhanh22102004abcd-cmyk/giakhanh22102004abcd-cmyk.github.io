'use strict';
/* The page of one project with its own address (scripts/pages): the film plays and the link can be copied. */
{
 const stage=document.querySelector('.film-stage');
 if(stage&&window.projectFilms)window.projectFilms.mount(stage);
 const share=document.querySelector('[data-share]'),status=document.querySelector('.share-status');
 share?.addEventListener('click',async()=>{
  const url=document.querySelector('link[rel=canonical]').href;
  try{await navigator.clipboard.writeText(url);status.textContent=tr('Đã sao chép liên kết.','Link copied.')}
  catch{status.textContent=url}
 });
}
