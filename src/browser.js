const zh=document.documentElement.lang==='zh',pick=(en,cn)=>zh?cn:en
const contact=document.querySelector('#contact'),feedback=contact.querySelector('.feedback')
function openContact(){
  feedback.textContent=''
  contact.querySelector('.dismiss').ariaLabel=pick('Close','关闭')
  contact.querySelector('.copy span').textContent=pick('Copy email address','复制邮箱地址')
  contact.showModal()
  contact.getBoundingClientRect()
  contact.classList.add('visible')
}
function closeContact(){
  if(!contact.classList.contains('visible'))return
  contact.classList.remove('visible')
  const finish=()=>{if(!contact.classList.contains('visible'))contact.close()}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish()
  else setTimeout(finish,210)
}
contact.querySelector('.dismiss').onclick=closeContact
contact.oncancel=e=>{e.preventDefault();closeContact()}
contact.onclick=e=>{if(e.target===contact)closeContact()}
contact.querySelector('.copy').onclick=async()=>{
  const mail=contact.querySelector('.mail')
  try{
    await navigator.clipboard.writeText(mail.textContent)
    feedback.textContent=pick('Email copied.','邮箱地址已复制。')
  }catch{
    const range=document.createRange()
    range.selectNodeContents(mail)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    feedback.textContent=copied?pick('Email copied.','邮箱地址已复制。'):pick('Select the address above and copy it manually.','请选中上方邮箱地址并手动复制。')
  }
}
const menu=document.querySelector('.menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('show'))
document.querySelector('footer button').onclick=openContact
try {localStorage.lang=zh?'zh':'en'} catch {}
