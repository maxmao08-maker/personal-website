"""Validate the generated artifact without contacting any service."""
from pathlib import Path
import json,os,re
from urllib.parse import urljoin
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent/'_site'
base=os.environ.get('SITE_URL','http://127.0.0.1:8319/').rstrip('/')+'/'
urls=set()
pages=list(root.rglob('index.html'))
assert len(pages)>=22
for page in pages:
    s=page.read_text(encoding='utf8')
    route=page.relative_to(root).as_posix()[:-10]
    url=base+route
    if '/writing/category/' not in route: urls.add(url)
    assert '<link rel="canonical" href="'+url+'">' in s
    assert '<meta property="og:url" content="'+url+'">' in s
    assert 'noindex' in s and 'noindex, nofollow' in s
    assert '<main>' in s and '<h1' in s and '<title>' in s
    assert json.loads(re.search(r'application/ld\+json">(.*?)</script>',s)[1])['url']==url
    assert s.count('hreflang=')>=3
    for ref in re.findall(r'(?:href|src)="([^"]+)"',s):
        if ref.startswith(('mailto:','data:image/')):continue
        target=urljoin(url,ref)
        if not target.startswith(base):
            assert ref.startswith('https://'),ref
            continue
        f=root/target[len(base):]
        if f.is_dir(): f=f/'index.html'
        assert f.is_file(),(page,ref)
assert urls=={n.text for n in ET.parse(root/'sitemap.xml').findall('.//{*}loc')}
assert 'Disallow: /' in (root/'robots.txt').read_text()
assert (root/'assets/mountains.png').is_file()
for p in root.rglob('*'):
    assert not p.is_symlink()
    if p.is_file():assert p.name in ('index.html','robots.txt','sitemap.xml','.nojekyll') or p.parent==root/'assets'
print(len(pages),'HTML documents checked;',len(urls),'canonical sitemap entries')
