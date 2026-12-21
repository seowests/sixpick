'use strict';
const $=s=>document.querySelector(s),play=$('#play'),modal=$('#modal');
const hues=['#58ebc5','#8ae46b','#ff9974','#82baff','#ffd269','#ee90de'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const letters='ABCD',count=m=>m.toString(2).split('1').length-1;
const link=q=>'https://www.genrank.com/ko-kr/q/'+encodeURIComponent(q.slug);
const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
let audio=false,context,timer;
function sound(freq=480,delay=0){
 if(!audio||!window.AudioContext)return;
 context??=new AudioContext();let o=context.createOscillator(),g=context.createGain(),t=context.currentTime+delay;
 o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.21);o.connect(g).connect(context.destination);o.start(t);o.stop(t+.22)
}
function volume(){ $('#audio').innerHTML=icon('M3 9h4l5-4v14l-5-4H3z '+(audio?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 10l5 5m0-5-5 5'));$('#audio').ariaLabel=audio?'소리 끄기':'소리 켜기'}
$('#audio').onclick=()=>{audio=!audio;volume();sound()};volume();
function toast(s){clearTimeout(timer);$('#msg').textContent=s;timer=setTimeout(()=>$('#msg').textContent='',2100)}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const star=rng(321);
for(let i=0;i<111;i++){let a=document.createElement('i');a.className=i%7?'':'spark';a.style.cssText='left:'+star()*100+'%;top:'+star()*98+'%;opacity:'+(star()*.57+.12);$('#night').append(a)}
function pixel(w,paths){return '<svg aria-hidden="true" viewBox="0 0 '+w+' '+w+'" shape-rendering="crispEdges">'+paths.map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>'}
function bot(i,on){
 const c=hues[i],d='#15122d',l='#fff5f8';
 let ears=['M13 7V3h2v4M12 1h4v3h-4z','M4 10V3h3v2h2v4h10V5h2V3h3v7','M7 8V4h3V2h2v5h4V2h2v2h3v4','M1 9h5V6h3v5H6v6H3v-4H1zm26 0h-5V6h-3v5h3v6h3v-4h2z','M6 9V4h3v2h3V2h4v4h3V4h3v5','M6 9V6H4V3h4v2h2v3h8V5h2V3h4v3h-2v3'][i];
 let eyes=['M9 12h2v4H9zm8 0h2v4h-2z','M8 13h2v-1h2v3H8zm8-1h2v1h2v2h-4z','M8 12h4v4H8zm8 0h4v4h-4z','M8 13h2v-2h2v5h-2v-1H8zm8-2h2v2h2v2h-2v1h-2z','M8 12h3v4H8zm8 1h5v2h-5z','M8 13h1v-1h2v1h1v2H8zm8 0h1v-1h2v1h1v2h-4z'][i];
 return pixel(28,[[c,ears],[c,'M7 6h14v1h2v2h2v10h-2v2h-3v2h-1v3h-4v-3h-2v3H9v-3H8v-2H5v-2H3V9h2V7h2zM0 13h2v6H0zm26 0h2v6h-2z'],['#11143842','M3 17h22v2h-2v2h-3v2H8v-2H5v-2H3z'],['#ffffff99','M7 7h12v1H7zM5 9h2v2H5z'],[d,'M8 10h12v1h2v6h-2v2H8v-2H6v-6h2z'],[on?l:c,on?'M8 14h1v-2h2v1h1v2h-1v-1H9v1H8zm8 0h1v-2h2v1h1v2h-1v-1h-2v1h-1z':eyes],[l,'M12 16h4v1h-4z'],[on?l:d,'M12 20h4v1h-4z']])
}
function item(topic,i){
 const c=['#ff9bb5','#ff744d','#ffce61','#7ee1e4'][i],w='#fff3d4',d='#3c2443',g='#87dd76',y='#ffce60';
 if(topic==='PC 게임')return pixel(24,[[c,'M4 6h6v2h4V6h6v2h2v5h1v7h-4v-2h-2v-2H7v2H5v2H1v-7h1V8h2z'],[d,'M6 9h2v2h2v2H8v2H6v-2H4v-2h2z'],[w,'M16 11h2v2h-2zm3-2h2v2h-2zM4 7h5v1H4z']]);
 if(topic==='치킨')return pixel(24,[[w,'M3 17h3l5-6 3 3-6 5v3H4v-2H2v-3z'],[c,'M6 12h2V7h3V4h3V2h5v2h3v8h-2v3h-4v2H9v-2H6z'],[y,'M9 11h2V8h3V6h4v2h-3v2h-3v3H9z'],[d,'M16 12h2v2h-2z']]);
 if(['OTT','코딩 도구','자동화','영화'].includes(topic))return pixel(24,[[c,'M1 4h22v14H1zM10 18h4v2h4v1H6v-1h4z'],[d,'M3 6h18v10H3z'],[w,'M10 7h2v1h1v1h2v1h2v2h-2v1h-2v1h-1v1h-2z']]);
 return pixel(24,[[w,'M5 11V9h2V8h10v1h2v2h3v2H2v-2zM13 7V5h2V4h2V3h2V2h3v2h-2v1h-2v1h-2v1z'],[y,'M4 10h3V9h3V8h4v3H4zm6-5h2v3h-2zm-3-3h2v3H7z'],[g,'M15 7h3v3h-3zm-6 3h3v2H9z'],[c,'M1 12h22v2h-2v3h-2v2h-3v2H8v-2H5v-2H3v-3H1z'],['#29193960','M3 14h18v1H3zm14 1h4v2h-2v2h-3v2H8v-2h6v-2h3z'],[w,'M6 16h2v2H6zm3 1h2v2H9zM4 12h8v1H4z']])
}
function popup(title,body){
 modal.innerHTML='<div class="dialoghead"><h2 id="mt">'+title+'</h2><button class="close" aria-label="닫기">×</button></div>'+body+'<button class="primary" id="ok">확인</button>';
 modal.querySelectorAll('button').forEach(b=>b.onclick=()=>modal.close());modal.showModal()
}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
$('#help').onclick=()=>popup('게임 방법','<p>GenRank.com이 한국어로 같은 질문을 던진 AI 서비스 여섯 곳의 답변으로 만든 퍼즐입니다. 각 답변에서 처음 등장한 이름을 최대 10개까지 사용합니다.</p><p><b>ALL KILL · 두 장</b><br>선택한 두 카드 중 하나라도 언급한 AI가 켜집니다. 여섯 곳을 모두 켜세요.</p><p><b>ONLY ONE · 한 장</b><br>단 한 곳만 언급한 카드를 찾으세요.</p><p>문제마다 로봇 하나를 눌러 그 AI가 언급한 카드를 무료로 확인할 수 있어요. 한 번 고르면 바꿀 수 없습니다.</p><p>한 번에 맞히면 20점, 힌트를 쓰면 10점입니다. 결과에서 어떤 AI가 무엇을 언급했는지 확인하세요. A~D와 Enter 키로도 플레이할 수 있어요.</p><p>AI의 언급 여부만 집계합니다. 품질이나 판매 순위를 뜻하지 않아요.</p>');
function answer(q){
 const choices=[];
 q.cards.forEach((c,i)=>{
 if(q.mode==='solo'){if(count(c[1])===1)choices.push([i])}
 else for(let j=i+1;j<4;j++)if((c[1]|q.cards[j][1])===63)choices.push([i,j])
 });return choices
}
function shuffle(arr,r){arr=arr.slice();for(let i=arr.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[arr[j],arr[i]]=[arr[i],arr[j]]}return arr}
const date=new Date(Date.now()+32400000).toISOString().slice(0,10);
const query=new URLSearchParams(location.search);
const d=query.get('day')||'';
const day=/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=date?d:date;
const seed=Number(day.replaceAll('-',''));
const target=query.has('beat')&&/^(?:0|[1-9]0|100)$/.test(query.get('beat'))?Number(query.get('beat')):null;
let data,bank=[];
function validPack(pack) {
 if(pack?.source!=='api'||!Array.isArray(pack.boards)||pack.boards.length<5)return false;
 const strings=xs=>Array.isArray(xs)&&xs.every(x=>typeof x==='string');
 return pack.boards.every(q=>q && typeof q.week==='string' && /^20\d\d-\d\d-\d\d$/.test(q.week)
  && q.week===pack.boards[0].week && ['pair','solo'].includes(q.mode)
  && [q.topic,q.slug,q.text].every(v=>typeof v==='string' && v.trim())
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
function historyKey(dayKey){return 'sixpick:'+dayKey+':'+bank[0].week}
function bestFor(dayKey){
 try{
  const v=localStorage.getItem(historyKey(dayKey));
  return v!==null && /^(?:0|[1-9]0|100)$/.test(v)?Number(v):null;
 }catch{return null}
}
function showRecord(){
 const dates=Array.from({length:7},(_,i)=>new Date(Date.parse(date)-86400000*i).toISOString().slice(0,10));
 const played=dates.filter(k=>bestFor(k)!==null);
 popup('최근 7일 기록','<p>이 기기에서 <b>'+played.length+'일</b> 도전했어요. 같은 날의 문제를 열어 친구와 다시 겨뤄 보세요.</p><div class="archives">'+dates.map((k,i)=>{
  const v=bestFor(k);
  return '<div class="row"><b>'+(i===0?'오늘':k.slice(5).replace('-','.'))+'</b><span>'+(v===null?'미도전':v+'점')+'</span><a href="?day='+k+'">'+(v===null?'도전하기':'다시 풀기')+'</a></div>'
 }).join('')+'</div><p>날짜를 바꾸면 진행 중인 판은 초기화됩니다. 자유 연습은 기록에 포함되지 않아요.</p>')
}
function dailyLabel(){
 const previous=bestFor(day);
 $('#invite').textContent=practice?'자유 연습 · 점수는 기록되지 않아요':target!==null?'친구의 '+target+'점에 도전하세요!':day!==date?day+'의 다섯 문제 다시 풀기':'점심시간, 친구와 같은 다섯 문제로 한 판!';
 $('#schedule').textContent=practice?'다섯 문제로 연습할 수 있어요.':(previous!==null?'최고 '+previous+'점 · ':'')+'매일 자정에 문제 조합이 바뀌어요.';
}
function explain(q,sol){
 if(q.mode==='solo'){
  const [n,v]=q.cards[sol[0]];
  return '<b>'+short(q.ai[Math.log2(v)])+' 한 곳만</b> '+esc(n)+' 카드를 언급했어요.';
 }
 const a=q.cards[sol[0]][1],b=q.cards[sol[1]][1];
 return '<b>'+letters[sol[0]]+' '+count(a)+'곳 + '+letters[sol[1]]+' '+count(b)+'곳 − 중복 '+count(a&b)+'곳 = '+count(a|b)+'곳</b><small>두 카드를 함께 언급한 AI는 한 번만 셉니다.</small>';
}
let peek=-1,round=0,deck,sel=[],scores=[],revealed=false,hint=false,practice=false,ending=false;
function start(free=false){
 let r=rng(free?Date.now():seed),pool=shuffle(bank,r);
 deck=[];practice=free;ending=false;scores=[];round=0;
 for(let i=0;i<5;i++){
  const type=i%2?'solo':'pair',distinct=b=>!deck.some(q=>q.slug===b.slug);
  const b=pool.find(b=>!i&&!free&&day==='2026-12-21'&&b.mode==='pair'&&b.topic==='매운 라면')||pool.find(b=>b.mode===type&&distinct(b))||pool.find(distinct)||pool.find(b=>b.mode===type)||pool[0];
  pool.splice(pool.indexOf(b),1);deck.push({...b,cards:shuffle(b.cards,r)})
 }
 dailyLabel();next()
}
function next(){peek=-1;sel=[];revealed=false;hint=false;render()}
const score=()=>scores.reduce((s,x)=>s+x,0);
const short=n=>esc(n.replace('Google AI Overviews','구글 개요').replace('Naver AI Tab','네이버 탭').replace('Naver AI Briefing','AI 브리핑').replace(/^GPT-.*/, 'ChatGPT').replace('네이버 AI 브리핑','AI 브리핑').replace('네이버 브리핑','AI 브리핑').replace('네이버 AI탭','AI탭').replace('구글 AI 개요','AI 개요').replace(/^(ChatGPT|Claude|Gemini) .*/,'$1'));
function crew(q,mask){
 return '<div class="crew">'+q.ai.map((n,i)=>{let on=!!(mask&1<<i);
 const tag=mask==null?'button':'div';
 return '<'+tag+(mask==null?' data-peek="'+i+'" aria-label="'+short(n)+' 선택 엿보기" '+(peek>=0?'disabled':''):'')+' class="lamp '+(mask==null?(peek===i?'on':''):on?'on':'off')+'" style="--t:'+hues[i]+';--lag:-'+(i*.4)+'s" title="'+esc(n)+'">'+bot(i,on)+'<div class="pad"></div><span>'+short(n)+(mask==null?'':on?' ✓':' –')+'</span></'+tag+'>'}).join('')+'</div>'
}
const foot=q=>'<footer><span>측정 주 '+esc(q.week.replaceAll('-','.'))+'</span>·<a href="'+link(q)+'" target="_blank" rel="noopener">출처: GenRank.com</a>·<span>'+(data.source==='api'?'API v2':'공개 예시판')+'</span></footer>';
function evidence(k){
 const q=deck[k],sol=answer(q)[0];
 popup('AI별 선택과 출처',foot(q)+'<div class="proof">'+explain(q,sol)+'</div><p>'+esc(q.text)+'<br><b>정답　'+sol.map(i=>letters[i]+' '+esc(q.cards[i][0])).join(' + ')+'</b></p><p>'+q.cards.map(([n],i)=>letters[i]+' '+esc(n)).join('　')+'</p>'+
 q.ai.map((n,i)=>'<div class="row"><div><b>'+esc(n)+'</b><small>'+esc(q.refs[i].join(' · ')||'표시할 출처 없음')+'</small></div><div class="mini">'+q.cards.map(([,m],j)=>'<i class="'+(m&1<<i?'hit':'')+'">'+(m&1<<i?letters[j]:'–')+'</i>').join('')+'</div></div>').join('')+
 '<p>각 답변의 앞 10개 이름 중 해당하는 카드와 인용 도메인 최대 2개를 표시합니다. 인용은 답변 전체에 해당합니다.</p>')
}
function render(){
 const q=deck[round],pair=q.mode==='pair',need=pair?2:1,sol=answer(q)[0],mask=sel.reduce((m,i)=>m|q.cards[i][1],0);
 const pass=pair?mask===63:count(mask)===1;
 const text=pair?'두 장을 골라 AI 여섯 곳을 모두 켜세요.':'딱 한 곳만 언급한 카드를 고르세요.';
 const clue=peek<0?'로봇 하나를 눌러 그 AI의 선택을 엿보세요.':short(q.ai[peek])+'의 카드　'+(q.cards.map((c,i)=>c[1]&1<<peek?letters[i]:'').filter(Boolean).join(' · ')||'해당 없음');
 const hintText=pair?'힌트 · '+letters[sol[0]]+' 카드는 정답에 포함돼요.':'힌트 · '+short(q.ai[Math.log2(q.cards[sol[0]][1])])+'만 언급했어요.';
 play.innerHTML='<div class="meta"><div class="line"><strong>'+(practice?'FREE':day===date?'DAILY':'REPLAY')+'</strong><b>0'+(round+1)+' / 05</b><div class="bar">'+deck.map((_,i)=>'<i class="'+(i<round?'done':i===round?'now':'')+'"></i>').join('')+'</div></div><div class="line">SCORE <b>'+String(score()).padStart(3,'0')+'</b></div></div>'+
 '<div class="stage">'+crew(q,revealed?mask:null)+'<div class="clue" aria-live="polite">'+(revealed?'불이 켜진 AI가 선택한 카드를 언급했어요.':clue)+'</div></div><div class="mode">'+(revealed?(pass?'PERFECT　+'+scores[round]+'점':'MISS　'+count(mask)+' / 6'):(pair?'ALL KILL':'ONLY ONE')+'　·　'+esc(q.topic))+'</div>'+
 '<h1>'+(revealed?(pass?pair?'여섯 곳 모두 켰어요!':'딱 한 곳만 찾았어요!':'아쉬워요! 정답을 확인해 보세요'):esc(q.text))+'</h1><p aria-live="polite">'+(revealed?'정답　<b>'+sol.map(i=>esc(q.cards[i][0])).join(' + ')+'</b>':hint?hintText:text)+'</p>'+
 '<div class="grid">'+q.cards.map(([n,m],i)=>{
 const chosen=sel.includes(i),ok=revealed&&sol.includes(i);
 return '<button data-i="'+i+'" class="opt '+(ok?'good':chosen?revealed?'bad':'active':'')+'" aria-pressed="'+chosen+'" '+(revealed?'disabled':'')+'><span class="key">'+letters[i]+'</span>'+item(q.topic,i)+'<span>'+esc(n)+(revealed?'<small style="color:#c6bedf;display:block;font-size:14px;margin-top:3px">'+count(m)+'곳 언급</small>':'')+'</span><span class="tag">'+(chosen?'✓':ok?'★':'')+'</span></button>'}).join('')+'</div>'+
 (revealed?'<div class="brief">'+explain(q,sol)+'</div>':'')+
 '<div class="actions"><button class="alt" id="secondary" '+(!revealed&&hint?'disabled':'')+'>'+(revealed?'근거 보기':hint?'힌트 사용':'힌트')+'</button><button class="primary" id="go" '+(!revealed&&sel.length!==need?'disabled':'')+'>'+(revealed?(round===4?'최종 결과':'다음 문제'):sel.length===need?'선택 확인':'카드 '+(pair?'두':'한')+' 장 선택')+(!revealed?'<small>'+sel.length+' / '+need+'</small>':'')+'</button></div>'+foot(q);
 play.querySelectorAll('[data-peek]').forEach((b,i)=>b.onclick=()=>{if(peek<0&&!revealed){peek=i;sound(720);render()}});
 play.querySelectorAll('.opt').forEach((b,i)=>b.onclick=()=>{
  if(revealed)return;
  if(sel.includes(i))sel=sel.filter(j=>j!==i);else{if(sel.length===need)sel.shift();sel.push(i)}
  sound(350+90*i);render();play.querySelectorAll('.opt')[i].focus({preventScroll:true})
 });
 $('#secondary').onclick=()=>{if(revealed)evidence(round);else{hint=true;render();sound(300)}};
 $('#go').onclick=()=>{
  if(revealed){if(round===4){finish();return}round++;next();return}
  if(sel.length!==need)return;revealed=true;scores.push(pass?(hint?10:20):0);render();
  (pass?[490,620,740,980]:[310,220]).forEach((v,i)=>sound(v,i*.09))
 }
}
function finish(){
 ending=true;let best=score(),key='sixpick:'+day+':'+deck[0].week;
 let saved=false;
 if(!practice)try{best=Math.max(bestFor(day)||0,score());localStorage.setItem(key,best);saved=true}catch{}
 dailyLabel();
 const duel=target===null||practice?'':'<p class="high">친구 '+target+'점 · '+(score()===target?'무승부!':Math.abs(score()-target)+'점 차이로 '+(score()>target?'이겼어요!':'졌어요.'))+'</p>';
 play.innerHTML='<div class="end"><div class="mode">'+(practice?'FREE PLAY':'DAILY · '+day)+'</div><h1>'+score()+' / 100</h1><p>'+(practice?'연습 완료':saved?'이 기기 최고 기록 '+best+'점':'기록 저장 불가')+'　·　'+scores.filter(Boolean).length+'문제 성공</p>'+duel+crew(deck[0],63)+deck.map((q,i)=>'<div class="row"><b>0'+(i+1)+'　'+esc(q.topic)+'</b><span>'+scores[i]+'점</span><button data-review="'+i+'">해설</button></div>').join('')+'</div><div class="actions"><button class="alt" id="more">자유 연습</button><button class="primary" id="share">'+(practice?'데일리 도전':'친구에게 도전장 보내기')+'</button></div><button id="retry">같은 문제 다시 풀기</button>'+foot(deck[0]);
 play.querySelectorAll('[data-review]').forEach((b,i)=>b.onclick=()=>evidence(i));
 $('#retry').onclick=()=>{ending=false;round=0;scores=[];next()};$('#more').onclick=()=>start(true);
 $('#share').onclick=async()=>{
 if(practice){start();return}
 let url=new URL(location.href);url.search='?day='+day+'&beat='+score();
 const text='SIX PICK · '+day+'　'+score()+'점\n'+scores.map(s=>s===20?'🟩':s?'🟨':'⬛').join('')+'\n내 점수에 도전해 봐!\n출처: GenRank.com\n'+url;
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast('도전장을 복사했어요. 친구에게 붙여넣어 보세요!')}}catch(e){if(e.name!=='AbortError')popup('도전장 복사','<p style="overflow-wrap:anywhere;white-space:pre-wrap">'+esc(text)+'</p>')}
 }
}
document.addEventListener('keydown',e=>{
 if(!deck||e.repeat||e.altKey||e.ctrlKey||e.metaKey||modal.open||ending)return;
 const i=letters.indexOf(e.key.toUpperCase());
 if(i>=0)play.querySelectorAll('.opt')[i]?.click();
 if(e.key==='Enter'&&!e.target.closest('nav,#secondary,[data-peek],#record,#restore,a')){e.preventDefault();$('#go')?.click()}
});
// No API token or external requests are needed in a visitor's browser.
function boot(primary){
 let backup;
 try{backup=JSON.parse($('#backup').textContent)}catch{}
 const chosen=resolvePack(primary,backup);
 const status=$('#notice');
 if(!chosen.pack){
  $('#record').disabled=true;
  play.innerHTML='<div class="end" role="alert"><h1>문제를 열 수 없어요</h1><p>문제 파일과 저장본을 확인할 수 없습니다. 연결을 확인하고 다시 시도해 주세요.</p><button class="alt recover">다시 시도</button></div>';
  $('.recover').onclick=()=>location.reload();
  return;
 }
 data=chosen.pack;bank=data.boards;
 $('#edition').textContent='측정 주 '+bank[0].week.replaceAll('-','.')+' 시작';
 if(chosen.cached){
  status.hidden=false;
  status.innerHTML='문제를 불러오지 못해 같은 측정 주의 저장본으로 진행합니다. <button id="restore">다시 시도</button>';
  $('#restore').onclick=()=>location.reload();
 }
 $('#record').disabled=false;
 $('#record').onclick=showRecord;
 start();
}
function loadWeek(){
 $('#record').disabled=true;
 const source=document.createElement('script');
 let done=false;
 const finishWith=pack=>{
  if(done)return;
  done=true;clearTimeout(timer);clearTimeout(info);
  boot(pack);
 };
 const info=setTimeout(()=>{$('#loading').textContent='문제를 확인하고 있어요. 지연되면 저장본을 엽니다.'},800);
 const timer=setTimeout(()=>finishWith(null),3000);
 source.onload=()=>finishWith(window.SIX);
 source.onerror=()=>finishWith(null);
 source.src='data.js?v=2';
 document.head.append(source);
}
loadWeek()
