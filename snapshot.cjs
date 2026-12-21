// Build the HTML copy from the same weekly edition as the normal data file.
const fs = require('node:fs');
const raw = fs.readFileSync('dist/data.js', 'utf8');
const record = JSON.parse(raw.trim().replace(/^window\.SIX=/, '').replace(/;$/, ''));
const week = record.boards[0].week;
const html = fs.readFileSync('dist/index.html', 'utf8');
if (!/^\d{4}-\d{2}-\d{2}$/.test(week) || record.boards.length<5 ||
    !record.boards.every(q=>q.week===week) || record.source!=='api') throw Error('Check edition');
const payload = JSON.stringify(record).replaceAll('<', '\\u003c');
const next = html.replace(/(<span id="edition">).*?(<\/span>)/, (_,start,end)=>start+'측정 주 '+week.replaceAll('-','.')+' 시작'+end)
 .replace(/(<script type="application\/json" id="backup">)[\s\S]*?(<\/script>)/,(_,start,end)=>start+payload+end);
fs.writeFileSync('dist/index.html',next);
