/* Preserve old root bookmarks without changing normal static URLs. */
(()=>{
  const path=location.hash.slice(1)
  const about=new URLSearchParams(location.search).get('about')
  if(!path&&!about)return
  let lang='en'
  try{if(localStorage.lang==='zh')lang='zh'}catch{}
  if((!path||path==='about')&&['en','zh'].includes(about))lang=about
  let route=path||'about'
  if(route==='home')route=''
  else if(/^writing\/read\/[a-z0-9-]+$/.test(route))route=route.replace('/read/','/')
  else if(/^writing\/~[a-z]+$/.test(route))route=route.replace('/~','/category/')
  else if(!/^(about|writing|now|projects(?:\/[a-z0-9-]+)?)$/.test(route))return
  const dest=new URL(route?lang+'/'+route+'/':lang==='zh'?'zh/':'./',location.href)
  location.replace(dest.href)
})()
