(function(){
  const $=selector=>document.querySelector(selector);
  const status=$('#adminStatus'),content=$('#adminContent'),errorBox=$('#adminPageError');
  let currentRole='user',dashboard=null,loadedLogs=false,loadedAnalytics=false;
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function applyAdminTheme(theme){const selected=theme==='light'?'light':'dark';document.documentElement.dataset.adminTheme=selected;document.querySelectorAll('[data-admin-theme-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.adminThemeChoice===selected)))}
  applyAdminTheme(localStorage.getItem('chaoxi-admin-theme')||'dark');
  document.querySelectorAll('[data-admin-theme-choice]').forEach(button=>button.addEventListener('click',()=>{applyAdminTheme(button.dataset.adminThemeChoice);localStorage.setItem('chaoxi-admin-theme',button.dataset.adminThemeChoice)}));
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
    $('#roleHeader').textContent=currentRole==='owner'?'網站身分組':'管理';
    $('#usersBody').innerHTML=users.map(user=>{
      const roles=user.site_roles||['visitor'];
      const roleNames={owner:'擁有者',developer:'開發者',chief_admin:'首席管理員',admin:'管理員',tester:'測試員',visitor:'訪客'};
      const badges=roles.map(role=>'<span class="site-role-badge role-'+esc(role)+'">'+esc(roleNames[role]||role)+'</span>').join(' ');
      const action=currentRole==='owner'&&user.discord_id!=='1091014946554400829'?'<button class="admin-action" type="button" data-role-editor="'+esc(user.discord_id)+'">編輯身分組</button>':'固定';
      return '<tr><td class="admin-id">'+esc(user.discord_id)+'</td><td>'+esc(user.display_name)+'</td><td class="site-role-cell">'+badges+'</td><td>'+esc(date(user.last_seen_at))+'</td><td>'+action+'</td></tr>';
    }).join('')||'<tr><td colspan="5">尚無使用者紀錄</td></tr>';
  }
  function renderWorkspaceOwners(roles,users){
    const owners=roles.filter(item=>item.role==='owner');
    const userSelect=$('#ownerUser');
    if(userSelect)userSelect.innerHTML=users.map(user=>'<option value="'+esc(user.discord_id)+'">'+esc(user.display_name)+' · '+esc(user.discord_id)+'</option>').join('')||'<option value="">沒有已連結帳號</option>';
    $('#workspaceRolesBody').innerHTML=owners.map(item=>'<tr><td>'+(item.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器')+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.studio_profiles?.display_name||'Discord 使用者')+'</td><td>工作室負責人</td><td><button class="admin-action" type="button" data-owner-remove="'+esc(item.guild_id)+'" data-owner-discord="'+esc(item.discord_id)+'">移除負責人</button></td></tr>').join('')||'<tr><td colspan="5">尚未設定工作室負責人</td></tr>';
  }
  function renderMetrics(users,roles){
    const owners=roles.filter(item=>item.role==='owner').length,admins=users.filter(item=>item.role==='admin'||item.role==='owner').length;
    $('#overviewUsers').textContent=String(users.length);
    $('#overviewOwners').textContent=String(owners);
    $('#overviewAdmins').textContent=String(admins);
  }
  function routeName(){const name=location.hash.slice(1);return ['overview','users','owners','test-mode','logs','analytics','maintenance'].includes(name)?name:'overview'}
  function showRoute(name){
    document.querySelectorAll('[data-admin-view]').forEach(view=>view.classList.toggle('hidden',view.dataset.adminView!==name));
    document.querySelectorAll('[data-admin-route]').forEach(link=>link.classList.toggle('is-active',link.dataset.adminRoute===name));
    if(name==='test-mode')showTestCode();
    if(name==='logs'&&!loadedLogs)loadLogs();
    if(name==='analytics'&&!loadedAnalytics)loadAnalytics();
    if(name==='maintenance')loadMaintenanceSettings();
  }
  async function loadMaintenanceSettings(){
    const enabled=$('#maintenanceEnabled'),reason=$('#maintenanceReason'),opensAt=$('#maintenanceOpensAt'),note=$('#maintenanceSettingsStatus');
    if(!enabled||enabled.dataset.loaded==='true')return;
    try{const data=await call('siteStatus');enabled.checked=Boolean(data.maintenance_enabled);reason.value=data.reason||'';opensAt.value=data.opens_at?new Date(data.opens_at).toISOString().slice(0,16):'';enabled.dataset.loaded='true';note.textContent='目前設定已載入。'}catch(error){note.textContent=error.message}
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
      if(!['owner','developer','chief_admin','admin'].includes(currentRole)){content.classList.add('hidden');status.textContent='你的帳號沒有管理面板權限。';return}
      status.textContent=({owner:'擁有者',developer:'開發者',chief_admin:'首席管理員',admin:'管理員'})[currentRole]+' 管理面板';
      dashboard=await call('dashboard');
      renderUsers(dashboard.users||[]);renderWorkspaceOwners(dashboard.workspace_roles||[],dashboard.users||[]);renderMetrics(dashboard.users||[],dashboard.workspace_roles||[]);
      content.classList.remove('hidden');showRoute(routeName());
    }catch(error){content.classList.add('hidden');status.textContent=(error.message||'管理資料載入失敗。')+' 請確認 Supabase 管理函式已部署。'}
  }
  document.querySelectorAll('[data-admin-route]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();location.hash=link.dataset.adminRoute;showRoute(link.dataset.adminRoute)}));
  window.addEventListener('hashchange',()=>showRoute(routeName()));
  $('#refreshDashboard')?.addEventListener('click',load);
  $('#workspaceOwnerForm')?.addEventListener('submit',async event=>{
    event.preventDefault();const button=event.submitter,note=$('#ownerAssignmentStatus');button.disabled=true;note.textContent='正在儲存負責人設定…';
    try{await call('setWorkspaceOwner',{guild_id:$('#ownerGuild').value,discord_id:$('#ownerUser').value,enabled:true});note.textContent='工作室負責人已新增或取代。';loadedLogs=false;await load()}
    catch(error){note.textContent=error.message||'負責人設定失敗。'}finally{button.disabled=false}
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-owner-remove]');if(!button)return;
    button.disabled=true;const note=$('#ownerAssignmentStatus');
    try{await call('setWorkspaceOwner',{guild_id:button.dataset.ownerRemove,discord_id:button.dataset.ownerDiscord,enabled:false});if(note)note.textContent='工作室負責人已移除。';loadedLogs=false;await load()}
    catch(error){if(note)note.textContent=error.message||'移除失敗。';button.disabled=false}
  });
  $('#refreshLogs')?.addEventListener('click',()=>{loadedLogs=false;loadLogs()});
  $('#refreshAnalytics')?.addEventListener('click',()=>{loadedAnalytics=false;loadAnalytics()});
  $('#maintenanceSettingsForm')?.addEventListener('submit',async event=>{
    event.preventDefault();const note=$('#maintenanceSettingsStatus'),button=event.submitter;button.disabled=true;note.textContent='正在儲存…';
    try{const raw=$('#maintenanceOpensAt').value;await call('updateSiteSettings',{maintenance_enabled:$('#maintenanceEnabled').checked,reason:$('#maintenanceReason').value,opens_at:raw?new Date(raw).toISOString():null});note.textContent='停站設定已儲存。';loadedLogs=false}
    catch(error){note.textContent=error.message||'儲存失敗。'}finally{button.disabled=false}
  });
  $('#regenerateTestCode')?.addEventListener('click',()=>{const current=getOrCreateTestCode();localStorage.setItem('chaoxi-test-access-code-v1',generateTestCode(current));showTestCode()});
  window.addEventListener('storage',event=>{if(event.key==='chaoxi-test-access-code-v1')showTestCode()});
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-role-editor]');if(!button)return;
    const user=dashboard?.users?.find(item=>item.discord_id===button.dataset.roleEditor);if(!user)return;
    const available=[['developer','開發者'],['chief_admin','首席管理員'],['admin','管理員'],['tester','測試員']];
    const selected=new Set(user.site_roles||[]);
    const roles=available.map(([key,label])=>'<label class="role-option"><input type="checkbox" value="'+key+'" '+(selected.has(key)?'checked':'')+'><span>'+label+'</span></label>').join('');
    const overlay=document.createElement('div');overlay.className='role-editor-overlay';overlay.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:10000;display:grid;place-items:center;padding:18px;overflow-y:auto;overscroll-behavior:contain;background:rgba(2,7,11,.85);backdrop-filter:blur(8px)';overlay.innerHTML='<section class="role-editor" role="dialog" aria-modal="true" aria-labelledby="roleEditorTitle"><button class="close" type="button" aria-label="關閉">×</button><p class="eyebrow">SITE ROLES</p><h2 id="roleEditorTitle">'+esc(user.display_name)+' 的身分組</h2><p>身分組可重複配置。訪客為預設基礎身分；擁有者固定且不可變更。</p><div class="role-options">'+roles+'</div><p class="role-editor-error" role="alert"></p><button type="button" class="admin-action role-save">儲存身分組</button></section>';
    const closeEditor=()=>{overlay.remove();document.body.classList.remove('role-editor-open');button.focus()};
    document.body.classList.add('role-editor-open');document.body.append(overlay);overlay.querySelector('.close').onclick=closeEditor;overlay.addEventListener('click',event=>{if(event.target===overlay)closeEditor()});overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeEditor()}});overlay.querySelector('input')?.focus();
    overlay.querySelector('.role-save').onclick=async()=>{const save=overlay.querySelector('.role-save');save.disabled=true;try{const values=[...overlay.querySelectorAll('input:checked')].map(input=>input.value);await call('setSiteRoles',{discord_id:user.discord_id,roles:values});closeEditor();loadedLogs=false;await load()}catch(error){overlay.querySelector('.role-editor-error').textContent=error.message;save.disabled=false}};
  });
  document.addEventListener('chaoxi-auth-changed',load);
  load();
})();
