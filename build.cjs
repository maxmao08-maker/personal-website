const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=path.join(__dirname,'src'),preview=process.argv[2]==='--preview'
const input=preview?path.resolve(process.argv[3]):src
const out=preview?path.join(input,'preview'):path.join(__dirname,'_site')
if(preview)assert(!input.startsWith(__dirname)&&fs.existsSync(input),'Use the Python preview commands')
const base=new URL(preview?'http://127.0.0.1:'+Number(process.argv[4])+'/':process.env.SITE_URL||'http://127.0.0.1:8319/')
assert((base.protocol==='https:'||['localhost','127.0.0.1'].includes(base.hostname))&&!base.username&&!base.password&&!base.search&&!base.hash)
if(!base.pathname.endsWith('/'))base.pathname+='/'
const read=file=>fs.readFileSync(path.join(src,file),'utf8')
function data(file,name){
  const content=fs.readFileSync(path.join(input,file),'utf8').trim()
  const prefix='const '+name+' = '
  assert(content.startsWith(prefix)&&content.endsWith(';'),file)
  return JSON.parse(content.slice(prefix.length,-1))
}
const catalogue=data('catalogue.js','catalogue'),projectsData=data('projects-data.js','projectsData'),nowData=data('now-data.js','nowData')
for(const records of [catalogue,projectsData]){
  assert.equal(new Set(records.map(x=>x.slug)).size,records.length)
  for(const item of records)assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug))
}
if(!preview)for(const item of [...catalogue,...projectsData,...Object.values(nowData)])assert(item.draft===false,'Refusing unpublished data')
const bio=require('./src/bio.js')(data('about/en.js','aboutEN'),data('about/zh.js','aboutZH'))
const descriptions=JSON.parse(read('descriptions.json'))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const absolute=route=>new URL(route,base).href
const pagesOut=new Map(), sitemap=[]
function write(file,content){
  assert(!pagesOut.has(file),'Duplicate output '+file)
  pagesOut.set(file,content)
}
function generate(lang){
  const zh=lang==='zh',pick=(en,cn)=>zh?cn:en,document={}
  const writingPage=require('./src/writing.js')(catalogue,document)
  const {projectPage,nowPage}=require('./src/archive.js')(pick,projectsData,nowData,document)
const pages=['home','about','writing','projects','now'],keys=['essay','dialogue','reading','film','observation','fragment']
const author=pick('Max (Xinzhi) Mao','茅馨之')
let labels=pick(['Home','About','Writing','Projects','Now'],['首页','关于我','写作','项目','此刻']),cats=pick(['Essays','Philosophy & Dialogues','Reading Notes','Film & Arts','Observations','Fragments'],['思想随笔','哲学与思辨','阅读笔记','影视与艺术','社会观察','思想碎片'])
const link=(p,l)=>'<a class="link" href="#'+p+'">'+l+'</a>',block=(h,p)=>'<h3>'+h+'</h3><p>'+p+'</p>'
const home=()=>'<div class="hero"><small>'+pick('An independent personal space','个人数字空间')+'</small><h1>'+pick('A mind<br>in <i>progress</i>','思考，<br>仍在继续')+'<b>.</b></h1><p>'+pick('An evolving archive of who I am, what I think, and what I create.','在这里，记录我是谁、我在想什么，以及我正在创造什么。')+'</p>'+link('about',pick('More about me','了解我'))+'</div><div class="head"><h2>'+pick('Selected writing','精选文章')+'</h2>'+link('writing',pick('View all writing','全部文章'))+'</div>'+writingPage('',cats,keys,zh,labels[2],author,true)+'<div class="pair">'+['projects','now'].map((p,i)=>'<a href="#'+p+'">'+block(labels[i+3],pick(['Personal, academic, creative and technical projects.','What I’m working on and thinking about.'][i],['个人、学术、创意与技术项目。','近期的计划与思考。'][i]))+'</a>').join('')+'</div>'
const footer='© 2026 ' + author + ' <span class="actions"><button class="link" aria-haspopup="dialog" aria-controls="contact">'+pick('Contact','联系我')+'</button>'+link('home',labels[0])+'</span>'
  function route(token,l=lang){
    if(token==='home')return l==='en'?'':'zh/'
    return l+'/'+token.replace(/^writing\/read\//,'writing/').replace(/^writing\/~/,'writing/category/')+'/'
  }
  function emit(token,body,item,filter){
    const page=token.split('/')[0],current=route(token),other=pick('zh','en')
    const prefix='../'.repeat(current.split('/').length-1)||'./'
    const href=(key,l=lang)=>prefix+route(key,l)
    const version=item&&(item.versions[lang]||item.versions[other])
    const heading=filter||version?.title||labels[pages.indexOf(page)]
    const title=heading+' · '+author
    const summary=version?.description||version?.summary||version?.body?.slice(0,150)||pick(...descriptions[page])
    const canonical=absolute(current),image=absolute('assets/mountains.png')
    const header=`<a class="logo" href="#home">${author}</a><button class="menu" aria-controls="navigation" aria-expanded="false" aria-label="${pick('Menu','菜单')}">☰</button><nav id="navigation">${pages.map((id,i)=>'<a '+(page===id?'class="on" aria-current="page"':'')+' href="#'+id+'">'+labels[i]+'</a>').join('')}<a class="lang" lang="${other}" hreflang="${other}" href="${href(token,other)}">${pick('中文','English')}</a></nav>`
    const schema={'@context':'https://schema.org','@type':page==='home'?'WebSite':page==='about'?'AboutPage':page==='writing'&&item?'Article':'WebPage',
      name:page==='home'?author:heading,url:canonical,inLanguage:lang,description:summary,author:{'@type':'Person',name:'Max (Xinzhi) Mao',alternateName:'茅馨之'}}
    if(item?.published){schema.datePublished=item.published;schema.headline=heading}
    if(item?.updated)schema.dateModified=item.updated
    const html=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(summary)}">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="${canonical}">
${['en','zh','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+absolute(route(token,l==='zh'?'zh':'en'))+'">').join('\n')}
<meta property="og:type" content="${schema['@type']==='Article'?'article':'website'}">
<meta property="og:site_name" content="Max (Xinzhi) Mao · 茅馨之">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${pick('en_NZ','zh_CN')}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${pick('Misty mountains and a lone boat','云山与孤舟')}">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}assets/site.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
${current?'':'<script src="./assets/legacy.js"></script>'}
<script defer src="${prefix}assets/browser.js"></script>
</head><body><header>${header}</header><main>${body}</main><footer>${footer}</footer>
${read('contact.html')}</body></html>`
    write(current+'index.html',html.replace(/href="#([^"]+)"/g,(_,key)=>'href="'+href(key)+'"').replace('src="about/landscape.svg"','src="'+prefix+'assets/landscape.svg"'))
    if(!filter)sitemap.push(canonical)
  }
  emit('home',home())
  emit('about',bio(zh))
  emit('now',nowPage())
  emit('projects',projectPage('',author))
  for(const p of projectsData)emit('projects/'+p.slug,projectPage(p.slug,author),p)
  const writing=key=>writingPage(key,cats,keys,zh,labels[2],author)
  emit('writing',writing(''))
  keys.forEach((key,i)=>emit('writing/~'+key,writing('~'+key),null,cats[i]))
  for(const post of catalogue)emit('writing/read/'+post.slug,writing('read/'+post.slug),post)
}
generate('en')
generate('zh')
for(const file of ['site.css','browser.js','legacy.js','favicon.svg','mountains.png','about/landscape.svg'])
  write('assets/'+path.basename(file),fs.readFileSync(path.join(src,file)))
write('robots.txt','User-agent: *\nDisallow: /\n')
write('.nojekyll','')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.map(url=>'  <url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>\n')
if(fs.existsSync(out)){
  assert(!fs.lstatSync(out).isSymbolicLink()&&fs.existsSync(path.join(out,'.nojekyll')),'Unexpected output directory')
  fs.rmSync(out,{recursive:true})
}
for(const [file,content] of pagesOut){
  const dest=path.join(out,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,content)
}
console.log(sitemap.length+' sitemap entries, '+pagesOut.size+' files for '+base.href)
