const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=fs.readFileSync('dist/data.js','utf8'),game=fs.readFileSync('dist/game.js','utf8');
const ctx={window:{}};
vm.createContext(ctx);vm.runInContext(data+'\nconst count=m=>m.toString(2).split("1").length-1;\n'+game.slice(game.indexOf('function answer('),game.indexOf('const date=')),ctx);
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
vm.runInContext(game.slice(game.indexOf('function validPack'),game.indexOf('function historyKey')),ctx);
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
