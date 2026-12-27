'use strict';
const url=document.querySelector('link[rel=canonical]').href;
const share=document.getElementById('share'),copy=document.getElementById('copy'),status=document.getElementById('share-status');
if(navigator.share){share.hidden=false;share.addEventListener('click',async()=>{try{await navigator.share({title:'Glasswing Pilgrim · First Light Field Atlas',url});}catch(e){if(e.name!=='AbortError')status.textContent='Sharing unavailable; use Copy link.';}});}
copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);status.textContent='Link copied.';}catch{status.textContent=url;}});
