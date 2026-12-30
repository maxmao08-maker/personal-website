module.exports=function(aboutEN, aboutZH){
function renderAbout(chinese){
  const data=chinese?aboutZH:aboutEN
  const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const paragraphs=items=>items.map(item=>item.quote?
    '<blockquote><p>'+escape(item.quote)+'</p></blockquote>':'<p>'+escape(item)+'</p>').join('')
  return `<div class="bio">
    <section class="intro" aria-labelledby="intro-heading">
      <small>${chinese?'关于我 / 个人简介':'ABOUT / INTRODUCTION'}</small>
      <h1 id="intro-heading">${chinese?'我是谁。':'Who I am.'}</h1>
      <div class="prose">${paragraphs(data.intro)}</div>
    </section>
    ${data.chapters.map((chapter,index)=>`
      <article aria-labelledby="chapter-${index}">
        <small>${chinese?'关于我 / 成长历程':'ABOUT / THE PERSONAL JOURNEY'}</small>
        <h2 id="chapter-${index}" lang="en">${escape(chapter.title).replace('The First ','The First <br>')}.</h2>
        <div class="subtitle" lang="zh">${escape(chapter.subtitle)}</div>
        <img src="about/landscape.svg" width="1388" height="470" alt="">
        <ol aria-label="${chinese?'成长足迹':'Places lived'}">${chapter.cities.map(city=>'<li>'+escape(city)+'</li>').join('')}</ol>
        <div class="prose">${paragraphs(chapter.paragraphs)}<p class="ending"><em>${escape(chapter.ending)}</em></p></div>
      </article>`).join('')}
  </div>`
}

return renderAbout
}
