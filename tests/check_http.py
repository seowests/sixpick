import sys,urllib.request,xml.etree.ElementTree as ET,re
from pathlib import Path
root=sys.argv[1].rstrip('/')+'/'
def get(path,mime):
    with urllib.request.urlopen(root+path,timeout=12) as res:
        assert res.status==200 and res.url==root+path,(res.status,res.url)
        assert mime in res.headers.get_content_type(),(path,res.headers)
        assert 'noindex' not in str(res.headers.get_all('X-Robots-Tag')).lower()
        buf=res.read()
        assert buf and buf==Path(sys.argv[2] if len(sys.argv)>2 else 'dist',path or 'index.html').read_bytes(),path
        print(path or '/',res.status,res.headers.get_content_type(),'X-Robots-Tag',res.headers.get_all('X-Robots-Tag'))
        return buf
get('robots.txt','text/plain')
xml=ET.fromstring(get('sitemap.xml','xml'))
for loc in xml.findall('.//{*}loc'):
    path=loc.text.split('/',3)[3]
    page=get(path,'text/html').decode()
    assert 'noindex' not in page.lower()
    if path.startswith('q/'):get(re.search('property="og:image" content="([^"]+)"',page)[1].split('/',3)[3],'image/jpeg')
