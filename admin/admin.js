(function(){
  const $=selector=>document.querySelector(selector);
  const status=$('#adminStatus');
  const content=$('#adminContent');
  let currentRole='user';
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const date=value=>value?new Date(value).toLocaleString():'—';
  const showTestCode=()=>{const output=$('#testAccessCode');if(output)output.textContent=getOrCreateTestCode()};

  async function call(action,body={}){
    const client=window.chaoxiSupabase;
    if(!client||!window.chaoxiAuthUser)throw new Error('請先登入 Discord 帳號。');
    const {data,error}=await client.functions.invoke('admin-api',{body:{action,...body}});
    if(error)throw new Error(data?.error||error.message||'管理服務連線失敗。');
    if(data?.error)throw new Error(data.error);
    return data;
  }
  function renderUsers(users){
    $('#userCount').textContent=users.length+' 位';
    $('#roleHeader').textContent=currentRole==='owner'?'調整權限':'';
    $('#usersBody').innerHTML=users.map(user=>{
      const admin=user.role==='admin';
      const action=currentRole==='owner'&&user.discord_id!=='1091014946554400829'
        ?'<button class="admin-action" data-admin-id="'+esc(user.discord_id)+'" data-enabled="'+(!admin)+'">'+(admin?'撤銷 Admin':'授予 Admin')+'</button>':'—';
      return '<tr><td class="admin-id">'+esc(user.discord_id)+'</td><td>'+esc(user.display_name)+'</td><td>'+(user.discord_id==='1091014946554400829'?'Owner':admin?'Admin':'使用者')+'</td><td>'+esc(date(user.last_seen_at))+'</td><td>'+action+'</td></tr>';
    }).join('')||'<tr><td colspan="5">尚無使用者紀錄</td></tr>';
  }
  function renderWorkspaceOwners(roles,users){
    const owners=roles.filter(item=>item.role==='owner');
    const userSelect=$('#workspaceOwnerUser');
    const previousSelection=userSelect.value;
    userSelect.innerHTML='<option value="">選擇已登入使用者</option>'+users.map(user=>'<option value="'+esc(user.discord_id)+'">'+esc(user.display_name)+' · '+esc(user.discord_id)+'</option>').join('');
    if(users.some(user=>String(user.discord_id)===previousSelection))userSelect.value=previousSelection;
    userSelect.disabled=currentRole!=='owner';
    $('#workspaceOwnerGuild').disabled=currentRole!=='owner';
    $('#workspaceOwnerForm').querySelector('button[type="submit"]').disabled=currentRole!=='owner';
    $('#workspaceRolesBody').innerHTML=owners.map(item=>'<tr><td>'+(item.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器')+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.studio_profiles?.display_name||'Discord 使用者')+'</td><td>工作室負責人</td><td>'+(currentRole==='owner'?'<button class="admin-action" data-workspace-owner-remove="'+esc(item.guild_id)+'" data-discord-id="'+esc(item.discord_id)+'">刪除負責人</button>':'—')+'</td></tr>').join('')||'<tr><td colspan="5">尚未設定工作室負責人</td></tr>';
  }
  async function load(){
    try{
      if(!window.chaoxiAuthUser){content.classList.add('hidden');status.textContent='請先使用 Discord 登入。';return}
      const roleData=await call('myRole');
      currentRole=roleData.role;
      if(!['owner','admin'].includes(currentRole)){content.classList.add('hidden');status.textContent='你的帳號沒有管理面板權限。';return}
      status.textContent=currentRole==='owner'?'Owner 管理面板':'Admin 管理面板';
      const data=await call('dashboard');
      showTestCode();
      renderUsers(data.users||[]);
      renderWorkspaceOwners(data.workspace_roles||[],data.users||[]);
      content.classList.remove('hidden');
    }catch(error){
      content.classList.add('hidden');
      status.textContent=(error.message||'管理資料載入失敗。')+' 請確認 Supabase 管理函式已部署。';
    }
  }
  $('#regenerateTestCode')?.addEventListener('click',()=>{
    const current=getOrCreateTestCode();
    localStorage.setItem('chaoxi-test-access-code-v1',generateTestCode(current));
    showTestCode();
  });
  window.addEventListener('storage',event=>{if(event.key==='chaoxi-test-access-code-v1')showTestCode()});
  $('#workspaceOwnerForm')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),output=$('#workspaceOwnerStatus');
    button.disabled=true;output.textContent='正在新增工作室負責人…';
    try{
      await call('setWorkspaceOwner',{guild_id:$('#workspaceOwnerGuild').value,discord_id:$('#workspaceOwnerUser').value,enabled:true});
      output.textContent='工作室負責人已更新；原負責人已轉為工作室管理員。';
      await load();
    }catch(error){output.textContent=error.message||'負責人設定失敗。'}
    finally{button.disabled=currentRole!=='owner'}
  });
  document.addEventListener('click',async event=>{
    const removeOwner=event.target.closest('[data-workspace-owner-remove]');
    if(removeOwner){
      removeOwner.disabled=true;
      try{await call('setWorkspaceOwner',{guild_id:removeOwner.dataset.workspaceOwnerRemove,discord_id:removeOwner.dataset.discordId,enabled:false});await load()}
      catch(error){status.textContent=error.message;removeOwner.disabled=false}
      return;
    }
    const button=event.target.closest('[data-admin-id]');
    if(!button)return;
    button.disabled=true;
    try{await call('setAdmin',{discord_id:button.dataset.adminId,enabled:button.dataset.enabled==='true'});await load()}
    catch(error){status.textContent=error.message;button.disabled=false}
  });
  document.addEventListener('chaoxi-auth-changed',load);
  load();
})();
