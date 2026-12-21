"""Build an isolated review copy. This program has no hosting or git write step."""
import json,os,shutil,subprocess,sys,tempfile
from pathlib import Path
from datetime import date
from sixpick import SLUGS
ROOT=Path(__file__).resolve().parent

def load(path):
    return json.loads(path.read_text().strip().removeprefix('window.SIX=').removesuffix(';'))['boards']

def decision(current,candidate):
    if not candidate: raise ValueError('Empty edition')
    week=date.fromisoformat(candidate[0]['week'])
    if any(date.fromisoformat(q['week'])!=week for q in candidate): raise ValueError('Mixed weeks')
    if week<date.fromisoformat(current[0]['week']): raise ValueError('Older edition')
    if {q['slug'] for q in candidate}!=set(SLUGS): raise ValueError('Incomplete question set')
    if {q['mode'] for q in candidate}!={'solo','pair'}: raise ValueError('Missing mode')
    return 'unchanged' if candidate[0]['week']==current[0]['week'] else 'ready'

def stage(output,fetch=None):
    if output.exists(): raise FileExistsError('Choose an unused staging path')
    clean={k:v for k,v in os.environ.items() if k!='GENRANK_API_KEY'}
    with tempfile.TemporaryDirectory() as d:
        root=Path(d)/'work'
        root.mkdir()
        def reset():
            for folder in ['dist','archive']:
                shutil.copytree(ROOT/folder,root/folder,dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns('qa-*','demo','demo.mp4'))
            for filename in ['snapshot.cjs','test.cjs','tutorial.json','og.py','sixpick.py']:
                shutil.copyfile(ROOT/filename,root/filename)
        def run(*args):
            subprocess.run(args,cwd=root,check=True,env=clean)
        def build(state):
            week=load(root/'dist/data.js')[0]['week']
            (root/'status.json').write_text(json.dumps(dict(week=week,state=state)))
            run('node','snapshot.cjs')
            if state=='ready': run(sys.executable,'og.py')
            run('node','test.cjs')
            print('STAGED',state,week,flush=True)
        reset()
        current=load(ROOT/'dist/data.js')
        path=root/'dist/data.js'
        try:
            if fetch: fetch(path)
            else:
                if not os.environ.get('GENRANK_API_KEY'): raise ValueError('No key')
                subprocess.run([sys.executable,'sixpick.py','--publish'],cwd=root,
                    check=True,timeout=60,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            candidate=load(path)
            state=decision(current,candidate)
            same=sorted(current,key=lambda q:(q['slug'],q['mode']))==sorted(candidate,key=lambda q:(q['slug'],q['mode']))
            print('API_DERIVED_MATCH',same,flush=True)
            if state=='unchanged':shutil.copyfile(ROOT/'dist/data.js',path)
            build(state)
        except Exception as exc:
            print('Retaining previous edition',type(exc).__name__,flush=True)
            state='failed'
            shutil.rmtree(root/'dist')
            reset()
            build(state)
        shutil.copytree(root/'dist',output)
        shutil.copyfile(root/'status.json',output.parent/(output.name+'.status.json'))
        return state
if __name__=='__main__':
    if len(sys.argv)!=2: raise SystemExit('python3 refresh.py NEW_DIRECTORY')
    sys.exit(1 if stage(Path(sys.argv[1]))=='failed' else 0)
