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
