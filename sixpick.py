"""SIX PICK | Python 3.9+, no dependencies. Never writes the key or raw responses."""
from pathlib import Path
import os, sys, getpass, json, urllib.request, urllib.error, itertools
from collections import Counter
SLUGS = {
    "food-instant-best-spicy-ramen":"매운 라면",
    "gaming-pc-best-general-2":"PC 게임",
    "restaurant-brands-best-general":"치킨",
    "tv-best-general":"OTT",
    "ai-coding-best-general":"코딩 도구",
    "food-instant-transactional-solo-meal":"간편식",
    "food-instant-best-diet-meal":"저칼로리 라면",
    "film-best-general":"영화",
    "ai-automation-best-general":"자동화",
}
def build(row):
    slug = row["question"]["slug"]
    if slug not in SLUGS: return []
    models = {x["model_id"]:x["name"] for x in row["models"] if float(x.get("weight") or 0)>0}
    responses = {a["model_id"]:a for a in row["responses"] if a["status"]=="ok" and a["model_id"] in models}
    if len(models)!=6 or len(responses)!=6: return []
    names = {x["id"]:x["name"] for x in row["entities"]}
    masks, refs = {}, []
    for i, mid in enumerate(models):
        a=responses[mid]
        if a.get("week_start",row["week_start"])!=row["week_start"]: return []
        refs.append(list(dict.fromkeys(c["domain"] for c in (a.get("citations") or []) if c.get("domain")))[:2])
        for x in (a["entities"] or [])[:10]:
            k=x["id"]
            if x.get("role","answer")!="answer": continue
            names.setdefault(k,x["name"])
            masks[k]=masks.get(k,0)|(1<<i)
    cards=[]
    for k,m in masks.items():
        n=names[k].strip()
        if not n or len(n)>27 or any(c[0]==n or c[1]==m for c in cards): continue
        cards.append([n,m])
    cards=sorted(cards,key=lambda c:-bin(c[1]).count("1"))[:19]
    doc=dict(slug=slug,topic=SLUGS[slug],text=row["question"]["text"],week=row["week_start"],ai=list(models.values()),refs=refs)
    result=[]
    for mode in ['pair','solo']:
        best=None
        for group in itertools.combinations(cards,4):
            values=[x[1] for x in group]
            if 63 in values: continue
            if mode=='pair':
                if sum(a|b==63 for a,b in itertools.combinations(values,2))!=1: continue
            elif sum(bin(m).count("1")==1 for m in values)!=1: continue
            score=sum(bin(m).count("1") for m in values)-sum(len(c[0]) for c in group)/100
            if not best or score>best[0]: best=(score,group)
        if best:
            result.append(dict(doc,mode=mode,cards=sorted(best[1],key=lambda c:c[0])))
    return result

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args): return None

def main():
    key=os.getenv('GENRANK_API_KEY') or getpass.getpass("GenRank API 키 입력 후 Enter (화면에 표시되지 않습니다) > ")
    key=key.strip()
    if not key.startswith('grk_') or not key.isascii(): raise ValueError('키 형식을 확인하세요.')
    endpoint="https://www.genrank.com/api/v2/questions/results?language=ko&slugs="+','.join(SLUGS)
    req=urllib.request.Request(endpoint,headers={'Authorization':'Bearer '+key,'Accept':'application/json','User-Agent':'SixPick/1.0'})
    with urllib.request.build_opener(NoRedirect).open(req,timeout=45) as r:
        data=json.load(r)
    boards=[b for x in data['results'] for b in build(x)]
    if not boards: raise ValueError("조건에 맞는 문제가 없습니다. 기존 문제는 그대로 유지됩니다.")
    week=Counter(b["week"] for b in boards).most_common(1)[0][0]
    boards=[b for b in boards if b["week"]==week]
    out=json.dumps({"source":"api","boards":boards},ensure_ascii=False,indent=1)
    if key in out or 'grk_' in out: raise ValueError("파일 저장 중단")
    dest=Path(__file__).resolve().parent
    if '--publish' in sys.argv:
        if len(boards)<5 or not any(b["mode"]=="pair" for b in boards): raise ValueError("퍼즐 부족")
        file=dest/'dist'/'data.js'
        out='window.SIX='+out+';\n'
    else: file=dest/'sixpick-data.json'
    file.write_text(out,encoding='utf-8')
    print("완료!",week,len(boards),"문제",file)
    if '--publish' not in sys.argv: print("sixpick-data.json 파일만 채팅에 첨부해 주세요.")
if __name__=='__main__':
    rc=0
    try: main()
    except urllib.error.HTTPError as e:
        print('HTTP',e.code,{401:'키 확인',403:'권한 확인',429:'한도 초과. 잠시 후 다시 시도하세요.'}.get(e.code,'다시 시도하세요.'));rc=1
    except Exception as e:
        print('데이터를 저장하지 못했습니다.',str(e) if type(e)==ValueError else type(e).__name__);rc=1
    if os.name=='nt' and '--publish' not in sys.argv: input('Enter를 누르면 종료합니다.')
    sys.exit(rc)
