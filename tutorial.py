"""One-time data selection for a tutorial separate from the daily question pool."""
import json, os, urllib.request, urllib.error
from sixpick import SLUGS, build, NoRedirect
CANDIDATES = {'electronics-audio-best-general'+n:'이어폰' for n in ['', '-2','-3','-4']}
CANDIDATES['electronics-best-general']='전자기기'
def select():
    assert set(CANDIDATES).isdisjoint(SLUGS)
    SLUGS.update(CANDIDATES)
    key = os.environ['GENRANK_API_KEY'].strip()
    if not key.startswith('grk_'): raise ValueError()
    url = 'https://www.genrank.com/api/v2/questions/results?language=ko&slugs='+','.join(CANDIDATES)
    req = urllib.request.Request(url,headers={'Authorization':'Bearer '+key,'Accept':'application/json','User-Agent':'SixPick/1.0'})
    with urllib.request.build_opener(NoRedirect).open(req,timeout=40) as r:
        rows = json.load(r)['results']
    boards=[q for x in rows for q in build(x) if q['mode']=='pair' and q['slug'] in CANDIDATES]
    if not boards: raise ValueError()
    for q in boards:
        line=json.dumps(q,ensure_ascii=False)
        if key in line or 'grk_' in line: raise ValueError()
        print('TUTORIAL_BOARD='+line)
if __name__=='__main__':
    try: select()
    except urllib.error.HTTPError as err: raise SystemExit('HTTP '+str(err.code))
    except Exception as err: raise SystemExit(type(err).__name__)
