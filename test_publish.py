"""Round-trip publication in a disposable copy, never the owner's data."""
from pathlib import Path
import subprocess,tempfile,shutil,json,datetime
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    src=Path(__file__).resolve().parent
    site=root/'website'
    site.mkdir()
    shutil.copytree(src/'src',site/'src')
    for fn in ['build.cjs','writing.py','manage.py','check.py']:
        shutil.copy(src/fn,site/fn)
    def run(*args):
        subprocess.run(['python3','-B',*args],cwd=site,check=True,stdout=subprocess.DEVNULL)
    def save(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False))
    run('writing.py','new','round-trip','both')
    folder=root/'private-writing/round-trip'
    meta=folder/'meta.json'
    data=json.loads(meta.read_text())
    data.update(category='essay')
    save(meta,data)
    for lang in ('en','zh'):
        (folder/(lang+'.txt')).write_text(lang+'\n\nTEST_ONLY_TOKEN')
    run('manage.py','projects','new','round-trip')
    path=root/'private-site/projects/round-trip/project.json'
    project=json.loads(path.read_text())
    project.update(state='planned')
    project['zh'].update(title='TEST_ONLY_TOKEN',category='ZH',description='ZH',introduction='ZH')
    save(path,project)
    run('manage.py','now','new')
    now=root/'private-site/now.json'
    sections=json.loads(now.read_text())
    sections['focus']['en']='TEST_ONLY_TOKEN'
    save(now,sections)
    for section in ('writing','projects','now'):
        preview=root/'preview-input'
        shutil.copytree(site/'src',preview,dirs_exist_ok=True)
        run_code='import writing,manage;from pathlib import Path;target=Path("../preview-input");'
        run_code+=('writing.build(target,True)' if section=='writing' else f'manage.build("{section}",target,True)')
        subprocess.run(['python3','-B','-c',run_code],cwd=site,check=True,stdout=subprocess.DEVNULL)
        subprocess.run(['node','build.cjs','--preview',str(preview),'8317'],cwd=site,check=True,stdout=subprocess.DEVNULL)
        page=preview/'preview'/'en'/section
        if section!='now':page=page/'round-trip'
        assert 'TEST_ONLY_TOKEN' in (page/'index.html').read_text()
        assert all(b'TEST_ONLY_TOKEN' not in f.read_bytes() for f in (site/'src').rglob('*') if f.is_file())
    for status in ['draft','published','draft']:
        data.update(status=status,published=datetime.date.today().isoformat())
        project['status']=sections['focus']['status']=status
        save(path,project);save(meta,data);save(now,sections)
        run('writing.py','build')
        run('manage.py','projects','build')
        run('manage.py','now','build')
        run('check.py')
        active=status=='published'
        for lang in ['en','zh']:
            for section in ['writing','projects']:
                f=site/'_site'/lang/section/'round-trip/index.html'
                assert f.exists()==active
                if active:assert 'TEST_ONLY_TOKEN' in f.read_text()
        assert ('TEST_ONLY_TOKEN' in (site/'_site/en/now/index.html').read_text())==active
        if not active:
            for d in ['src','_site']:
                assert all(b'TEST_ONLY_TOKEN' not in f.read_bytes() for f in (site/d).rglob('*') if f.is_file())
    print('Writing, Projects and Now publication and withdrawal passed')
