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
  let canAssignRoles=false;
  let attemptReturnFocus=null;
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
    canAssignRoles=Boolean(data.can_assign_workspace_roles);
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
      document.getElementById('workspaceRoleManager')?.classList.toggle('hidden',!canAssignRoles);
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
      const roleSelect=document.getElementById('workspaceRoleMember');
      const roleById=new Map((data.workspace_roles||[]).map(item=>[String(item.discord_id),item.role]));
      if(roleSelect){const selected=roleSelect.value;roleSelect.innerHTML='<option value="">選擇已連結成員</option>'+members.map(member=>'<option value="'+esc(member.discord_id)+'">'+esc(member.nickname||member.display_name)+'（'+(roleById.get(String(member.discord_id))==='owner'?'負責人':roleById.get(String(member.discord_id))==='admin'?'管理員':'成員')+'）</option>').join('');if(members.some(member=>String(member.discord_id)===selected))roleSelect.value=selected}
      const announcementBody=document.getElementById('workspaceAnnouncementsBody');
      if(announcementBody)announcementBody.innerHTML=(data.announcements||[]).map(item=>'<tr><td>'+esc(item.title)+'</td><td>'+esc(item.body)+'</td><td>'+esc(date(item.created_at))+'</td><td><button class="admin-action" type="button" data-announcement-edit="'+esc(item.id)+'">編輯</button> <button class="admin-action" type="button" data-announcement-delete="'+esc(item.id)+'">刪除</button></td></tr>').join('')||'<tr><td colspan="4">目前沒有工作室公告</td></tr>';
      if(guildId==='1279078049035321398'){
        const attempts=data.attempts||[];
        text('workspaceAttemptCount',attempts.length+' 筆');
        const attemptsBody=document.getElementById('workspaceAttemptsBody');
      if(attemptsBody)attemptsBody.innerHTML=attempts.map(item=>'<tr><td>'+esc(date(item.submitted_at))+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.display_name)+'</td><td>'+esc(item.level)+'</td><td>'+esc(item.correct_count)+' / '+esc(item.total_questions||20)+'</td><td>'+esc(item.score)+' / 100</td><td>'+esc(item.violation_count||0)+' 次</td><td>'+(item.sheet_synced?'完成':'待同步')+'</td><td><button class="admin-action" type="button" data-workspace-attempt="'+esc(item.id)+'">查看答案／紀錄</button></td></tr>').join('')||'<tr><td colspan="9">尚無測驗結果</td></tr>';
      }
    }catch(error){
      if(body)body.innerHTML='<tr><td colspan="5">'+esc(error.message||'成員資料載入失敗')+'</td></tr>';
      text('workspaceAttemptCount','載入失敗');
      const attemptsBody=document.getElementById('workspaceAttemptsBody');
      if(attemptsBody)attemptsBody.innerHTML='<tr><td colspan="9">'+esc(error.message||'測驗資料載入失敗')+'</td></tr>';
    }
  }
  document.getElementById('workspaceRoleForm')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button[type="submit"]');
    const output=document.getElementById('workspaceRoleStatus');
    button.disabled=true;output.textContent='正在更新工作室權限…';
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'setWorkspaceRole',guild_id:guildId,discord_id:document.getElementById('workspaceRoleMember').value,workspace_role:document.getElementById('workspaceRoleValue').value}});
      if(error||data?.error)throw new Error(await detailedError(error,data,'工作室權限更新失敗。'));
      output.textContent='工作室管理員權限已更新。';await loadManagement();
    }catch(error){output.textContent=error.message||'工作室權限更新失敗。'}
    finally{button.disabled=false}
  });
  document.getElementById('workspaceAnnouncementForm')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),output=document.getElementById('workspaceAnnouncementStatus');
    const editingId=form.dataset.editingId||'';
    button.disabled=true;output.textContent=editingId?'正在更新公告…':'正在發布公告…';
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'saveWorkspaceAnnouncement',id:editingId,guild_id:guildId,title:document.getElementById('announcementTitle').value,body:document.getElementById('announcementBody').value}});
      if(error||data?.error)throw new Error(await detailedError(error,data,'公告儲存失敗。'));
      form.reset();delete form.dataset.editingId;button.textContent='發布公告';output.textContent='工作室公告已儲存。';await loadManagement();await verify();
    }catch(error){output.textContent=error.message||'公告儲存失敗。'}
    finally{button.disabled=false}
  });
  document.addEventListener('click',async event=>{
    const attemptButton=event.target.closest('[data-workspace-attempt]');
    if(attemptButton){await showAttemptDetails(attemptButton.dataset.workspaceAttempt);return}
    const edit=event.target.closest('[data-announcement-edit]');
    const remove=event.target.closest('[data-announcement-delete]');
    if(edit){const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'workspaceDashboard',guild_id:guildId}});if(error||data?.error)return;const item=(data.announcements||[]).find(row=>String(row.id)===edit.dataset.announcementEdit);if(!item)return;const form=document.getElementById('workspaceAnnouncementForm');form.dataset.editingId=item.id;document.getElementById('announcementTitle').value=item.title;document.getElementById('announcementBody').value=item.body;form.querySelector('button[type="submit"]').textContent='儲存公告';document.getElementById('announcementTitle').focus();return}
    if(remove){remove.disabled=true;const output=document.getElementById('workspaceAnnouncementStatus');try{const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'deleteWorkspaceAnnouncement',guild_id:guildId,id:remove.dataset.announcementDelete}});if(error||data?.error)throw new Error(await detailedError(error,data,'公告刪除失敗。'));output.textContent='公告已刪除。';await loadManagement();await verify()}catch(error){output.textContent=error.message||'公告刪除失敗。';remove.disabled=false}}
  });
  async function showAttemptDetails(attemptId){
    const modal=document.getElementById('workspaceAttemptModal'),detail=document.getElementById('workspaceAttemptDetail');
    if(!modal||!detail)return;
    attemptReturnFocus=document.activeElement;
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'attemptDetails',attempt_id:attemptId}});
      if(error||data?.error)throw new Error(await detailedError(error,data,'無法載入作答明細。'));
      const attempt=data.attempt,events=attempt.integrity_events||[],answers=data.answers||[];
      document.getElementById('workspaceAttemptHeading').textContent=(attempt.display_name||'使用者')+' 的作答明細';
      detail.innerHTML='<div class="attempt-meta"><span>'+esc(attempt.category)+'</span><span>'+esc(attempt.level)+'</span><span>'+esc(date(attempt.submitted_at))+'</span></div><section class="attempt-stats" aria-label="測驗摘要"><article><span>總分</span><strong>'+esc(attempt.score)+'<small> / 100</small></strong></article><article><span>答對題數</span><strong>'+esc(attempt.correct_count)+'<small> / '+esc(attempt.total_questions||20)+'</small></strong></article><article><span>離開／切換頁面</span><strong>'+esc(attempt.violation_count||0)+'<small> 次</small></strong></article></section><section class="attempt-section"><div class="attempt-section-head"><div><p class="eyebrow">INTEGRITY LOG</p><h3>離開頁面／切換頁面紀錄</h3></div><span>'+events.length+' 筆</span></div>'+(events.length?'<div class="attempt-event-list">'+events.map((item,index)=>'<article class="attempt-event"><span class="attempt-event-index">'+String(index+1).padStart(2,'0')+'</span><div><strong>'+esc(item.trigger)+'</strong><span>'+esc(item.stage==='question'?'第 '+(item.question_number||'?')+' 題':'最後確認頁')+'</span></div><time>'+esc(date(item.triggered_at))+'</time></article>').join('')+'</div>':'<p class="attempt-empty">本次沒有離頁或切頁紀錄。</p>')+'</section><section class="attempt-section"><div class="attempt-section-head"><div><p class="eyebrow">ANSWER REVIEW</p><h3>作答明細</h3></div><span>'+answers.length+' 題</span></div><div class="attempt-answer-list">'+answers.map((item,index)=>'<article class="attempt-answer-card '+(item.is_correct?'is-correct':'is-wrong')+'"><div class="attempt-answer-top"><span class="attempt-question-index">第 '+String(index+1).padStart(2,'0')+' 題</span><span class="attempt-result-pill">'+(item.is_correct?'答對':'待檢視')+'</span></div><h4>'+esc(item.question_text)+'</h4><div class="attempt-answer-grid"><div><span>使用者作答</span><strong>'+esc(item.selected_answer)+'</strong></div><div><span>正確答案</span><strong>'+esc(item.correct_answer)+'</strong></div></div></article>').join('')+'</div></section>';
      modal.classList.remove('hidden');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');document.body.classList.add('attempt-modal-open');document.getElementById('workspaceAttemptClose').focus();
    }catch(error){text('workspaceAttemptCount',error.message||'作答明細載入失敗')}
  }
  const attemptModal=document.getElementById('workspaceAttemptModal');
  function closeAttemptDetails(){attemptModal?.classList.add('hidden');document.body.classList.remove('attempt-modal-open');if(attemptReturnFocus instanceof HTMLElement)attemptReturnFocus.focus()}
  document.getElementById('workspaceAttemptClose')?.addEventListener('click',closeAttemptDetails);
  attemptModal?.addEventListener('click',event=>{if(event.target===attemptModal)closeAttemptDetails()});
  attemptModal?.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeAttemptDetails();return}if(event.key!=='Tab')return;const focusable=[...attemptModal.querySelectorAll('button:not([disabled]),a[href]')];if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}});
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
      const providerToken=window.chaoxiGetDiscordProviderToken?.(session.user.id,session);
      if(!providerToken){
        status.textContent='找不到 Discord 伺服器成員查詢授權。請重新授權一次；之後會在此瀏覽器保存授權，避免每次都重新登入。';
        status.classList.add('workspace-gate-status');gate.classList.remove('hidden');content.classList.add('hidden');return;
      }
      const {data,error}=await client.functions.invoke('admin-api',{body:{action:'verifyGuild',guild_id:guildId,provider_access_token:providerToken}});
      if((error?.context?.status===401||data?.error?.includes('授權已失效'))&&window.chaoxiClearDiscordProviderToken)window.chaoxiClearDiscordProviderToken(session.user.id,providerToken);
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
      const message=error.message||'驗證失敗，請稍後重試。';
      status.textContent=message==='管理操作失敗。'
        ?'成員驗證連線成功，但資料庫查詢失敗。請管理員確認已套用 Supabase migration「202612250001_workspace_memberships.sql」，並查看 admin-api 函式記錄。'
        :message;
      status.classList.add('workspace-gate-status');gate.classList.remove('hidden');content.classList.add('hidden');
    }finally{checking=false;retry?.removeAttribute('disabled')}
  }
  retry?.addEventListener('click',verify);
  document.addEventListener('chaoxi-auth-changed',verify);
  verify();
})();
