'use strict';
const Puzzle=(()=>{
const hues=['#58ebc5','#8ae46b','#ff9974','#82baff','#ffd269','#ee90de'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const letters='ABCD',count=m=>m.toString(2).split('1').length-1;
const link=q=>'https://www.genrank.com/ko-kr/q/'+encodeURIComponent(q.slug);
function pixel(w,paths){return '<svg aria-hidden="true" viewBox="0 0 '+w+' '+w+'" shape-rendering="crispEdges">'+paths.map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>'}
function bot(i,on){
 const c=hues[i],d='#15122d',l='#fff5f8';
 let ears=['M13 7V3h2v4M12 1h4v3h-4z','M4 10V3h3v2h2v4h10V5h2V3h3v7','M7 8V4h3V2h2v5h4V2h2v2h3v4','M1 9h5V6h3v5H6v6H3v-4H1zm26 0h-5V6h-3v5h3v6h3v-4h2z','M6 9V4h3v2h3V2h4v4h3V4h3v5','M6 9V6H4V3h4v2h2v3h8V5h2V3h4v3h-2v3'][i];
 let eyes=['M9 12h2v4H9zm8 0h2v4h-2z','M8 13h2v-1h2v3H8zm8-1h2v1h2v2h-4z','M8 12h4v4H8zm8 0h4v4h-4z','M8 13h2v-2h2v5h-2v-1H8zm8-2h2v2h2v2h-2v1h-2z','M8 12h3v4H8zm8 1h5v2h-5z','M8 13h1v-1h2v1h1v2H8zm8 0h1v-1h2v1h1v2h-4z'][i];
 return pixel(28,[[c,ears],[c,'M7 6h14v1h2v2h2v10h-2v2h-3v2h-1v3h-4v-3h-2v3H9v-3H8v-2H5v-2H3V9h2V7h2zM0 13h2v6H0zm26 0h2v6h-2z'],['#11143842','M3 17h22v2h-2v2h-3v2H8v-2H5v-2H3z'],['#ffffff99','M7 7h12v1H7zM5 9h2v2H5z'],[d,'M8 10h12v1h2v6h-2v2H8v-2H6v-6h2z'],[on?l:c,on?'M8 14h1v-2h2v1h1v2h-1v-1H9v1H8zm8 0h1v-2h2v1h1v2h-1v-1h-2v1h-1z':eyes],[l,'M12 16h4v1h-4z'],[on?l:d,'M12 20h4v1h-4z']])
}
function answer(q){
 const choices=[];
 q.cards.forEach((c,i)=>{
 if(q.mode==='solo'){if(count(c[1])===1)choices.push([i])}
 else for(let j=i+1;j<4;j++)if((c[1]|q.cards[j][1])===63)choices.push([i,j])
 });return choices
}
function validPack(pack) {
 if(pack?.source!=='api'||!Array.isArray(pack.boards)||pack.boards.length<5)return false;
 const strings=xs=>Array.isArray(xs)&&xs.every(x=>typeof x==='string');
 return pack.boards.every(q=>q && typeof q.week==='string' && /^20\d\d-\d\d-\d\d$/.test(q.week)
  && q.week===pack.boards[0].week && ['pair','solo'].includes(q.mode)
  && /^[a-z0-9-]+$/.test(q.slug) && [q.topic,q.slug,q.text].every(v=>typeof v==='string' && v.trim())
  && strings(q.ai)&&q.ai.length===6 && new Set(q.ai).size===6
  && Array.isArray(q.refs)&&q.refs.length===6&&q.refs.every(strings)
  && Array.isArray(q.cards)&&q.cards.length===4
  && q.cards.every(c=>Array.isArray(c)&&typeof c[0]==='string'&&c[0].trim()&&Number.isInteger(c[1])&&c[1]>0&&c[1]<63)
  && new Set(q.cards.map(c=>c[0])).size===4 && answer(q).length===1);
}
function resolvePack(primary,backup){
 if(validPack(primary))return {pack:primary,cached:false};
 if(validPack(backup))return {pack:backup,cached:true};
 return {pack:null,cached:false};
}
const short=n=>esc(n.replace('Google AI Overviews','구글 개요').replace('Naver AI Tab','네이버 탭').replace('Naver AI Briefing','AI 브리핑').replace(/^GPT-.*/, 'ChatGPT').replace('네이버 AI 브리핑','AI 브리핑').replace('네이버 브리핑','AI 브리핑').replace('네이버 AI탭','AI탭').replace('구글 AI 개요','AI 개요').replace(/^(ChatGPT|Claude|Gemini) .*/,'$1'));
// A service is counted once no matter how many of the chosen cards mention it.
function assess(q,pick){
 const [a=0,b=0]=pick.map(i=>q.cards[i][1]), mask=a|b;
 return {mask,total:count(mask),overlap:a&b,only:[a&~b,b&~a],missing:63^mask,
  win:q.mode==='pair'?mask===63:count(mask)===1};
}
function describe(q,bits){
 return q.ai.filter((_,i)=>bits&(1<<i)).map(short).join(' · ')||'없음';
}
function origin(q){
 return '<span>측정 주 '+esc(q.week.replaceAll('-','.'))+' 시작</span> · <a href="'+link(q)+'" target="_blank" rel="noopener">GenRank 질문 원문 ↗</a>';
}
function summary(q,pick){
 const r=assess(q,pick);
 const detail=q.mode==='pair'?
  '겹친 AI '+count(r.overlap)+'곳 · '+describe(q,r.overlap)+'<br>'+
  (r.win?pick.map((i,j)=>letters[i]+'만 언급한 곳은 '+describe(q,r.only[j])).join(' / '):'빠진 AI · '+describe(q,r.missing)):
  '언급한 AI · '+describe(q,r.mask);
 return '<b>'+pick.map(i=>letters[i]).join(' + ')+'　'+r.total+' / 6 · '+(r.win?'성공':'실패')+'</b><small>'+detail+'</small>';
}
return {hues,esc,letters,count,link,short,answer,validPack,resolvePack,bot,pixel,assess,describe,origin,summary};
})();
if(typeof module!=="undefined")module.exports=Puzzle;
