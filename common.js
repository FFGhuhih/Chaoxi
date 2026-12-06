const $ = selector => document.querySelector(selector);
const loginModal = $('#loginModal');
function toast(message){const el=document.createElement('div');el.className='toast';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),4200)}
function openLogin(){loginModal?.classList.remove('hidden')}
const authKey='chaoxi-demo-login';
function syncLoginButton(){const button=$('#loginOpen');if(!button)return;const provider=localStorage.getItem(authKey);button.textContent=provider?'登出':'登入';button.setAttribute('aria-label',provider?'登出工作室帳號':'登入工作室帳號')}
syncLoginButton();
$('#loginOpen')?.addEventListener('click',()=>{if(localStorage.getItem(authKey)){localStorage.removeItem(authKey);syncLoginButton();document.dispatchEvent(new CustomEvent('chaoxi-auth-changed'));toast('已登出工作室帳號。')}else openLogin()});
$('#heroLogin')?.addEventListener('click',openLogin);
$('#closeModal')?.addEventListener('click',()=>loginModal.classList.add('hidden'));
loginModal?.addEventListener('click',e=>{if(e.target===loginModal)loginModal.classList.add('hidden')});
document.querySelectorAll('.provider').forEach(button=>button.addEventListener('click',()=>{localStorage.setItem(authKey,button.dataset.provider);syncLoginButton();loginModal?.classList.add('hidden');document.dispatchEvent(new CustomEvent('chaoxi-auth-changed'));toast(`已進入 ${button.dataset.provider} 登入預覽。正式登入仍需連接 OAuth。`)}));
const cookie=$('#cookie');
if(cookie&&!localStorage.getItem('chaoxi-cookie-choice'))cookie.classList.remove('hidden');
function saveCookieChoice(value){localStorage.setItem('chaoxi-cookie-choice',value);document.cookie=`chaoxi-cookie=${value}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`;cookie?.classList.add('hidden')}
$('#acceptCookie')?.addEventListener('click',()=>saveCookieChoice('accepted'));
$('#declineCookie')?.addEventListener('click',()=>saveCookieChoice('declined'));
