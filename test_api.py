"""Offline checks. Network calls are replaced by simulated API responses."""
import io, json, unittest, urllib.error
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import redirect_stdout
import sixpick

class BuildFailureTest(unittest.TestCase):
    def test_keep_last_edition(self):
        trials = [urllib.error.HTTPError('https://www.genrank.com',c,'test',{},None) for c in (401,403,429,503)]
        trials.extend([TimeoutError(), b'bad JSON', b'{"results":[]}'])
        with TemporaryDirectory() as temp:
            out=Path(temp)/'dist'/'data.js'
            out.parent.mkdir()
            prior=b'previous edition'
            out.write_bytes(prior)
            for failure in trials:
                with self.subTest(reason=str(failure)), patch.object(sixpick,'__file__',str(Path(temp)/'sixpick.py')), patch.dict('os.environ',GENRANK_API_KEY='grk_offline_test'), patch('sys.argv',['sixpick.py','--publish']), patch('urllib.request.build_opener') as factory, redirect_stdout(io.StringIO()):
                    req=factory.return_value.open
                    if isinstance(failure,bytes):
                        req.return_value=io.BytesIO(failure)
                    else:
                        req.side_effect=failure
                    with self.assertRaises((urllib.error.HTTPError,TimeoutError,ValueError)):
                        sixpick.main()
                    req.assert_called_once()
                    self.assertEqual(out.read_bytes(),prior)
if __name__=='__main__':unittest.main()
