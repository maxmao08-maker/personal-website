module.exports=function(catalogue, document){
function writingPage(route, categories, ids, zh, label, author, selected=false) {
  const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const local = (en,cn) => zh ? cn : en
  const version = post => post.versions[local('en','zh')] ? local('en','zh') : local('zh','en')
  const category = post => categories[ids.indexOf(post.category)]
  const stamp = post => post.draft ? local('Draft','草稿') : '<time datetime="'+post.published+'">'+post.published+'</time>'
  const back = '<a class="link" href="#writing">'+local('All writing','全部文章')+'</a>'
  if(route.startsWith('read/')){
    const post = catalogue.find(item=>'read/'+item.slug===route)
    if(!post)return '<article><p>'+local('This article is unavailable.','此文章暂不可用。')+'</p>'+back+'</article>'
    const lang = version(post), text = post.versions[lang]
    document.title = text.title+' · '+author
    const updated = post.updated ? ' · '+local('Updated ','更新于 ')+'<time datetime="'+post.updated+'">'+post.updated+'</time>' : ''
    const body = text.body.split(/\n[ \t]*\n+/).map(block=>{
      if(block.startsWith('## '))return '<h2>'+esc(block.slice(3))+'</h2>'
      if(block.startsWith('> '))return '<blockquote><p>'+esc(block.slice(2))+'</p></blockquote>'
      return '<p>'+esc(block)+'</p>'
    }).join('')
    return `<article class="reading"><small><a href="#writing/~${post.category}">${category(post)}</a> · ${stamp(post)}${updated}</small>
      <div lang="${lang}"><h1>${esc(text.title)}</h1>
      ${text.summary?'<p class="abstract">'+esc(text.summary)+'</p>':''}
      ${post.cover?'<img src="'+post.cover+'" alt="">':''}
      ${body}</div>
      ${post.tags.length?'<p class="topics">'+post.tags.map(esc).join('  ·  ')+'</p>':''}
      ${back}</article>`
  }
  const filter=route.startsWith('~') ? ids.indexOf(route.slice(1)) : -1
  const filters=[local('All','全部'),...categories].map((name,i)=>
    `<a ${filter===i-1?'class="on" aria-current="page"':''} href="#writing${i?'/~'+ids[i-1]:''}">${name}</a>`).join('')
  const rows=(selected?catalogue.slice(0,3):catalogue).filter(post=>filter<0||post.category===ids[filter]).map(post=>{
    const lang=version(post)
    return `<a class="row" href="#writing/read/${post.slug}"><span>${category(post)}</span><strong lang="${lang}">${esc(post.versions[lang].title)}</strong><small>${stamp(post)}</small></a>`
  }).join('')
  if(selected)return rows
  const empty=local('Writings will appear here as they take shape.','文字将在逐渐成形之后，于此呈现。')
  return `<div class="archive"><h1>${label}</h1><div class="filters">${filters}</div>${rows||'<p class="quiet">'+empty+'</p>'}</div>`
}

return writingPage
}
