const $ = selector => document.querySelector(selector);
const loginModal = $('#loginModal');
let loginReturnFocus=null;
if(loginModal){
  const heading=loginModal.querySelector('h2');
  if(heading){heading.id=heading.id||'loginModalHeading';loginModal.setAttribute('aria-labelledby',heading.id)}
  loginModal.setAttribute('role','dialog');
  loginModal.setAttribute('aria-modal','true');
}
const APP_BASE_PATH = location.hostname === 'ffghuhih.github.io' ? '/Chaoxi/' : '/';
const SITE_URL = new URL(APP_BASE_PATH, location.origin).href;
const AUTH_COMPLETE_URL = new URL('auth-complete.html', SITE_URL).href;
const AUTH_REDIRECT_ONCE_KEY = 'chaoxi-auth-redirect-once';
const OWNER_DISCORD_ID = '1091014946554400829';
const SITE_VERSION = 'v1.0.0';
document.querySelectorAll('.site-footer').forEach(footer=>{
  if(footer.querySelector('.site-version'))return;
  const version=document.createElement('span');
  version.className='site-version';
  version.textContent='版本 '+SITE_VERSION;
  footer.append(version);
});
const SUPABASE_URL = 'https://bjnjkmgldlfnxnvkzceq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_etIMNzxEiievRyg1szGpfA_yEPumVtN';
const authClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
window.chaoxiSupabase = authClient;
window.chaoxiAuthUser = null;

function toast(message){
  const el=document.createElement('div');
  el.className='toast';
  el.textContent=message;
  document.body.append(el);
  setTimeout(()=>el.remove(),4200);
}
function openLogin(){
  if(!loginModal)return;
  loginReturnFocus=document.activeElement;
  loginModal.classList.remove('hidden');
  requestAnimationFrame(()=>loginModal.querySelector('button:not([disabled]),a[href],input:not([disabled])')?.focus());
}
function closeLogin(){
  if(!loginModal)return;
  loginModal.classList.add('hidden');
  if(loginReturnFocus instanceof HTMLElement)loginReturnFocus.focus();
}
let adminNavCheckedUser='';
async function syncAdminNav(user){
  document.querySelector('#adminNavLink')?.remove();
  if(!user||!authClient)return;
  const account=getDiscordAccount(user);
  let role=account.id===OWNER_DISCORD_ID?'owner':null;
  if(!role){
    if(adminNavCheckedUser===user.id)return;
    adminNavCheckedUser=user.id;
    try{
      const {data,error}=await authClient.functions.invoke('admin-api',{body:{action:'myRole'}});
      if(error||!data){adminNavCheckedUser='';return}
      role=data.role;
    }catch(error){adminNavCheckedUser='';console.warn('Admin role check unavailable:',error);return}
  }
  if(!['owner','admin'].includes(role)||window.chaoxiAuthUser?.id!==user.id)return;
  const nav=document.querySelector('.nav-links')||document.querySelector('.nav');
  if(!nav)return;
  const link=document.createElement('a');
  link.id='adminNavLink';
  link.className='admin-nav-item';
  link.href=APP_BASE_PATH+'admin/';
  link.textContent='管理面板';
  nav.append(link);
}
function publishAuthState(user){
  window.chaoxiAuthUser=user||null;
  if(!user)adminNavCheckedUser='';
  syncLoginButton();
  document.dispatchEvent(new CustomEvent('chaoxi-auth-changed',{detail:{user:user||null}}));
  syncAdminNav(user||null);
}
function getDiscordAccount(user){
  const identity=user?.identities?.find(item=>item.provider==='discord');
  const data=identity?.identity_data||user?.user_metadata||{};
  const name=data.global_name||data.username||data.preferred_username||data.full_name||data.name||'Discord 使用者';
  const id=identity?.provider_id||identity?.identity_data?.provider_id||identity?.identity_data?.sub||identity?.identity_data?.id||user?.user_metadata?.provider_id||user?.user_metadata?.discord_id||user?.user_metadata?.sub||user?.user_metadata?.id||'尚未取得';
  const avatar=data.avatar&&id!=='尚未取得'
    ? `https://cdn.discordapp.com/avatars/${encodeURIComponent(id)}/${encodeURIComponent(data.avatar)}.png?size=64`
    : '';
  return {name:String(name),id:String(id),avatar};
}
function syncLoginButton(){
  const button=$('#loginOpen');
  if(!button)return;
  const user=window.chaoxiAuthUser;
  const signedIn=Boolean(user);
  button.textContent=signedIn?'登出':'登入';
  button.setAttribute('aria-label',signedIn?'登出工作室帳號':'登入工作室帳號');
  let info=$('#accountInfo');
  if(!signedIn){info?.remove();return}
  if(!info){
    info=document.createElement('span');
    info.id='accountInfo';
    info.className='account-meta';
    info.setAttribute('aria-label','已登入的 Discord 帳號');
    const avatarNode=document.createElement('img');
    avatarNode.className='account-avatar';
    avatarNode.alt='';
    avatarNode.referrerPolicy='no-referrer';
    const nameWrap=document.createElement('span');
    nameWrap.className='account-text';
    const nameNode=document.createElement('span');
    nameNode.className='account-name';
    const idNode=document.createElement('span');
    idNode.className='account-id';
    nameWrap.append(nameNode,idNode);
    info.append(avatarNode,nameWrap);
    button.parentElement?.insertBefore(info,button);
  }
  const account=getDiscordAccount(user);
  info.querySelector('.account-name').textContent=account.name;
  info.querySelector('.account-id').textContent='ID '+account.id;
  const avatar=info.querySelector('.account-avatar');
  avatar.src=account.avatar||'';
  avatar.classList.toggle('has-avatar',Boolean(account.avatar));
  info.title=account.name+' · Discord ID '+account.id;
}

