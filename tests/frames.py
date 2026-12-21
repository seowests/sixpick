"""Generate temporary local browser fixtures only. Remove with --clean."""
from pathlib import Path
import sys
dist=Path('dist')
def fixture(name,html):
    path=dist/('qa-'+name)
    if '--clean' in sys.argv: path.unlink(missing_ok=True)
    else: path.write_text(html)
for width,h in [(390,844),(360,800),(320,740),(960,960)]:
    for js in (True,False):
        attr='' if js else 'sandbox="allow-same-origin"'
        fixture(str(width)+('' if js else '-off')+'.html',f'<style>*{{margin:0;border:0}}</style><iframe width="{width}" height="{h}" src="./" {attr}></iframe>')
for case in ['slow','empty','failed','both']:
    script=(dist/'game.js').read_text()
    html=(dist/'index.html').read_text().replace('src="game.js','src="qa-'+case+'.js')
    if case=='slow':script=script.replace('document.head.append(source);','setTimeout(()=>document.head.append(source),5000);')
    else:script=script.replace("'data.js?v='","'qa-"+('blank' if case=='empty' else 'missing')+".js?v='")
    if case=='both':html=html.replace('id="backup"','id="absent"')
    fixture(case+'.js',script)
    fixture(case+'.html',html)
fixture('blank.js','window.SIX={source:"api",boards:[]};')
