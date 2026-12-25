(function(){
  const root=document.querySelector('[data-guild-id]');
  if(!root)return;
  const guildId=root.dataset.guildId;
  const guildName=root.dataset.guildName||'Discord 伺服器';
  const gate=root.querySelector('#workspaceGate');
  const content=root.querySelector('#workspaceContent');
  const status=root.querySelector('#workspaceStatus');
  const retry=root.querySelector('#verifyAgain');
  let checking=false;
  let canManage=false;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date=value=>value?new Date(value).toLocaleString('zh-TW',{dateStyle:'medium',timeStyle:'short'}):'—';
  const text=(id,value)=>{const node=document.getElementById(id);if(node)node.textContent=value};
  async function detailedError(error,data,fallback){
    if(data?.error)return data.error;
    const response=error?.context;
    if(response instanceof Response){try{const payload=await response.clone().json();if(payload?.error)return payload.error}catch{}}
    return error?.message||fallback;
  }
  function selectView(name){
    if(name==='management'&&!canManage)name='overview';
    root.querySelectorAll('[data-workspace-view]').forEach(view=>view.classList.toggle('hidden',view.dataset.workspaceView!==name));
    root.querySelectorAll('[data-workspace-tab]').forEach(link=>link.classList.toggle('active',link.dataset.workspaceTab===name));
    history.replaceState(null,'','#'+name);
  }
  root.querySelectorAll('[data-workspace-tab]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();selectView(link.dataset.workspaceTab)}));
  function showMember(data){
    canManage=Boolean(data.can_manage);
    text('memberDisplayName',data.display_name||data.nickname||'Discord 成員');
    text('memberDiscordId',data.discord_id||'—');
    text('memberWorkspaceRole',data.workspace_role==='owner'?'工作室負責人':data.workspace_role==='admin'?'工作室管理員':'成員');
    text('memberSiteRole',data.site_role==='owner'?'網站 Owner':data.site_role==='admin'?'網站 Admin':'使用者');
    text('memberJoinedAt',date(data.joined_at));
    const names=Array.isArray(data.discord_role_names)?data.discord_role_names:[];
    text('memberDiscordRoles',data.discord_role_names_ready?(names.length?names.join('、'):'一般成員'):'尚待設定 Discord Bot Token 才能取得名稱');
    text('workspaceRoleBadge',data.workspace_role==='owner'?'工作室負責人':data.workspace_role==='admin'?'工作室管理員':'已驗證成員');
    text('memberVerifiedText','已確認你是「'+guildName+'」伺服器成員。');
    const announcements=document.getElementById('workspaceAnnouncements');
    if(announcements){
      announcements.innerHTML=(data.announcements||[]).map(item=>'<article class="workspace-announcement-card"><time>'+esc(date(item.created_at))+'</time><h2>'+esc(item.title)+'</h2><p>'+esc(item.body).replace(/\n/g,'<br>')+'</p></article>').join('')||'<div class="workspace-announcement-empty"><img src="../assets/workspace-'+esc(root.dataset.workspaceKey)+'.svg" alt=""><div><strong>目前沒有工作室公告</strong><span>有新的工作室消息時會顯示在這裡。</span></div></div>';
    }
    if(canManage){
      document.getElementById('managementNav')?.classList.remove('hidden');
      loadManagement();
    }
  }
  async function loadManagement(){
    const body=document.getElementById('workspaceMembersBody');
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'workspaceDashboard',guild_id:guildId}});
      if(error||data?.error)throw new Error(await detailedError(error,data,'無法載入工作室管理資料。'));
      const members=data.members||[];
      text('workspaceMemberCount',members.length+' 位');
      if(body)body.innerHTML=members.map(member=>'<tr><td class="admin-id">'+esc(member.discord_id)+'</td><td>'+esc(member.nickname||member.display_name)+'</td><td>'+esc((member.discord_role_names||[]).join('、')||(data.discord_role_names_ready?'一般成員':'需設定 Discord Bot Token'))+'</td><td>'+esc(date(member.joined_at))+'</td><td>'+esc(date(member.last_verified_at))+'</td></tr>').join('')||'<tr><td colspan="5">尚無已連結成員</td></tr>';
      if(guildId==='1279078049035321398'){
        const attempts=data.attempts||[];
        text('workspaceAttemptCount',attempts.length+' 筆');
        const attemptsBody=document.getElementById('workspaceAttemptsBody');
        if(attemptsBody)attemptsBody.innerHTML=attempts.map(item=>'<tr><td>'+esc(date(item.submitted_at))+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.display_name)+'</td><td>'+esc(item.level)+'</td><td>'+esc(item.correct_count)+' / '+esc(item.total_questions||20)+'</td><td>'+esc(item.score)+' / 100</td><td>'+esc(item.violation_count||0)+' 次</td><td>'+(item.sheet_synced?'完成':'待同步')+'</td></tr>').join('')||'<tr><td colspan="8">尚無測驗結果</td></tr>';
      }
    }catch(error){
      if(body)body.innerHTML='<tr><td colspan="5">'+esc(error.message||'成員資料載入失敗')+'</td></tr>';
      text('workspaceAttemptCount','載入失敗');
      const attemptsBody=document.getElementById('workspaceAttemptsBody');
      if(attemptsBody)attemptsBody.innerHTML='<tr><td colspan="8">'+esc(error.message||'測驗資料載入失敗')+'</td></tr>';
    }
  }
  async function verify(){
    if(checking)return;
    checking=true;
    retry?.setAttribute('disabled','disabled');
    status.textContent='正在確認 Discord 伺服器成員資格…';
    status.classList.remove('workspace-gate-status');
    try{
      const client=window.chaoxiSupabase;
      if(!client)throw new Error('登入服務尚未載入，請重新整理頁面。');
      const {data:sessionData}=await client.auth.getSession();
      const session=sessionData?.session;
      if(!session?.user){
        status.textContent='請先登入 Discord 帳號，再確認伺服器成員資格。';
        status.classList.add('workspace-gate-status');
        gate.classList.remove('hidden');content.classList.add('hidden');return;
      }
      if(!session.provider_token){
        status.textContent='目前登入尚未取得 Discord 成員查詢授權。請先登出，再重新登入並同意伺服器成員查詢權限。';
        status.classList.add('workspace-gate-status');
        gate.classList.remove('hidden');content.classList.add('hidden');return;
      }
      const {data,error}=await client.functions.invoke('admin-api',{body:{action:'verifyGuild',guild_id:guildId,provider_access_token:session.provider_token}});
      if(error||data?.error)throw new Error(await detailedError(error,data,'無法確認伺服器成員資格。'));
      if(!data.member){
        status.textContent='你尚未加入「'+guildName+'」。請先加入伺服器，再按下方按鈕重新驗證。';
        status.classList.add('workspace-gate-status');gate.classList.remove('hidden');content.classList.add('hidden');return;
      }
      showMember(data);
      gate.classList.add('hidden');content.classList.remove('hidden');
      const requested=location.hash.slice(1);
      const allowed=['overview','announcements','quiz','management'];
      selectView(allowed.includes(requested)&&root.querySelector('[data-workspace-view="'+requested+'"]')?requested:'overview');
    }catch(error){
      status.textContent=error.message||'驗證失敗，請稍後重試。';
      status.classList.add('workspace-gate-status');gate.classList.remove('hidden');content.classList.add('hidden');
    }finally{checking=false;retry?.removeAttribute('disabled')}
  }
  retry?.addEventListener('click',verify);
  document.addEventListener('chaoxi-auth-changed',verify);
  verify();
})();