function initScrollReveal(){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const targets=document.querySelectorAll(
    'main > .hero .hero-copy, main > .hero .hero-art, main > .featured-test, main > .section, main > .page-head, main .catalog-card, main .directory-aside, main .exam-panel, main .result-panel'
  );
  if(!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('is-visible'));return}
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:'0px 0px -7% 0px'});
  targets.forEach((el,index)=>{
    el.classList.add('reveal');
    if(el.matches('.hero-copy,.catalog-card,.exam-panel'))el.classList.add('reveal--left');
    if(el.matches('.hero-art,.directory-aside'))el.classList.add('reveal--right');
    el.style.setProperty('--reveal-delay',`${(index%4)*100}ms`);
    observer.observe(el);
  });
}
initScrollReveal();
localStorage.removeItem('chaoxi-demo-login');
syncLoginButton();

if(authClient){
  authClient.auth.onAuthStateChange((_event,session)=>publishAuthState(session?.user||null));
  authClient.auth.getSession().then(({data,error})=>{
    if(error)toast('讀取登入狀態失敗，請重新整理頁面。');
    publishAuthState(data?.session?.user||null);
  });
}else{
  console.error('Supabase JS client did not load.');
}

$('#loginOpen')?.addEventListener('click',async()=>{
  if(window.chaoxiAuthUser){
    const {error}=await authClient.auth.signOut();
    if(error)toast('登出失敗，請稍後再試。');
    else toast('已登出工作室帳號。');
  }else openLogin();
});
$('#heroLogin')?.addEventListener('click',openLogin);
$('#closeModal')?.addEventListener('click',closeLogin);
loginModal?.addEventListener('click',e=>{if(e.target===loginModal)closeLogin()});
document.addEventListener('keydown',event=>{
  if(!loginModal||loginModal.classList.contains('hidden'))return;
  if(event.key==='Escape'){event.preventDefault();closeLogin();return}
  if(event.key!=='Tab')return;
  const focusable=[...loginModal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')];
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});

document.querySelectorAll('.provider').forEach(button=>button.addEventListener('click',async()=>{
  if(!authClient){
    toast('登入服務尚未載入，請重新整理後再試。');
    return;
  }
  button.disabled=true;
  const redirectTicket=`${Date.now()}.${crypto.randomUUID?.()||Math.random().toString(36).slice(2)}`;
  try{sessionStorage.setItem(AUTH_REDIRECT_ONCE_KEY,redirectTicket)}catch{
    button.disabled=false;
    toast('瀏覽器未允許暫存登入回跳狀態，請檢查網站 Cookie 與儲存權限。');
    return;
  }
  const {error}=await authClient.auth.signInWithOAuth({
    provider:'discord',
    options:{redirectTo:AUTH_COMPLETE_URL,scopes:'identify guilds.members.read'}
  });
  if(error){
    sessionStorage.removeItem(AUTH_REDIRECT_ONCE_KEY);
    button.disabled=false;
    toast('Discord 登入啟動失敗：'+error.message);
  }
}));

const cookie=$('#cookie');
cookie?.setAttribute('role','region');
cookie?.setAttribute('aria-label','Cookie 選擇');
const CONSENT_COOKIE='chaoxi-cookie-choice';
function readCookie(name){
  const prefix=encodeURIComponent(name)+'=';
  const item=document.cookie.split('; ').find(part=>part.startsWith(prefix));
  return item?decodeURIComponent(item.slice(prefix.length)):null;
}
function writeConsent(value){
  const secure=location.protocol==='https:'?'; Secure':'';
  document.cookie=`${CONSENT_COOKIE}=${encodeURIComponent(value)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
}
function currentConsent(){
  const current=readCookie(CONSENT_COOKIE)||readCookie('chaoxi-cookie');
  if(current==='accepted'||current==='declined')return current;
  try{
    const legacy=localStorage.getItem('chaoxi-cookie-choice');
    if(legacy==='accepted'||legacy==='declined'){
      writeConsent(legacy);
      localStorage.removeItem('chaoxi-cookie-choice');
      return legacy;
    }
  }catch(error){console.warn('Local consent migration unavailable:',error)}
  return null;
}
if(cookie&&!currentConsent())cookie.classList.remove('hidden');
function saveCookieChoice(value){
  writeConsent(value);
  try{localStorage.removeItem('chaoxi-cookie-choice')}catch{}
  cookie?.classList.add('hidden');
}
$('#acceptCookie')?.addEventListener('click',()=>saveCookieChoice('accepted'));
$('#declineCookie')?.addEventListener('click',()=>saveCookieChoice('declined'));
