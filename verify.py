"""Run isolated publication tests with non-content markers."""
import manage as m, tempfile, json, subprocess, shutil, writing
from pathlib import Path
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    m.PRIVATE=root/'private-site'
    writing.BOOKS=root/'private-writing'
    target=root/'out'
    target.mkdir()
    m.create('now',None)
    n=m.PRIVATE/'now.json'
    now=m.load(n)
    now['focus'].update(status='published',en='EN',zh='ZH')
    now['plans']['en']='PRIVATE_TOKEN'
    now['updated'].update(status='published',date=m.date.today().isoformat())
    n.write_text(json.dumps(now))
    for i,state in enumerate(m.STATES):
        slug='check-'+str(i)
        m.create('projects',slug)
        path=m.PRIVATE/'projects'/slug/'project.json'
        obj=m.load(path)
        obj.update(state=state,status='published',confidential='PRIVATE_TOKEN',start=m.date.today().isoformat())
        for lang in (['en'] if i==0 else ['zh'] if i==1 else m.LANGS):
            obj[lang].update(title=lang,category=lang,description=lang,introduction='<strong>',updates=[dict(text=lang)],milestones=[dict(text=lang)],links=[dict(label=lang,url='https://example.org/')])
        path.write_text(json.dumps(obj))
    m.create('projects','private-token')
    path=m.PRIVATE/'projects/private-token/project.json'
    obj.update(status='draft',cover='cover.png')
    shutil.copy(m.DIST/'mountains.png',path.parent/'cover.png')
    path.write_text(json.dumps(obj))
    for area in ['projects','now']:
        m.build(area,target,True)
        assert 'draft": true' in (target/(area+'-data.js')).read_text()
        m.build(area,target)
    code=''.join((target/(area+'-data.js')).read_text() for area in ['projects','now'])
    assert not any(x in code for x in ('private-token','PRIVATE_TOKEN','base64'))
    writing.create('private-token',['en'])
    (writing.BOOKS/'private-token/en.txt').write_text('PRIVATE_TOKEN')
    writing.build(target)
    assert (target/'catalogue.js').read_text()=='const catalogue = [];\n'
    test=code+"""
const assert=require('node:assert'),document={}
for(const zh of [true,false]){
  const lang=zh?'zh':'en'
  global.pick=(a,b)=>zh?b:a
  const {projectPage,nowPage}=require('./src/archive.js')(global.pick,projectsData,nowData,document)
  assert(projectPage('', '').split('class="row"').length===projectsData.length+1)
  for(const p of projectsData){
    const h=projectPage(p.slug,'')
    assert(h.includes('&lt;strong&gt;') && h.includes('https://example.org/') && h.includes('<time'))
    assert(document.title.startsWith(p.versions[lang]?lang:Object.keys(p.versions)[0]))
  }
  assert(nowPage().includes(lang.toUpperCase()) && nowPage().split('<section>').length===2)
}
"""
    subprocess.run(['node','-e',test],cwd=m.ROOT,check=True)
    for path in (m.PRIVATE/'projects').glob('*/project.json'):
        obj=m.load(path)
        obj['status']='draft'
        path.write_text(json.dumps(obj))
    m.build('projects',target)
    assert (target/'projects-data.js').read_text()=='const projectsData = [];\n'
print('PASS')
