const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=fs.readFileSync('dist/data.js','utf8'),game=fs.readFileSync('dist/game.js','utf8');
const ctx={window:{}};
vm.createContext(ctx);vm.runInContext(data,ctx);Object.assign(ctx,require('./dist/puzzle.js'));
const {source,boards}=ctx.window.SIX;
assert.equal(source,'api');assert(boards.length>=5);
for(let q of boards){
 assert.equal(q.ai.length,6);assert.equal(q.refs.length,6);assert.equal(q.cards.length,4);
 assert.equal(new Set(q.cards.map(c=>c[0])).size,4);
 assert(q.cards.every(c=>Number.isInteger(c[1])&&c[1]>0&&c[1]<63));
 assert.equal(ctx.answer(q).length,1);
}
assert.equal(new Set(boards.map(b=>b.week)).size,1);
console.log(boards.length,'puzzles OK,',boards[0].week);

const html=fs.readFileSync('dist/index.html','utf8');
const backup=JSON.parse(html.match(/<script type="application\/json" id="backup">([\s\S]*?)<\/script>/)[1]);
assert.equal(JSON.stringify(backup),JSON.stringify(ctx.window.SIX));
assert(html.indexOf('출처: GenRank.com</a>')>0 && html.indexOf('출처: GenRank.com</a>') < html.indexOf('<main'));
assert(html.includes('측정 주 '+boards[0].week.replaceAll('-','.')+' 시작'));

assert(ctx.validPack(backup));
assert.equal(ctx.resolvePack(backup,null).cached,false);
for(const invalid of [undefined,null,{}, {source:'api',boards:[]}, {source:'api',boards:[null,...boards]}, ...[
 {refs:null},{ai:[]},{cards:null},{cards:[['a',1],['b',1],['c',1],['d',1]]},{week:'2025-01-01'}
].map(patch=>({source:'api',boards:[{...boards[0],...patch},...boards.slice(1)]}))]){
 const saved=ctx.resolvePack(invalid,backup);
 assert(saved.cached && saved.pack===backup);
 assert.equal(ctx.resolvePack(invalid,null).pack,null);
}
for(const q of boards){
 const chosen=ctx.answer(q)[0];
 const cases=q.cards.map(c=>new Set(q.ai.filter((_,i)=>c[1]&(1<<i))));
 const services=new Set(chosen.flatMap(i=>Array.from(cases[i])));
 assert.equal(services.size,q.mode==='pair'?6:1);
}
console.log('PASS · static attribution, week, normal load, fallback, error, coverage');

const tutorial=require('./tutorial.json');
const pages=[...new Map([tutorial,...boards].map(q=>[q.slug,q])).values()];
assert(!boards.some(q=>q.slug===tutorial.slug));
const {assess,summary,link}=ctx;
assert.deepEqual([0,2].map(i=>tutorial.cards[i][0]).length,2);
const a=assess(tutorial,[0,2]),b=assess(tutorial,[2,3]);
assert.deepEqual([a.total,ctx.count(a.overlap),a.win,b.total,ctx.count(b.overlap),b.win],[5,2,false,6,0,true]);
for(const pair of [[0,2],[2,3]])assert(html.includes(summary(tutorial,pair)));
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const seen=[new Set(),new Set(),new Set(),new Set()];
let selections=0;
for(const q of [tutorial,...boards]){
 for(let i=0;i<4;i++){
  const sets=q.cards.map(c=>q.ai.filter((n,j)=>c[1]&(1<<j)));
  for(const j of q.mode==='solo'?[null]:[0,1,2,3].filter(j=>j>i)){
   const pick=j===null?[i]:[i,j],r=assess(q,pick);
   const expected=new Set(pick.flatMap(x=>sets[x]));
   assert.equal(r.total,expected.size);
   assert.equal(r.win,expected.size===(j===null?1:6));
   assert.equal(ctx.count(r.overlap),j===null?0:sets[i].filter(n=>sets[j].includes(n)).length);
   selections++;
  }
 }
}
for(const q of pages){
 const path='q/'+q.slug+'.html',body=fs.readFileSync('dist/'+path,'utf8');
 const tags=[/<title>(.*?)<\/title>/,/name="description" content="([^"]+)"/,/rel="canonical" href="([^"]+)"/,/property="og:image" content="([^"]+)"/];
 for(const [i,regex] of tags.entries()){
  const value=body.match(regex)[1];assert(!seen[i].has(value));seen[i].add(value);
  if(i===2)assert(value.endsWith(path)&&sitemap.includes('<loc>'+value+'</loc>'));
  if(i===3)assert(value.endsWith('/og/'+q.slug+'.jpg')&&fs.statSync('dist/og/'+q.slug+'.jpg').size>5000);
 }
 assert(html.includes('href="'+path+'"')&&body.includes('href="'+link(q)+'"'));
 assert.equal((body.match(/data-card="/g)||[]).length,4);
 assert.equal((body.match(/data-try="/g)||[]).length,2);
 assert(body.includes(ctx.esc(q.text))&&body.includes(summary(q,ctx.answer(q)[0]))&&!/noindex/i.test(body));
 assert.deepEqual(JSON.parse(body.match(/id="question">(.*?)<\/script>/)[1]),JSON.parse(JSON.stringify(q)));
}
const replay=fs.readFileSync('dist/replay.html','utf8');
assert.equal(replay.match(/id="backup">(.*?)<\/script>/)[1],JSON.stringify(JSON.parse(fs.readFileSync('archive/2026-12-20.js','utf8').trim().slice(11,-1))));
const daily=game.slice(game.indexOf('function start('),game.indexOf('function next('));
const rng=game.slice(game.indexOf('function rng'),game.indexOf('const star='));
const shuffle=game.slice(game.indexOf('function shuffle'),game.indexOf('const date='));
const order=vm.runInNewContext(rng+shuffle+daily+';start();deck.map(q=>answer(q)[0].map(i=>"ABCD"[i]).join("")).join("/")',{bank:JSON.parse(replay.match(/id="backup">(.*?)<\/script>/)[1]).boards,seed:20261221,day:'2026-12-21',answer:ctx.answer,dailyLabel(){},next(){}});
assert.equal(order,'CD/C/AD/B/BC');
assert(!fs.readFileSync('dist/practice.js','utf8').includes('localStorage'));
function scan(dir){
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  const path=dir+'/'+f.name;
  if(f.isDirectory())scan(path);
  else if(!/\.(mp4|jpg)$/.test(path))assert(!/grk_|GENRANK_API_KEY|Authorization:\s*Bearer/.test(fs.readFileSync(path,'utf8')),path);
 }
}
scan('dist');
console.log('Verified',selections,'choices,',pages.length,'question pages, video deck',order,'and public key scan');
