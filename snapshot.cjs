// Generate the readable first response and every question from the same verified data.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {esc,letters,hues,bot,answer,assess,summary,short,link,origin,validPack,count}=require('./dist/puzzle.js');
const base='https://sixpick-play.outerslug5.chatgpt.site/';
const read=p=>fs.readFileSync(p,'utf8');
const data=p=>JSON.parse(read(p).trim().replace(/^window\.SIX=/,'').replace(/;$/,''));
const pack=data('dist/data.js'),archive=data('archive/2026-12-20.js'),tutorial=data('tutorial.json');
assert.equal(crypto.createHash('sha256').update(read('archive/2026-12-20.js')).digest('hex'),'e4790ccbbb8db72199d30e8cf5825aeb33b3da67dc064a7d8e207250806d746a');
assert(validPack(archive)&&validPack(pack));
assert(!pack.boards.some(q=>q.slug===tutorial.slug));
assert(validPack({source:'api',boards:[tutorial,...archive.boards]})&&tutorial.mode==='pair');
const pages=[...new Map([tutorial,...pack.boards].map(q=>[q.slug,q])).values()];
const json=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const write=(p,s)=>fs.writeFileSync('dist/'+p,s+'\n');
const pretty=q=>'측정 주 '+q.week.replaceAll('-','.')+' 시작';
const questionPath=q=>'q/'+q.slug+'.html';
const rule=q=>q.mode==='pair'?'두 장 중 하나라도 언급한 AI가 켜져요. 여섯 곳을 모두 켜세요.':'AI 한 곳만 언급한 카드 한 장을 고르세요.';
const head=(q,title,desc,path,pre,game)=>`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${base+path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${base+path}">
<meta property="og:image" content="${base}og/${q.slug}.jpg">
<meta property="og:image:alt" content="${esc(q.text)} · ${pretty(q)}">
<meta name="theme-color" content="#10121e"><link rel="icon" href="${pre}mark.svg">
<link rel="stylesheet" href="${pre}style.css?v=31">
<script defer src="${pre}puzzle.js?v=31"></script>
${game?'<script defer src="game.js?v=31"></script>':''}
<script defer src="${pre}practice.js?v=31"></script>
</head>`;
function header(q,pre,game){
 return `<div id="night" aria-hidden="true"></div>
<header><a href="${pre||'./'}" class="brand"><img src="${pre}mark.svg" width="37" alt="">SIX<span>PICK</span></a>
<div class="credit"><a href="${link(q)}" target="_blank" rel="noopener">출처: GenRank.com</a><span id="edition">${pretty(q)}</span></div>
${game?'<nav><button id="audio" aria-label="소리 켜기"></button><button id="help" aria-label="게임 방법">?</button></nav>':'<a href="../">홈으로</a>'}</header>`;
}
function examples(q){
 const good=answer(q)[0],possible=[];
 for(let i=0;i<4;i++){
  if(q.mode==='solo')possible.push([i]);
  else for(let j=i+1;j<4;j++)if(good.includes(i)||good.includes(j))possible.push([i,j]);
 }
 const weight=p=>count(assess(q,p).overlap)*10+assess(q,p).total;
 const bad=possible.filter(p=>!assess(q,p).win).sort((a,b)=>weight(b)-weight(a))[0];
 return [bad,good].map((pick,i)=>`<button disabled class="trial ${i?'win':'miss'}" data-try="${pick.join(',')}"><span>조합 ${letters[i]}</span><div>${summary(q,pick)}</div></button>`).join('');
}
function practice(q,home){
 return `<section class="practice">
<div class="level"><strong>${home?'연습 예제':'질문별 연습'} · 기록 제외</strong><span>${origin(q)}</span></div>
<h1>${esc(q.text)}</h1><p>${rule(q)}</p>
<div class="crew">${q.ai.map((n,i)=>`<div class="lamp" style="--t:${hues[i]};--lag:-${i*.4}s" title="${esc(n)}">${bot(i,false)}<span>${short(n)}<em></em></span></div>`).join('')}</div>
<div class="grid">${q.cards.map(([name],i)=>`<button class="opt" data-card="${i}" disabled aria-pressed="false"><span class="key">${letters[i]}</span><span>${esc(name)}</span></button>`).join('')}</div>
<div id="outcome" aria-live="polite"><noscript>아래에서 두 선택의 차이를 읽어 보세요.</noscript></div>
<${home?'section':'details'} class="examples">
${home?'<h2>한 장만 바꾸면?</h2>':'<summary>풀이 예시 두 가지 보기</summary>'}
${examples(q)}
</${home?'section':'details'}>
<details class="sources"><summary>근거 보기 · AI별 언급과 인용 도메인</summary>
<p>${origin(q)}</p><p>답변의 앞 10개 항목 중 답으로 언급된 카드만 표시해요. 도메인은 답변 전체에서 최대 두 개씩 가져왔어요.</p>
${q.ai.map((n,i)=>`<div class="row"><div><b>${esc(n)}</b><small>${esc(q.refs[i].join(' · ')||'인용 없음')}</small></div><b>${q.cards.map((c,j)=>c[1]&(1<<i)?letters[j]:'–').join(' ')}</b></div>`).join('')}
</details><script type="application/json" id="question">${json(q)}</script></section>`;
}
function daily(record){
 return `<div id="daily" hidden>
<section class="daily" aria-label="오늘의 대결"><div><b id="invite">오늘의 다섯 문제</b><span id="schedule"></span></div><button id="record">내 기록</button></section>
<div id="notice" role="status" hidden></div>
<main id="play"><div id="loading" role="status">오늘의 카드 퍼즐을 준비하고 있어요.</div></main>
<script type="application/json" id="backup">${json(record)}</script></div>
<dialog id="modal" aria-labelledby="mt"></dialog><div id="msg" role="status"></div>`;
}
const intro='실제 AI 답변으로 만든 카드 퍼즐. 카드 두 장으로 AI 여섯 곳을 켜 보세요.';
const start='<a class="primary start" href="./?daily=1">오늘의 5문제 시작 →</a>';
const status=JSON.parse(read('status.json'));
assert.equal(status.week,pack.boards[0].week);
const state={unchanged:'새 측정 주 없음',failed:'갱신 확인 실패',ready:'검증 완료'}[status.state];
assert(state);
fs.mkdirSync('dist/q',{recursive:true});
write('index.html',head(tutorial,'SIX PICK · 두 장으로 AI 여섯을 켜라!',intro,'','',true)+`
<body data-week="${status.week}">${header(tutorial,'',true)}
<main id="intro"><div class="lead"><div><b>${intro}</b>
<p>점심시간에 단톡방으로 점수를 보내면 친구도 같은 다섯 문제로 도전해요.</p></div>${start}</div>
${practice(tutorial,true)}
<p class="status">데일리 · ${state} · ${pretty(pack.boards[0])}<br>한국 시간 자정마다 이 저장본에서 다섯 문제를 다시 뽑아요.</p>
<section class="catalog"><h2>질문별 연습</h2><p>데일리와 같은 질문이 있어요. 풀이를 펼치기 전에 먼저 도전해 보세요.</p>
${pages.map(q=>'<a href="'+questionPath(q)+'">'+esc(q.text)+' ↗</a>').join('')}
<a href="replay.html">기존 영상의 5문제 다시 풀기 · 2026.12.21</a></section>
<noscript>데일리와 직접 선택은 자바스크립트를 켜면 이용할 수 있어요.</noscript></main>
${daily(pack)}</body></html>`);
for(const q of pages){
 write(questionPath(q),head(q,q.text+' | SIX PICK · '+q.topic,q.text+' — '+pretty(q)+' · '+rule(q)+' 두 선택의 실제 언급 결과를 비교하세요.',questionPath(q),'../',false)+`
<body>${header(q,'../',false)}<main id="intro">${practice(q,false)}${start.replace('./?', '../?')}</main></body></html>`);
}
const first=archive.boards.find(q=>q.topic==='매운 라면'&&q.mode==='pair');
write('replay.html',head(first,'SIX PICK · 2026.12.21 영상판','영상 당시 다섯 문제를 같은 순서로 다시 풀어 보세요.','replay.html','',true)+`
<body data-replay data-week="${first.week}">${header(first,'',true)}<noscript>영상판은 자바스크립트가 필요합니다. <a href="./">예제 보기</a></noscript>${daily(archive)}</body></html>`);
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['',...pages.map(questionPath),'replay.html'].map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>');
