module.exports=function(pick,projectsData,nowData,document){
const safeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const prose=s=>s.split(/\n\s*\n/).map(p=>'<p>'+safeText(p)+'</p>').join('')
const when=s=>'<time datetime="'+s+'">'+s+'</time>'
const draftLabel=p=>p.draft?pick('Draft · ','草稿 · '):''
function projectPage(slug,author){
  const phases={'in-development':pick('In Development','开发中'),planned:pick('Planned','计划中'),'in-progress':pick('In Progress','进行中'),completed:pick('Completed','已完成'),'on-hold':pick('On Hold','已暂停'),archived:pick('Archived','已归档')}
  const language=p=>p.versions[pick('en','zh')]?pick('en','zh'):pick('zh','en')
  const title=pick('Projects','项目')
  if(!slug){
    const rows=projectsData.map(p=>{
      const lang=language(p),v=p.versions[lang]
      return `<a class="row" href="#projects/${p.slug}"><span lang="${lang}">${safeText(v.category)}</span><strong lang="${lang}">${safeText(v.title)}<span class="synopsis">${safeText(v.description)}</span></strong><small>${draftLabel(p)}${phases[p.state]}</small></a>`
    }).join('')
    return `<section class="archive projects"><h1>${title}</h1>${rows||'<p class="quiet">'+pick('Projects will appear here as ideas take shape.','想法逐渐成形，项目也将在此呈现。')+'</p>'}</section>`
  }
  const p=projectsData.find(item=>item.slug===slug)
  const back='<a class="link" href="#projects">'+title+'</a>'
  if(!p)return '<article><p>'+pick('Project unavailable.','项目暂不可用。')+'</p>'+back+'</article>'
  const lang=language(p),v=p.versions[lang]
  document.title=v.title+' · '+author
  const events=(items,heading)=>items.length?`<section><h2>${heading}</h2>${items.map(i=>'<p>'+(i.date?when(i.date)+' · ':'')+safeText(i.text)+'</p>').join('')}</section>`:''
  const projectDate=value=>value.length===7
    ? '<time datetime="'+value+'">'+new Intl.DateTimeFormat(pick('en-NZ','zh-CN'),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'-01T00:00:00Z'))+'</time>'
    : when(value)
  const dates=[p.start&&pick('Started ','开始 ')+projectDate(p.start),p.completion&&pick('Completed ','完成 ')+projectDate(p.completion)].filter(Boolean).join(' · ')
  return `<article class="reading journal">
    <small>${draftLabel(p)}${phases[p.state]} · <span lang="${lang}">${safeText(v.category)}</span></small>
    <h1 lang="${lang}">${safeText(v.title)}</h1>
    ${dates?'<div class="dates">'+dates+'</div>':''}
    <p class="abstract" lang="${lang}">${safeText(v.description)}</p>
    ${p.cover?'<img alt="" src="'+p.cover+'">':''}
    <div lang="${lang}">${prose(v.introduction)}
    ${events(v.milestones,lang==='en'?'Milestones':'里程碑')}
    ${events(v.updates,lang==='en'?'Updates':'项目动态')}
    ${v.links.map(l=>'<p><a class="link" target="_blank" rel="noopener noreferrer" href="'+safeText(l.url)+'">'+safeText(l.label)+'</a></p>').join('')}</div>
    ${back}</article>`
}
function nowPage(){
  const headings={focus:['Current focus','近期关注'],learning:['Learning and exploration','学习与探索'],projects:['Ongoing projects','进行中的项目'],reading:['Reading and interests','阅读与兴趣'],reflections:['Recent reflections','近期思考'],plans:['Future plans','未来计划']}
  const lang=pick('en','zh')
  const sections=Object.entries(headings).map(([key,label])=>{
    const item=nowData[key]
    return item?.[lang]?`<section><h2>${draftLabel(item)}${pick(...label)}</h2>${prose(item[lang])}</section>`:''
  }).join('')
  const date=nowData.updated
  return `<article class="journal reading"><h1>${pick('Now','此刻')}</h1>
    ${sections&&date?'<div class="dates">'+draftLabel(date)+pick('Last updated ','最后更新 ')+when(date.date)+'</div>':''}
    ${sections||'<p class="abstract">'+pick('No updates yet.','暂无更新。')+'</p>'}</article>`
}

return {projectPage, nowPage}
}
