(function(){
  const $=selector=>document.querySelector(selector);
  const status=$('#adminStatus'),content=$('#adminContent'),errorBox=$('#adminPageError');
  let currentRole='user',dashboard=null,loadedLogs=false,loadedAnalytics=false;
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const date=value=>value?new Date(value).toLocaleString('zh-TW',{dateStyle:'medium',timeStyle:'short'}):'—';
  function showTestCode(){const output=$('#testAccessCode');if(output)output.textContent=getOrCreateTestCode()}
  async function call(action,body={}){
    const client=window.chaoxiSupabase;
    if(!client||!window.chaoxiAuthUser)throw new Error('請先登入 Discord 帳號。');
    const {data,error}=await client.functions.invoke('admin-api',{body:{action,...body}});
    if(error){
      let detail=data?.error;
      if(!detail&&error.context instanceof Response){try{const payload=await error.context.clone().json();detail=payload?.error||payload?.message}catch{}}
      throw new Error(detail||error.message||'管理服務連線失敗。');
    }
    if(data?.error)throw new Error(data.error);
    return data;
  }
  function renderUsers(users){
    $('#userCount').textContent=users.length+' 位使用者';
    $('#roleHeader').textContent=currentRole==='owner'?'調整權限':'管理';
    $('#usersBody').innerHTML=users.map(user=>{
      const admin=user.role==='admin';
      const action=currentRole==='owner'&&user.discord_id!=='1091014946554400829'?'<button class="admin-action" data-admin-id="'+esc(user.discord_id)+'" data-enabled="'+(!admin)+'">'+(admin?'撤銷 Admin':'授予 Admin')+'</button>':'—';
      return '<tr><td class="admin-id">'+esc(user.discord_id)+'</td><td>'+esc(user.display_name)+'</td><td>'+(user.discord_id==='1091014946554400829'?'Owner':admin?'Admin':'使用者')+'</td><td>'+esc(date(user.last_seen_at))+'</td><td>'+action+'</td></tr>';
    }).join('')||'<tr><td colspan="5">尚無使用者紀錄</td></tr>';
  }
  function renderWorkspaceOwners(roles,users){
    const owners=roles.filter(item=>item.role==='owner');
    $('#workspaceRolesBody').innerHTML=owners.map(item=>'<tr><td>'+(item.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器')+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.studio_profiles?.display_name||'Discord 使用者')+'</td><td>工作室負責人</td></tr>').join('')||'<tr><td colspan="4">尚未設定工作室負責人</td></tr>';
  }
  function renderMetrics(users,roles){
    const owners=roles.filter(item=>item.role==='owner').length,admins=users.filter(item=>item.role==='admin'||item.role==='owner').length;
    for(const id of ['overviewUsers','analyticsUsers'])$('#'+id).textContent=String(users.length);
    for(const id of ['overviewOwners','analyticsOwners'])$('#'+id).textContent=String(owners);
    for(const id of ['overviewAdmins','analyticsAdmins'])$('#'+id).textContent=String(admins);
  }
  function routeName(){const name=location.hash.slice(1);return ['overview','users','owners','test-mode','logs','analytics'].includes(name)?name:'overview'}
  function showRoute(name){
    document.querySelectorAll('[data-admin-view]').forEach(view=>view.classList.toggle('hidden',view.dataset.adminView!==name));
    document.querySelectorAll('[data-admin-route]').forEach(link=>link.classList.toggle('is-active',link.dataset.adminRoute===name));
    if(name==='test-mode')showTestCode();
    if(name==='logs'&&!loadedLogs)loadLogs();
    if(name==='analytics'&&!loadedAnalytics)loadAnalytics();
  }
  async function loadAnalytics(){
    loadedAnalytics=true;
    const errorNode=$('#analyticsError'),visitors=$('#analyticsVisitors'),pageviews=$('#analyticsPageviews'),topPages=$('#analyticsTopPages');
    errorNode.textContent='';visitors.textContent='…';pageviews.textContent='…';topPages.innerHTML='<li>正在讀取 Vercel Analytics…</li>';
    try{
      const data=await call('vercelAnalytics'),number=value=>new Intl.NumberFormat('zh-TW').format(Number(value||0));
      visitors.textContent=number(data.visitors);pageviews.textContent=number(data.pageviews);
      topPages.innerHTML=(data.top_pages||[]).map(item=>'<li><span title="'+esc(item.path)+'">'+esc(item.path)+'</span><strong>'+number(item.pageviews)+' 次</strong></li>').join('')||'<li>目前沒有頁面瀏覽資料</li>';
      $('#analyticsUpdated').textContent='更新於 '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'});
    }catch(error){
      visitors.textContent='—';pageviews.textContent='—';topPages.innerHTML='<li>尚無分析資料</li>';
      errorNode.textContent=error.message||'無法載入 Vercel Analytics。';
      $('#analyticsUpdated').textContent='載入失敗';loadedAnalytics=false;
    }
  }
  async function loadLogs(){
    loadedLogs=true;const body=$('#logsBody'),note=$('#logsNote');
    try{
      const data=await call('adminLogs');
      const entries=data.logs||[];
      const labels={'admin.granted':'授予網站 Admin','admin.revoked':'撤銷網站 Admin','workspace.owner.assigned':'分派工作室負責人','workspace.owner.removed':'移除工作室負責人'};
      body.innerHTML=entries.map(item=>'<tr><td>'+esc(date(item.created_at))+'</td><td>'+esc(item.actor_display_name||'管理員')+'</td><td>'+esc(labels[item.action]||item.action_label||item.action)+'</td><td>'+esc(item.target_display_name||item.target_discord_id||'—')+'</td><td>'+esc(item.guild_name||'—')+'</td></tr>').join('')||'<tr><td colspan="5">'+(data.test_mode?'測試模式不寫入正式操作日誌。':data.setup_required?'日誌尚未設定':'目前沒有操作紀錄')+'</td></tr>';
      note.textContent=data.test_mode?'測試資料不會寫入正式日誌。':data.setup_message||('共 '+entries.length+' 筆，最多顯示最近 300 筆。');
    }catch(error){
      body.innerHTML='<tr><td colspan="5">操作日誌尚未連線：'+esc(error.message||'管理服務錯誤')+'</td></tr>';
      note.textContent='請先部署更新後的 Supabase admin-api Edge Function；如果回報缺少資料表，再執行 202612250004_admin_audit_logs.sql。';
      loadedLogs=false;
    }
  }
  async function load(){
    try{
      errorBox.textContent='';
      if(!window.chaoxiAuthUser){content.classList.add('hidden');status.textContent='請先使用 Discord 登入。';return}
      const roleData=await call('myRole');currentRole=roleData.role;
      if(!['owner','admin'].includes(currentRole)){content.classList.add('hidden');status.textContent='你的帳號沒有管理面板權限。';return}
      status.textContent=currentRole==='owner'?'Owner 管理面板':'Admin 管理面板';
      dashboard=await call('dashboard');
      renderUsers(dashboard.users||[]);renderWorkspaceOwners(dashboard.workspace_roles||[],dashboard.users||[]);renderMetrics(dashboard.users||[],dashboard.workspace_roles||[]);
      content.classList.remove('hidden');showRoute(routeName());
    }catch(error){content.classList.add('hidden');status.textContent=(error.message||'管理資料載入失敗。')+' 請確認 Supabase 管理函式已部署。'}
  }
  document.querySelectorAll('[data-admin-route]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();location.hash=link.dataset.adminRoute;showRoute(link.dataset.adminRoute)}));
  window.addEventListener('hashchange',()=>showRoute(routeName()));
  $('#refreshDashboard')?.addEventListener('click',load);
  $('#refreshLogs')?.addEventListener('click',()=>{loadedLogs=false;loadLogs()});
  $('#refreshAnalytics')?.addEventListener('click',()=>{loadedAnalytics=false;loadAnalytics()});
  $('#regenerateTestCode')?.addEventListener('click',()=>{const current=getOrCreateTestCode();localStorage.setItem('chaoxi-test-access-code-v1',generateTestCode(current));showTestCode()});
  window.addEventListener('storage',event=>{if(event.key==='chaoxi-test-access-code-v1')showTestCode()});
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-admin-id]');if(!button)return;button.disabled=true;
    try{await call('setAdmin',{discord_id:button.dataset.adminId,enabled:button.dataset.enabled==='true'});loadedLogs=false;await load()}
    catch(error){errorBox.textContent=error.message;button.disabled=false}
  });
  document.addEventListener('chaoxi-auth-changed',load);
  load();
})();
