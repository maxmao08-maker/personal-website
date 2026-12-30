import subprocess
"""Build one public catalogue or serve a temporary preview."""
import argparse, base64, json, re, shutil, tempfile
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit
from writing import ROOT, DIST, SLUG, require, SimpleHTTPRequestHandler, ThreadingHTTPServer, partial
PRIVATE=ROOT.parent/'private-site'
STATES=('planned','in-development','in-progress','completed','on-hold','archived')
KEYS=('focus','learning','projects','reading','reflections','plans')
LANGS=('en','zh')

def create(area,slug):
    if area=='projects':
        require(slug and SLUG.fullmatch(slug),'Choose a lowercase hyphenated slug')
        path=PRIVATE/area/slug/'project.json'
        version=dict(title='',category='',description='',introduction='',milestones=[],updates=[],links=[])
        data=dict(status='draft',state='',start='',completion='',cover='',en=version,zh=version)
    else:
        path=PRIVATE/'now.json'
        data={k:dict(status='draft',en='',zh='') for k in KEYS}
        data['updated']=dict(status='draft',date='')
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('x',encoding='utf8') as f: json.dump(data,f,indent=2)
    print(path)

def load(path):
    require(not path.is_symlink(),'No linked files')
    return json.loads(path.read_text(encoding='utf-8-sig'))

def text(s):
    require(isinstance(s,str) and s.strip(),'Missing required text')
    return s.strip()

def day(s):
    require(isinstance(s,str) and (not s or date.fromisoformat(s).isoformat()==s),'Use YYYY-MM-DD')
    return s

def project_date(value):
    if isinstance(value,str) and re.fullmatch(r'[0-9]{4}-[0-9]{2}',value):
        day(value+'-01')
        return value
    return day(value)

def include(item,preview):
    require(item.get('status') in ('draft','published'),'Choose draft or published')
    return preview or item['status']=='published'

def version(v):
    out={k:text(v[k]) for k in ('title','category','description','introduction')}
    for k in ('updates','milestones'):
        out[k]=[dict(date=day(i.get('date','')),text=text(i['text'])) for i in v.get(k,[])]
    out['links']=[]
    for link in v.get('links',[]):
        url=text(link['url'])
        u=urlsplit(url)
        require(u.scheme=='https' and u.hostname and not u.username and not re.search(r'[\s\\]',url),'Use public HTTPS URLs')
        out['links'].append(dict(label=text(link['label']),url=url))
    return out

def projects(preview):
    root=PRIVATE/'projects'
    require(root.is_dir() and not root.is_symlink(),'Check private-site/projects before rebuilding')
    result=[]
    for folder in sorted(root.iterdir()):
        if not folder.is_dir() or folder.name.startswith('.'): continue
        require(not folder.is_symlink(),'No linked folders')
        data=load(folder/'project.json')
        if not include(data,preview): continue
        require(SLUG.fullmatch(folder.name) and data.get('state') in STATES,'Check slug and state')
        start,end=project_date(data.get('start','')),project_date(data.get('completion',''))
        require(not start or not end or (start[:7]<=end[:7] if 7 in (len(start),len(end)) else start<=end),'Completion precedes start')
        versions={k:version(data[k]) for k in LANGS if data.get(k) and any(data[k].values())}
        require(versions,'Fill at least one language')
        cover=data.get('cover','')
        if cover:
            types={'cover.jpg':'jpeg','cover.png':'png','cover.webp':'webp'}
            require(cover in types and not (folder/cover).is_symlink(),'Invalid cover')
            cover='data:image/'+types[cover]+';base64,'+base64.b64encode((folder/cover).read_bytes()).decode()
        result.append(dict(slug=folder.name,versions=versions,state=data['state'],start=start,completion=end,
                           cover=cover,draft=data['status']=='draft'))
    return sorted(result,key=lambda p:p['start'],reverse=True)

def now(preview):
    data=load(PRIVATE/'now.json')
    result={}
    for key in KEYS+('updated',):
        entry=data.get(key)
        if not entry or not include(entry,preview): continue
        values={'date':day(entry.get('date',''))} if key=='updated' else {k:entry.get(k,'').strip() for k in LANGS}
        if any(values.values()): result[key]=dict(**values,draft=entry['status']=='draft')
    return result

def build(area,target,preview=False):
    require(not preview or target.resolve()!=DIST.resolve(),'Drafts only in temporary preview')
    data=projects(preview) if area=='projects' else now(preview)
    path=target/(area+'-data.js')
    tmp=path.with_suffix('.tmp')
    tmp.write_text('const '+area+'Data = '+json.dumps(data,ensure_ascii=False)+';\n',encoding='utf8')
    tmp.replace(path)
    print(area,len(data),'records',flush=True)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('area',choices=['projects','now'])
    parser.add_argument('action',choices=['new','build','preview'])
    parser.add_argument('slug',nargs='?')
    parser.add_argument('--drafts',action='store_true')
    parser.add_argument('--port',type=int,default=8318)
    a=parser.parse_args()
    require(not a.drafts or a.action=='preview','Drafts only in preview')
    if a.action=='new': return create(a.area,a.slug)
    require(not a.slug,'Build the entire section')
    if a.action=='build':
        build(a.area,DIST)
        subprocess.run(['node',str(ROOT/'build.cjs')],check=True)
        return
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copytree(DIST,tmp,dirs_exist_ok=True)
        build(a.area,Path(tmp),a.drafts)
        subprocess.run(['node',str(ROOT/'build.cjs'),'--preview',tmp,str(a.port)],check=True)
        with ThreadingHTTPServer(('127.0.0.1',a.port),partial(SimpleHTTPRequestHandler,directory=str(Path(tmp)/'preview'))) as server:
            print(f'http://127.0.0.1:{a.port}/en/{a.area}/',flush=True)
            try: server.serve_forever()
            except KeyboardInterrupt: pass

if __name__=='__main__':
    try: main()
    except (ValueError,TypeError,KeyError,AttributeError,OSError) as error: raise SystemExit(str(error))
