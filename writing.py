import subprocess
"""Build the public Writing catalogue or serve a temporary local preview."""
import argparse
import base64
import json
import re
import shutil
import tempfile
from datetime import date
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'src'
BOOKS = ROOT.parent / 'private-writing'
CATEGORIES = 'essay dialogue reading film observation fragment'.split()
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def create(slug, languages):
    require(SLUG.fullmatch(slug), 'Use lowercase letters, digits and single hyphens.')
    folder = BOOKS / slug
    folder.mkdir(parents=True, exist_ok=False)
    meta = dict(status='draft', category='', published='', updated='', tags=[], cover='')
    (folder / 'meta.json').write_text(json.dumps(meta, indent=2)+'\n', encoding='utf8')
    for lang in languages:
        (folder / (lang+'.txt')).touch()
    print(folder)


def read_article(folder, preview):
    meta = json.loads((folder/'meta.json').read_text(encoding='utf-8-sig'))
    draft = meta.get('status') == 'draft'
    if draft and not preview:
        return None
    require(draft or meta.get('status') == 'published', 'Unknown status')
    require(SLUG.fullmatch(folder.name), 'Invalid folder name')
    category = meta.get('category')
    require(category in CATEGORIES, 'Choose a category')
    published, updated = meta.get('published',''), meta.get('updated','')
    for value in (published, updated):
        if value:
            require(date.fromisoformat(value).isoformat() == value, 'Use YYYY-MM-DD')
    require(draft or published, 'Publication date required')
    require(not updated or not published or updated >= published, 'Update precedes publication')
    tags = meta.get('tags', [])
    require(isinstance(tags,list) and all(isinstance(t,str) and t.strip() for t in tags), 'Invalid tags')
    versions = {}
    for lang in ('en','zh'):
        path = folder/(lang+'.txt')
        if not path.exists():
            continue
        require(not path.is_symlink(), 'No linked files')
        lines = path.read_text(encoding='utf-8-sig').split('\n', 2)
        require(len(lines)==3 and lines[0].strip() and lines[2].strip(), lang+': title and body required')
        versions[lang] = dict(title=lines[0].strip(), summary=lines[1].strip(), body=lines[2].strip())
    require(versions, 'Add en.txt or zh.txt')
    cover = meta.get('cover','')
    if cover:
        types = {'cover.jpg':'jpeg','cover.png':'png','cover.webp':'webp'}
        require(cover in types and not (folder/cover).is_symlink(), 'Use cover.jpg, cover.png or cover.webp')
        cover = 'data:image/'+types[cover]+';base64,'+base64.b64encode((folder/cover).read_bytes()).decode()
    return dict(slug=folder.name, category=category, published=published, updated=updated,
                tags=tags, versions=versions, cover=cover, draft=draft)


def build(target, preview=False):
    require(BOOKS.is_dir(), 'Missing private-writing folder. Check its location before rebuilding.')
    articles = []
    for folder in sorted(BOOKS.iterdir()):
        if not folder.is_dir() or folder.name.startswith('.'):
            continue
        try:
            require(not folder.is_symlink(), 'No linked folders')
            item = read_article(folder, preview)
            if item:
                articles.append(item)
        except (ValueError, OSError, TypeError, AttributeError) as exc:
            raise SystemExit(f'{folder.name}: {exc}') from exc
    articles.sort(key=lambda item:item['published'], reverse=True)
    output = target/'catalogue.js'
    temp = output.with_suffix('.tmp')
    temp.write_text('const catalogue = '+json.dumps(articles, ensure_ascii=False)+';\n', encoding='utf8')
    temp.replace(output)
    print(len(articles), 'articles', flush=True)


def main():
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest='action', required=True)
    new = commands.add_parser('new')
    new.add_argument('slug')
    new.add_argument('language', choices=['en','zh','both'])
    commands.add_parser('build')
    preview = commands.add_parser('preview')
    preview.add_argument('--drafts', action='store_true')
    preview.add_argument('--port', type=int, default=8317)
    args = parser.parse_args()
    if args.action == 'new':
        create(args.slug, ['en','zh'] if args.language=='both' else [args.language])
    elif args.action == 'build':
        build(DIST)
        subprocess.run(['node',str(ROOT/'build.cjs')],check=True)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copytree(DIST,tmp,dirs_exist_ok=True)
            build(Path(tmp),args.drafts)
            subprocess.run(['node',str(ROOT/'build.cjs'),'--preview',tmp,str(args.port)],check=True)
            handler = partial(SimpleHTTPRequestHandler,directory=str(Path(tmp)/'preview'))
            with ThreadingHTTPServer(('127.0.0.1',args.port), handler) as server:
                print(f'http://127.0.0.1:{args.port}/en/writing/',flush=True)
                try:
                    server.serve_forever()
                except KeyboardInterrupt:
                    pass


if __name__ == '__main__':
    main()
