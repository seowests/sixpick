import tempfile,unittest,json
from pathlib import Path
from refresh import stage,decision,load
class RefreshTests(unittest.TestCase):
    def test_staging(self):
        source=Path('dist/data.js')
        orig=source.read_bytes()
        def fail(path): raise TimeoutError()
        def bad(path):
            rows=load(path)
            for q in rows:q['week']='2026-12-27'
            rows[0]['cards']=[]
            path.write_text('window.SIX='+json.dumps(dict(source='api',boards=rows))+';')
        with tempfile.TemporaryDirectory() as tmp:
            for name,fetch,expected,notice in [
                ('empty',lambda p:p.write_text('window.SIX={"boards":[]};'),'failed','갱신 확인 실패'),
                ('timeout',fail,'failed','갱신 확인 실패'),
                ('invalid',bad,'failed','갱신 확인 실패'),
                ('same',lambda p:None,'unchanged','새 측정 주 없음')]:
                path=Path(tmp)/name
                self.assertEqual(stage(path,fetch),expected)
                self.assertEqual((path/'data.js').read_bytes(),orig)
                self.assertIn(notice,(path/'index.html').read_text())
                self.assertEqual(source.read_bytes(),orig)
    def test_new_week_gate(self):
        boards=load(Path('dist/data.js'))
        old=[dict(q,week='2026-12-13') for q in boards]
        self.assertEqual(decision(old,boards),'ready')
        with self.assertRaises(ValueError):decision(boards,old)
        with self.assertRaises(ValueError):decision(old,boards[:5])
if __name__=='__main__':unittest.main()
