"""Read public HTTP metadata only. Never deploys."""
from pathlib import Path
import json, html, re, urllib.request, urllib.error
root='https://sixpick-play.outerslug5.chatgpt.site/'
boards=json.loads(Path('dist/data.js').read_text().split('=',1)[1].strip().rstrip(';'))['boards']
if Path('tutorial.json').exists(): boards.append(json.loads(Path('tutorial.json').read_text()))
def check(url,question=None):
    try:
        with urllib.request.urlopen(url,timeout=12) as res:
            body=res.read().decode('utf8','replace')
            title=html.unescape(re.sub('<[^>]*>','', ' '.join(re.findall(r'<(?:title|h1)\b[^>]*>(.*?)</(?:title|h1)>',body,re.S|re.I))))
            print('CHECK',url,res.status,res.url==url,'X-Robots-Tag',res.headers.get_all('X-Robots-Tag'),'noindex',bool(re.search(r'<meta[^>]*noindex',body,re.I)),'question',question in title if question else '-', 'type',res.headers.get_content_type())
            if url.endswith('robots.txt') and 'text/plain' in res.headers.get('content-type',''): print('RULES',repr(body[:500]))
    except Exception as exc:
        print('CHECK',url,getattr(exc,'code',type(exc).__name__))
for part in ['','robots.txt','sitemap.xml','q/'+boards[0]['slug']+'/']: check(root+part)
for slug,title in {q['slug']:q['text'] for q in boards}.items(): check('https://www.genrank.com/ko-kr/q/'+slug,title)
