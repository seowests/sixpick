'use strict';
(()=>{
 if(!document.querySelector("#question"))return;
 const {assess,summary,letters}=Puzzle;
 const q=JSON.parse(document.querySelector('#question').textContent);
 const buttons=Array.from(document.querySelectorAll('[data-card]'));
 const lamps=document.querySelectorAll('.practice .lamp');
 const output=document.querySelector('#outcome');
 const need=q.mode==='pair'?2:1;
 let selected=[];
 function choose(next){
  selected=next;
  buttons.forEach((el,i)=>{
   el.classList.toggle('active',next.includes(i));
   el.setAttribute('aria-pressed',String(next.includes(i)));
  });
  const r=assess(q,next);
  lamps.forEach((el,i)=>{
   const lit=!!(next.length && r.mask&(1<<i));
   el.classList.toggle('on',lit);
   el.classList.toggle('off',next.length>0&&!lit);
   el.querySelector('em').textContent=next.length?lit?'✓':'–':'';
  });
  output.className=next.length===need?(r.win?'win':'miss'):'';
  output.innerHTML=next.length===need?summary(q,next):next.length?
    '<b>'+letters[next[0]]+' 한 장으로 '+r.total+'곳</b>　한 장 더 골라 보세요.':'카드를 누르면 해당 AI가 켜져요.';
 }
 choose([]);
 buttons.forEach((el,i)=>{
  el.disabled=false;
  el.onclick=()=>choose(selected.includes(i)?selected.filter(j=>j!==i):[...selected,i].slice(-need));
 });
 document.querySelectorAll('[data-try]').forEach(el=>{
  el.disabled=false;
  el.onclick=()=>choose(el.dataset.try.split(',').map(Number));
 });
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const i=letters.indexOf(e.key.toUpperCase());
  if(i>=0)buttons[i]?.click();
 });
})();
