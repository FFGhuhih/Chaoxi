const $ = selector => document.querySelector(selector);
console.log('%c停手！','color:#ff2525;font-size:42px;font-weight:900;text-shadow:1px 1px 0 #111,2px 2px 0 #111');
console.log('%c這是瀏覽器提供給開發人員使用的工具。請勿在此貼上陌生人提供的程式碼或指令，否則可能讓對方操作你的帳號，或取得 Discord 登入工作階段。官方人員不會要求你貼上程式碼。','color:#f2f2f2;font-size:16px;font-weight:600;line-height:1.6');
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
const DISCORD_PROVIDER_TOKEN_PREFIX='chaoxi-discord-provider-token:';
const DISCORD_PROVIDER_TOKEN_MAX_AGE=7*24*60*60*1000;
const OWNER_DISCORD_ID = '1091014946554400829';
const SITE_VERSION = 'v0.0.12';
const isMaintenancePage=document.body.dataset.maintenancePage==='true';
document.querySelectorAll('.site-footer').forEach(footer=>{
  if(footer.querySelector('.site-version'))return;
  const version=document.createElement('button');
  version.type='button';
  version.className='site-version';
  version.textContent='版本 '+SITE_VERSION;
  version.title=isMaintenancePage?'網站版本':'連點十次開啟測試模式';
  version.setAttribute('aria-label',isMaintenancePage?'網站版本 '+SITE_VERSION:'網站版本 '+SITE_VERSION+'；連點十次開啟測試模式');
  footer.append(version);
});
const SUPABASE_URL = 'https://bjnjkmgldlfnxnvkzceq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_etIMNzxEiievRyg1szGpfA_yEPumVtN';
const TEST_MODE_KEY='chaoxi-test-mode-v1';
const TEST_CODE_KEY='chaoxi-test-access-code-v1';
const TEST_GUILDS=['1335338341847269426','1279078049035321398'];
const TEST_IDENTITIES={
  loggedOut:{key:'loggedOut',label:'無登入',loggedIn:false,role:'user',guilds:[]},
  loggedIn:{key:'loggedIn',label:'已登入',loggedIn:true,role:'user',guilds:[]},
  allGuilds:{key:'allGuilds',label:'已登入且加入所有群組',loggedIn:true,role:'user',guilds:TEST_GUILDS},
  admin:{key:'admin',label:'管理員',loggedIn:true,role:'admin',guilds:TEST_GUILDS},
  owner:{key:'owner',label:'擁有者',loggedIn:true,role:'owner',guilds:TEST_GUILDS}
};
function getTestIdentity(){
  try{const saved=JSON.parse(sessionStorage.getItem(TEST_MODE_KEY)||'null');return saved?.active&&TEST_IDENTITIES[saved.identity]?TEST_IDENTITIES[saved.identity]:null}catch{return null}
}
function saveTestIdentity(identity){sessionStorage.setItem(TEST_MODE_KEY,JSON.stringify({active:true,identity}))}
function generateTestCode(previous=''){
  let code='';
  do{const values=new Uint32Array(1);crypto.getRandomValues(values);code=String(100000+(values[0]%900000))}while(code===previous);
  return code;
}
function getOrCreateTestCode(){
  let saved=localStorage.getItem(TEST_CODE_KEY);
  if(!/^\d{6}$/.test(saved||'')){saved=generateTestCode();localStorage.setItem(TEST_CODE_KEY,saved)}
  return saved;
}
function rotateTestCode(usedCode){
  if(localStorage.getItem(TEST_CODE_KEY)!==usedCode)return false;
  localStorage.setItem(TEST_CODE_KEY,generateTestCode(usedCode));
  return true;
}
function testUser(identity){
  if(!identity?.loggedIn)return null;
  const discordId=identity.key==='owner'?OWNER_DISCORD_ID:identity.key==='admin'?'900000000000000002':identity.key==='allGuilds'?'900000000000000003':'900000000000000004';
  const name=identity.key==='owner'?'測試擁有者':identity.key==='admin'?'測試管理員':identity.key==='allGuilds'?'測試全群組成員':'測試登入使用者';
  return {id:'test-'+identity.key,identities:[{provider:'discord',provider_id:discordId,identity_data:{provider_id:discordId,username:name,global_name:name}}],user_metadata:{username:name,global_name:name}};
}
function createTestClient(){
  const makeSession=()=>{const identity=getTestIdentity();const user=testUser(identity);return user?{access_token:'test-mode-only',provider_token:'test-mode-only',user}:null};
  const mock={
    auth:{
      getSession:async()=>({data:{session:makeSession()},error:null}),
      getUser:async()=>({data:{user:makeSession()?.user||null},error:null}),
      onAuthStateChange:callback=>{queueMicrotask(()=>callback('INITIAL_SESSION',makeSession()));return{data:{subscription:{unsubscribe(){}}}}},
      signOut:async()=>{saveTestIdentity('loggedOut');location.reload();return{error:null}},
      signInWithOAuth:async()=>{saveTestIdentity('loggedIn');location.reload();return{data:{},error:null}}
    },
    functions:{invoke:async(name,{body={}}={})=>{
      const identity=getTestIdentity()||TEST_IDENTITIES.loggedOut;
      const user=testUser(identity);
      const discordId=user?getDiscordAccount(user).id:'';
      const canManage=identity.role==='admin'||identity.role==='owner';
      const joined=identity.guilds.includes(String(body.guild_id||''));
      const fakeAttempts=[{id:'test-attempt-1001',discord_id:'900000000000000101',display_name:'測試成員甲',category:'建模(Blender)',level:'B:基礎',correct_count:16,total_questions:20,score:80,submitted_at:new Date().toISOString(),violation_count:1,sheet_synced:false}];
      if(name==='submit-quiz')return{data:{attempt_id:'test-attempt-local',score:80,correct_count:16,sheet_synced:false,test_mode:true},error:null};
      if(name!=='admin-api')return{data:{test_mode:true},error:null};
      switch(body.action){
        case'myRole':return{data:{role:identity.role,test_mode:true},error:null};
        case'quizStatus':return{data:{role:identity.role,can_start:Boolean(user),opens_at:'2026-12-11T10:00:00.000Z',next_available_at:null,block_reason:null,test_mode:true},error:null};
        case'verifyGuild':return{data:{member:joined,guild_name:body.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器',discord_id:discordId,display_name:user?getDiscordAccount(user).name:'測試使用者',nickname:null,joined_at:'2026-01-01T00:00:00.000Z',discord_role_names:identity.role==='owner'?['伺服器擁有者']:identity.role==='admin'?['管理員']:identity.key==='allGuilds'?['測試成員']:[],discord_role_names_ready:true,workspace_role:identity.role==='owner'?'owner':identity.role==='admin'?'admin':'member',site_role:identity.role,can_manage:canManage,can_assign_workspace_roles:canManage,announcements:[{id:'test-announcement',title:'測試模式公告',body:'這是僅供畫面測試的假資料，不會寫入正式網站。',created_at:new Date().toISOString()}],test_mode:true},error:null};
        case'workspaceDashboard':return canManage?{data:{can_manage:true,can_assign_workspace_roles:true,discord_role_names_ready:true,members:[{discord_id:discordId,display_name:'測試管理身分',nickname:null,discord_role_names:identity.role==='owner'?['伺服器擁有者']:['管理員'],joined_at:'2026-01-01T00:00:00.000Z',last_verified_at:new Date().toISOString()},{discord_id:'900000000000000101',display_name:'測試成員甲',nickname:'測試暱稱',discord_role_names:['測試成員'],joined_at:'2026-02-01T00:00:00.000Z',last_verified_at:new Date().toISOString()}],workspace_roles:[],announcements:[{id:'test-announcement',title:'測試模式公告',body:'這是僅供畫面測試的假資料，不會寫入正式網站。',created_at:new Date().toISOString()}],attempts:body.guild_id==='1279078049035321398'?fakeAttempts:[],test_mode:true},error:null}:{data:{error:'你沒有此工作室的管理權限。'},error:null};
        case'dashboard':return canManage?{data:{role:identity.role,users:[{discord_id:discordId,display_name:'測試管理身分',role:identity.role,created_at:new Date().toISOString(),last_seen_at:new Date().toISOString()},{discord_id:'900000000000000101',display_name:'測試成員甲',role:'user',created_at:new Date().toISOString(),last_seen_at:new Date().toISOString()}],attempts:fakeAttempts,workspace_roles:[],workspace_announcements:[],test_mode:true},error:null}:{data:{error:'測試身分沒有網站管理權限。'},error:null};
        case'attemptDetails':return{data:{role:identity.role,attempt:{...fakeAttempts[0],integrity_events:[]},answers:[],test_mode:true},error:null};
        case'myAttempt':return{data:{role:identity.role,attempt:{id:body.attempt_id,category:'建模(Blender)',level:'B:基礎',correct_count:16,total_questions:20,score:80,submitted_at:new Date().toISOString(),sheet_synced:false,test_mode:true}},error:null};
        case'setAdmin':case'setWorkspaceOwner':case'setWorkspaceRole':case'saveWorkspaceAnnouncement':case'deleteWorkspaceAnnouncement':return{data:{saved:true,test_mode:true},error:null};
        default:return{data:{test_mode:true},error:null};
      }
    }}
  };
  return mock;
}
const activeTestIdentity=getTestIdentity();
window.chaoxiTestMode=activeTestIdentity?{active:true,identity:activeTestIdentity.key,label:activeTestIdentity.label}:null;
import(new URL(APP_BASE_PATH+'ocean-background.bundle.js',location.origin).href).catch(error=>console.warn('海景背景載入失敗：',error));
if(!window.chaoxiTestMode?.active&&location.hostname.endsWith('vercel.app')){
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
  const analyticsScript=document.createElement('script');
  analyticsScript.defer=true;
  analyticsScript.src='/_vercel/insights/script.js';
  document.head.append(analyticsScript);
}
const authClient = activeTestIdentity?createTestClient():window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
window.chaoxiSupabase = authClient;
window.chaoxiAuthUser = null;
window.chaoxiStoreDiscordProviderToken=session=>{
  const userId=session?.user?.id,token=session?.provider_token;
  if(!userId||!token||window.chaoxiTestMode?.active)return false;
  try{
    const key=DISCORD_PROVIDER_TOKEN_PREFIX+userId;
    if(localStorage.getItem(key+':rejected')===token)return false;
    const previous=JSON.parse(localStorage.getItem(key)||'null');
    if(previous?.token===token)return Number.isFinite(previous.savedAt)&&Date.now()-previous.savedAt<=DISCORD_PROVIDER_TOKEN_MAX_AGE;
    localStorage.removeItem(key+':rejected');
    localStorage.setItem(key,JSON.stringify({token,savedAt:Date.now()}));
    return true
  }catch(error){console.warn('Discord 成員查詢授權無法儲存：',error);return false}
};
window.chaoxiGetDiscordProviderToken=(userId,session)=>{
  if(window.chaoxiTestMode?.active)return session?.provider_token||null;
  if(session?.provider_token){
    const stored=window.chaoxiStoreDiscordProviderToken(session);
    if(stored)return session.provider_token;
  }
  if(!userId)return null;
  try{
    const key=DISCORD_PROVIDER_TOKEN_PREFIX+userId;
    if(session?.provider_token&&localStorage.getItem(key+':rejected')===session.provider_token)return null;
    const saved=JSON.parse(localStorage.getItem(key)||'null');
    if(!saved?.token||!Number.isFinite(saved.savedAt)||Date.now()-saved.savedAt>DISCORD_PROVIDER_TOKEN_MAX_AGE){localStorage.removeItem(key);return null}
    return saved.token;
  }catch{return null}
};
window.chaoxiClearDiscordProviderToken=(userId,rejectedToken=null)=>{
  if(!userId)return;
  try{
    const key=DISCORD_PROVIDER_TOKEN_PREFIX+userId;
    localStorage.removeItem(key);
    if(rejectedToken)localStorage.setItem(key+':rejected',rejectedToken);
    else localStorage.removeItem(key+':rejected');
  }catch{}
};

function toast(message){
  const el=document.createElement('div');
  el.className='toast';
  el.setAttribute('role','status');
  el.setAttribute('aria-live','polite');
  el.textContent=message;
  document.body.append(el);
  setTimeout(()=>el.remove(),4200);
}
function openLogin(){
  if(!loginModal)return;
  loginReturnFocus=document.activeElement;
  loginModal.classList.remove('hidden');
  document.body.classList.add('login-modal-open');
  requestAnimationFrame(()=>loginModal.querySelector('button:not([disabled]),a[href],input:not([disabled])')?.focus());
}
function closeLogin(){
  if(!loginModal)return;
  loginModal.classList.add('hidden');
  document.body.classList.remove('login-modal-open');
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
  if(!['owner','developer','chief_admin','admin'].includes(role)||window.chaoxiAuthUser?.id!==user.id)return;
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
function closeTestPicker(){document.querySelector('.test-mode-picker')?.remove()}
function openTestCodePrompt(){
  closeTestPicker();
  const overlay=document.createElement('div');
  overlay.className='test-mode-picker';
  overlay.innerHTML='<section class="test-mode-dialog test-code-dialog" role="dialog" aria-modal="true" aria-labelledby="testCodeTitle"><button type="button" class="test-mode-close" aria-label="關閉測試模式驗證">關閉</button><p class="eyebrow">LOCAL PREVIEW ACCESS</p><h2 id="testCodeTitle">輸入六位測試碼</h2><p class="test-mode-description">測試碼由管理面板產生，每組只能使用一次。輸入後會立即輪替成新碼。</p><form class="test-code-form"><label for="testCodeInput">測試碼</label><input id="testCodeInput" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" minlength="6" required><p class="test-code-error" role="alert"></p><button class="test-code-submit" type="submit">驗證並繼續</button></form></section>';
  document.body.append(overlay);
  const input=overlay.querySelector('#testCodeInput');
  overlay.querySelector('.test-mode-close').addEventListener('click',closeTestPicker);
  overlay.addEventListener('click',event=>{if(event.target===overlay)closeTestPicker()});
  overlay.querySelector('.test-code-form').addEventListener('submit',event=>{
    event.preventDefault();
    const entered=input.value.trim();
    const error=overlay.querySelector('.test-code-error');
    if(!/^\d{6}$/.test(entered)){error.textContent='請輸入完整的六位數字測試碼。';return}
    if(!rotateTestCode(entered)){error.textContent='測試碼錯誤或已使用，請向管理面板取得目前有效的測試碼。';input.select();return}
    closeTestPicker();
    openTestPicker();
  });
  overlay.addEventListener('keydown',event=>{if(event.key==='Escape')closeTestPicker()});
  input.focus();
}
function openTestPicker(){
  closeTestPicker();
  const overlay=document.createElement('div');
  overlay.className='test-mode-picker';
  overlay.innerHTML='<section class="test-mode-dialog" role="dialog" aria-modal="true" aria-labelledby="testModeTitle"><button type="button" class="test-mode-close" aria-label="關閉測試模式選單">關閉</button><p class="eyebrow">LOCAL PREVIEW</p><h2 id="testModeTitle">選擇測試身分</h2><p class="test-mode-description">測試模式使用本機假資料，不連線正式資料服務，也不會寫入正式資料。</p><div class="test-mode-options">'+Object.values(TEST_IDENTITIES).map(item=>'<button type="button" class="test-mode-option" data-test-identity="'+item.key+'"><strong>'+item.label+'</strong><span>'+({loggedOut:'查看未登入狀態',loggedIn:'查看已登入但尚未加入工作室',allGuilds:'查看兩個工作室成員頁',admin:'查看管理面板與管理功能',owner:'查看 Owner 專屬功能'})[item.key]+'</span></button>').join('')+'</div><button type="button" class="test-mode-exit">離開測試模式</button></section>';
  document.body.append(overlay);
  overlay.querySelector('.test-mode-close').addEventListener('click',closeTestPicker);
  overlay.querySelector('.test-mode-exit').addEventListener('click',()=>{sessionStorage.removeItem(TEST_MODE_KEY);location.reload()});
  overlay.querySelectorAll('[data-test-identity]').forEach(button=>button.addEventListener('click',()=>{saveTestIdentity(button.dataset.testIdentity);location.reload()}));
  overlay.addEventListener('click',event=>{if(event.target===overlay)closeTestPicker()});
  overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){closeTestPicker();return}if(event.key!=='Tab')return;const focusable=[...overlay.querySelectorAll('button:not([disabled])')];const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}});
  overlay.querySelector('.test-mode-close').focus();
}
function showTestModeBanner(){
  if(!window.chaoxiTestMode)return;
  const banner=document.createElement('aside');
  banner.className='test-mode-banner';
  banner.setAttribute('role','status');
  banner.innerHTML='<strong>測試模式</strong><span>身分：'+window.chaoxiTestMode.label+'；僅使用本機假資料，不會影響正式資料。</span><button type="button" data-test-switch>切換身分</button><button type="button" data-test-exit>退出測試</button>';
  document.body.insertBefore(banner,document.body.firstChild);
  banner.querySelector('[data-test-switch]').addEventListener('click',openTestPicker);
  banner.querySelector('[data-test-exit]').addEventListener('click',()=>{sessionStorage.removeItem(TEST_MODE_KEY);location.reload()});
}
showTestModeBanner();
document.querySelectorAll('.site-version').forEach(button=>{
  let clicks=0,lastClick=0;
  button.addEventListener('click',()=>{
    const now=Date.now();
    clicks=now-lastClick>2500?1:clicks+1;
    lastClick=now;
    if(clicks>=10){clicks=0;if(document.body.dataset.maintenancePage==='true')openLogin();else openTestCodePrompt()}
  });
});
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
let identityCardModal=null;
let identityCardRenderer=null;
let identityCardModulePromise=null;
let identityCardGeneration=0;
let identityCardReturnFocus=null;
function ensureIdentityCardModal(){
  if(identityCardModal)return identityCardModal;
  const modal=document.createElement('div');
  modal.id='identityCardModal';
  modal.className='identity-card-backdrop hidden';
  modal.innerHTML='<section class="identity-card-dialog" role="dialog" aria-modal="true" aria-labelledby="identityCardTitle"><button type="button" class="identity-card-close" aria-label="關閉身分牌">×</button><div class="identity-card-art"><canvas class="identity-card-canvas" aria-label="會隨指標移動呈現彩虹全息浮雕的身分牌圖案"></canvas><span class="identity-card-art-caption">CHAOXI STUDIO · HOLOGRAPHIC ID</span></div><div class="identity-card-details"><p class="eyebrow">CHAOXI STUDIO · IDENTITY</p><h2 id="identityCardTitle">身分牌</h2><div class="identity-card-person"><img class="identity-card-avatar" alt="" referrerpolicy="no-referrer"><div><strong class="identity-card-name"></strong><span class="identity-card-account"></span></div></div><section class="identity-card-role-section" aria-labelledby="identityCardRoleLabel"><h3 id="identityCardRoleLabel">網站身分</h3><div class="identity-card-roles" aria-live="polite"></div></section><p class="identity-card-note">身分資料來自目前登入的工作室帳號。</p><p class="identity-card-render-status" role="status">全息圖載入中…</p></div></section>';
  document.body.append(modal);
  identityCardModal=modal;
  const close=()=>closeIdentityCard();
  modal.querySelector('.identity-card-close').addEventListener('click',close);
  modal.addEventListener('click',event=>{if(event.target===modal)close()});
  modal.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();close();return}
    if(event.key!=='Tab')return;
    const focusable=[...modal.querySelectorAll('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')];
    if(!focusable.length)return;
    const first=focusable[0],last=focusable.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  });
  window.addEventListener('pagehide',closeIdentityCard,{once:true});
  return modal;
}
function closeIdentityCard(){
  if(!identityCardModal)return;
  identityCardGeneration++;
  identityCardModal.classList.add('hidden');
  document.body.classList.remove('identity-card-open');
  identityCardRenderer?.dispose();
  identityCardRenderer=null;
  if(identityCardReturnFocus instanceof HTMLElement)identityCardReturnFocus.focus();
}
function identityRoleLabel(role){
  return ({owner:'擁有者',developer:'開發者',chief_admin:'首席管理員',admin:'管理員',tester:'測試員',visitor:'訪客',user:'訪客'})[role]||String(role);
}
async function openIdentityCard(){
  const user=window.chaoxiAuthUser;
  if(!user)return;
  const modal=ensureIdentityCardModal();
  const account=getDiscordAccount(user);
  identityCardReturnFocus=document.activeElement;
  const generation=++identityCardGeneration;
  modal.querySelector('.identity-card-name').textContent=account.name;
  modal.querySelector('.identity-card-account').textContent='Discord ID · '+account.id;
  const avatar=modal.querySelector('.identity-card-avatar');
  avatar.src=account.avatar||'';
  avatar.hidden=!account.avatar;
  avatar.onerror=()=>{avatar.hidden=true};
  const roleContainer=modal.querySelector('.identity-card-roles');
  roleContainer.replaceChildren();
  const loading=document.createElement('span');
  loading.className='identity-card-role';
  loading.textContent='讀取身分中';
  roleContainer.append(loading);
  const status=modal.querySelector('.identity-card-render-status');
  status.textContent='全息圖載入中…';
  modal.classList.remove('hidden');
  document.body.classList.add('identity-card-open');
  modal.querySelector('.identity-card-close').focus();
  try{
    const result=await authClient.functions.invoke('admin-api',{body:{action:'myRole'}});
    if(generation!==identityCardGeneration||window.chaoxiAuthUser?.id!==user.id)return;
    const roles=Array.isArray(result.data?.roles)?result.data.roles:(result.data?.role?[result.data.role]:[]);
    const unique=[...new Set(roles.map(String))];
    roleContainer.replaceChildren();
    (unique.length?unique:['visitor']).forEach(role=>{
      const chip=document.createElement('span');
      chip.className='identity-card-role';
      chip.textContent=identityRoleLabel(role);
      roleContainer.append(chip);
    });
  }catch(error){
    console.warn('身分牌角色載入失敗：',error);
    roleContainer.replaceChildren();
    const chip=document.createElement('span');
    chip.className='identity-card-role';
    chip.textContent='訪客';
    roleContainer.append(chip);
  }
  try{
    identityCardModulePromise ||= import(new URL('holographic-card.bundle.js',SITE_URL).href).catch(error=>{identityCardModulePromise=null;throw error});
    const module=await identityCardModulePromise;
    if(generation!==identityCardGeneration||modal.classList.contains('hidden'))return;
    const canvas=modal.querySelector('.identity-card-canvas');
    identityCardRenderer=module.mountHolographicCard(canvas);
    await identityCardRenderer.ready;
    if(generation===identityCardGeneration)status.textContent='移動指標或在卡片上滑動，查看全息浮雕。';
  }catch(error){
    if(generation!==identityCardGeneration)return;
    console.warn('全息身分牌無法啟動：',error);
    status.textContent='此瀏覽器目前無法啟動 WebGPU 全息效果，帳號與身分資料仍可查看。';
  }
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
    info=document.createElement('button');
    info.type='button';
    info.id='accountInfo';
    info.className='account-meta identity-card-trigger';
    info.setAttribute('aria-label','查看身分牌');
    info.title='查看身分牌';
    info.setAttribute('aria-haspopup','dialog');
    info.addEventListener('click',openIdentityCard);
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
if(!window.chaoxiTestMode?.active)localStorage.removeItem('chaoxi-demo-login');
syncLoginButton();

let maintenancePollTimer=null;
let maintenancePollRunning=false;
if(authClient){
  authClient.auth.onAuthStateChange((event,session)=>{
    if(session?.provider_token)window.chaoxiStoreDiscordProviderToken(session);
    if(event==='SIGNED_OUT'&&window.chaoxiAuthUser?.id)window.chaoxiClearDiscordProviderToken(window.chaoxiAuthUser.id);
    publishAuthState(session?.user||null);
  });
  authClient.auth.getSession().then(({data,error})=>{
    if(error)toast('讀取登入狀態失敗，請重新整理頁面。');
    if(data?.session?.provider_token)window.chaoxiStoreDiscordProviderToken(data.session);
    publishAuthState(data?.session?.user||null);
    checkMaintenanceAccess(data?.session?.user||null);
    if(!window.chaoxiTestMode?.active&&!isMaintenancePage&&!location.pathname.endsWith('/auth-complete.html')){
      maintenancePollTimer=setInterval(()=>checkMaintenanceAccess(window.chaoxiAuthUser),1000);
    }
  });
}else{
  console.error('Supabase JS client did not load.');
}

async function checkMaintenanceAccess(user){
  if(!authClient||window.chaoxiTestMode?.active||document.body.dataset.maintenancePage==='true'||location.pathname.endsWith('/auth-complete.html')||location.pathname.endsWith('/maintenance.html'))return;
  if(maintenancePollRunning)return;
  maintenancePollRunning=true;
  try{
    const {data,error}=await authClient.functions.invoke('admin-api',{body:{action:'siteStatus'}});
    if(error||!data?.maintenance_enabled)return;
    let roles=[];
    if(user){const result=await authClient.functions.invoke('admin-api',{body:{action:'myRole'}});if(!result.error)roles=result.data?.roles||[]}
    if(roles.includes('owner')||roles.includes('tester'))return;
    const target=location.pathname+location.search+location.hash;
    location.replace(new URL('maintenance.html?from='+encodeURIComponent(target),SITE_URL).href);
  }catch(error){console.warn('停站狀態檢查失敗：',error)}
  finally{maintenancePollRunning=false}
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
  if(document.body.dataset.maintenancePage==='true'){
    try{sessionStorage.setItem('chaoxi-maintenance-return',new URLSearchParams(location.search).get('from')||'index.html')}
    catch{toast('瀏覽器未允許暫存登入返回位置。');button.disabled=false;return}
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
  if(window.chaoxiTestMode?.active){try{return sessionStorage.getItem('chaoxi-test-cookie-choice')}catch{return null}}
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
  if(window.chaoxiTestMode?.active){try{sessionStorage.setItem('chaoxi-test-cookie-choice',value)}catch{}cookie?.classList.add('hidden');return}
  writeConsent(value);
  try{localStorage.removeItem('chaoxi-cookie-choice')}catch{}
  cookie?.classList.add('hidden');
}
$('#acceptCookie')?.addEventListener('click',()=>saveCookieChoice('accepted'));
$('#declineCookie')?.addEventListener('click',()=>saveCookieChoice('declined'));
