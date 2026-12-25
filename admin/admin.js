(function(){
  const $=s=>document.querySelector(s);
  const status=$('#adminStatus');
  const content=$('#adminContent');
  const modal=$('#attemptModal');
  const attemptDetail=$('#attemptDetail');
  let attemptReturnFocus=null;
  let currentRole='user';

  function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function date(value){return value?new Date(value).toLocaleString():'—'}
  function showTestCode(){const output=$('#testAccessCode');if(output)output.textContent=getOrCreateTestCode()}
  async function call(action,body={}){
    const client=window.chaoxiSupabase;
    if(!client||!window.chaoxiAuthUser)throw new Error('請先登入 Discord 帳號。');
    const {data,error}=await client.functions.invoke('admin-api',{body:{action,...body}});
    if(error)throw new Error(data?.error||error.message||'管理服務連線失敗。');
    if(data?.error)throw new Error(data.error);
    return data;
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
      renderWorkspaceRoles(data.workspace_roles||[],data.users||[]);
      renderWorkspaceAnnouncements(data.workspace_announcements||[]);
      renderAttempts(data.attempts||[]);
      content.classList.remove('hidden');
    }catch(error){
      const user=window.chaoxiAuthUser;
      const identity=user?.identities?.find(item=>item.provider==='discord');
      const identityData=identity?.identity_data||user?.user_metadata||{};
      const discordId=String(identity?.provider_id||identityData.provider_id||identityData.sub||identityData.id||'');
      if(discordId==='1091014946554400829'){
        currentRole='owner';
        content.classList.add('hidden');
        status.textContent='已確認 Owner 身分，但 Supabase 管理資料服務連線失敗。請部署最新版 admin-api，並確認已允許目前網站網域的 CORS。';
      }else{
        content.classList.add('hidden');
        status.textContent=error.message+' 請確認 Supabase 管理函式已部署。';
      }
    }
  }
  $('#regenerateTestCode')?.addEventListener('click',()=>{
    const current=getOrCreateTestCode();
    localStorage.setItem('chaoxi-test-access-code-v1',generateTestCode(current));
    showTestCode();
  });
  window.addEventListener('storage',event=>{if(event.key==='chaoxi-test-access-code-v1')showTestCode()});
  function renderUsers(users){
    $('#userCount').textContent=users.length+' 位';
    $('#roleHeader').textContent=currentRole==='owner'?'調整權限':'';
    $('#usersBody').innerHTML=users.map(user=>{
      const admin=user.role==='admin';
      const action=currentRole==='owner'&&user.discord_id!=='1091014946554400829'
        ?'<button class="admin-action" data-admin-id="'+esc(user.discord_id)+'" data-enabled="'+(!admin)+'">'+(admin?'撤銷 Admin':'授予 Admin')+'</button>'
        :'—';
      return '<tr><td class="admin-id">'+esc(user.discord_id)+'</td><td>'+esc(user.display_name)+'</td><td>'+ (user.discord_id==='1091014946554400829'?'Owner':admin?'Admin':'使用者')+'</td><td>'+esc(date(user.last_seen_at))+'</td><td>'+action+'</td></tr>';
    }).join('')||'<tr><td colspan="5">尚無使用者紀錄</td></tr>';
  }
  function renderAttempts(attempts){
    $('#attemptCount').textContent=attempts.length+' 筆';
    $('#attemptsBody').innerHTML=attempts.map(item=>'<tr><td>'+esc(date(item.submitted_at))+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.display_name)+'</td><td>'+esc(item.category)+'</td><td>'+esc(item.level)+'</td><td>'+esc(item.correct_count)+' / 20</td><td>'+esc(item.score)+' / 100</td><td>'+esc(item.violation_count||0)+' 次</td><td>'+(item.sheet_synced?'完成':'待同步')+'</td><td><button class="admin-action" data-attempt-id="'+esc(item.id)+'">查看答案／紀錄</button></td></tr>').join('')||'<tr><td colspan="10">尚無測驗結果</td></tr>';
  }
  function renderWorkspaceRoles(roles,users){
    const select=$('#workspaceRoleUser');
    if(select){
      const selected=select.value;
      select.innerHTML='<option value="">選擇已登入使用者</option>'+users.map(user=>'<option value="'+esc(user.discord_id)+'">'+esc(user.display_name)+' · '+esc(user.discord_id)+'</option>').join('');
      if(users.some(user=>user.discord_id===selected))select.value=selected;
      select.disabled=currentRole!=='owner'&&currentRole!=='admin';
      $('#workspaceRoleGuild').disabled=select.disabled;$('#workspaceRoleValue').disabled=select.disabled;
      $('#workspaceRoleForm').querySelector('button').disabled=select.disabled;
    }
    $('#workspaceRolesBody').innerHTML=roles.map(item=>'<tr><td>'+(item.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器')+'</td><td class="admin-id">'+esc(item.discord_id)+'</td><td>'+esc(item.studio_profiles?.display_name||'Discord 使用者')+'</td><td>'+(item.role==='owner'?'工作室負責人':'工作室管理員')+'</td><td>'+esc(date(item.created_at))+'</td></tr>').join('')||'<tr><td colspan="5">尚未分派工作室管理權限</td></tr>';
  }
  function renderWorkspaceAnnouncements(rows){
    $('#workspaceAnnouncementsBody').innerHTML=rows.map(item=>'<tr><td>'+(item.guild_id==='1335338341847269426'?'潮夕工作室':'南迴鐵路模擬器')+'</td><td>'+esc(item.title)+'</td><td>'+esc(item.body)+'</td><td>'+esc(date(item.created_at))+'</td><td><button class="admin-action" data-announcement-delete="'+esc(item.id)+'">刪除</button></td></tr>').join('')||'<tr><td colspan="5">目前沒有工作室公告</td></tr>';
  }
  async function showAttempt(id){
    try{
      const data=await call('attemptDetails',{attempt_id:id});
      const attempt=data.attempt;
      const events=attempt.integrity_events||[];
      const answers=data.answers||[];
      const correct=Number(attempt.correct_count)||0;
      const violations=Number(attempt.violation_count)||0;
      $('#attemptHeading').textContent=(attempt.display_name||'使用者')+' 的作答明細';
      attemptDetail.innerHTML='<div class="attempt-meta"><span>'+esc(attempt.category)+'</span><span>'+esc(attempt.level)+'</span><span>'+esc(date(attempt.submitted_at))+'</span></div>'+
        '<section class="attempt-stats" aria-label="測驗摘要"><article><span>總分</span><strong>'+esc(attempt.score)+'<small> / 100</small></strong></article><article><span>答對題數</span><strong>'+correct+'<small> / '+esc(attempt.total_questions||20)+'</small></strong></article><article><span>離開／切換頁面</span><strong>'+violations+'<small> 次</small></strong></article></section>'+
        '<section class="attempt-section"><div class="attempt-section-head"><div><p class="eyebrow">INTEGRITY LOG</p><h3>離開頁面／切換頁面紀錄</h3></div><span>'+events.length+' 筆</span></div>'+(events.length?'<div class="attempt-event-list">'+events.map((event,index)=>'<article class="attempt-event"><span class="attempt-event-index">'+String(index+1).padStart(2,'0')+'</span><div><strong>'+esc(event.trigger)+'</strong><span>'+esc(event.stage==='question'?'第 '+(event.question_number||'?')+' 題':'最後確認頁')+'</span></div><time>'+esc(date(event.triggered_at))+'</time></article>').join('')+'</div>':'<p class="attempt-empty">本次沒有離頁或切頁紀錄。</p>')+'</section>'+
        '<section class="attempt-section"><div class="attempt-section-head"><div><p class="eyebrow">ANSWER REVIEW</p><h3>作答明細</h3></div><span>'+answers.length+' 題</span></div><div class="attempt-filters" role="group" aria-label="篩選題目"><button type="button" class="active" data-answer-filter="all">全部題目</button><button type="button" data-answer-filter="wrong">只看錯題</button></div><div class="attempt-answer-list">'+answers.map((row,index)=>'<article class="attempt-answer-card '+(row.is_correct?'is-correct':'is-wrong')+'" data-answer-correct="'+Boolean(row.is_correct)+'"><div class="attempt-answer-top"><span class="attempt-question-index">第 '+String(index+1).padStart(2,'0')+' 題</span><span class="attempt-result-pill">'+(row.is_correct?'答對':'待檢視')+'</span></div><h4>'+esc(row.question_text)+'</h4><div class="attempt-answer-grid"><div><span>使用者作答</span><strong>'+esc(row.selected_answer)+'</strong></div><div><span>正確答案</span><strong>'+esc(row.correct_answer)+'</strong></div></div><div class="attempt-answer-score">得分 <strong>'+esc(row.points_earned??(row.is_correct?5:0))+' / '+esc(row.points_possible??5)+'</strong></div></article>').join('')+'</div></section>';
      attemptReturnFocus=document.activeElement;
      modal.classList.remove('hidden');
      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-modal','true');
      modal.setAttribute('aria-labelledby','attemptHeading');
      document.body.classList.add('attempt-modal-open');
      $('#attemptClose').focus();
    }catch(error){status.textContent=error.message}
  }
  function closeAttempt(){modal.classList.add('hidden');document.body.classList.remove('attempt-modal-open');if(attemptReturnFocus instanceof HTMLElement)attemptReturnFocus.focus()}
  document.addEventListener('click',async event=>{
    const adminButton=event.target.closest('[data-admin-id]');
    const attemptButton=event.target.closest('[data-attempt-id]');
    const announcementButton=event.target.closest('[data-announcement-delete]');
    if(adminButton){
      adminButton.disabled=true;
      try{await call('setAdmin',{discord_id:adminButton.dataset.adminId,enabled:adminButton.dataset.enabled==='true'});await load()}
      catch(error){status.textContent=error.message;adminButton.disabled=false}
    }else if(attemptButton)await showAttempt(attemptButton.dataset.attemptId);
    else if(announcementButton){
      announcementButton.disabled=true;
      try{await call('deleteWorkspaceAnnouncement',{id:announcementButton.dataset.announcementDelete});await load()}
      catch(error){$('#workspaceAnnouncementStatus').textContent=error.message;announcementButton.disabled=false}
    }
  });
  $('#workspaceRoleForm')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const output=$('#workspaceRoleStatus');
    const button=event.currentTarget.querySelector('button[type="submit"]');
    button.disabled=true;output.textContent='正在儲存工作室權限…';
    try{
      await call('setWorkspaceRole',{discord_id:$('#workspaceRoleUser').value,guild_id:$('#workspaceRoleGuild').value,workspace_role:$('#workspaceRoleValue').value});
      output.textContent='工作室權限已更新。';
      await load();
    }catch(error){output.textContent=error.message;button.disabled=false}
  });
  $('#workspaceAnnouncementForm')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const output=$('#workspaceAnnouncementStatus');
    const button=event.currentTarget.querySelector('button[type="submit"]');
    button.disabled=true;output.textContent='正在發布公告…';
    try{
      await call('saveWorkspaceAnnouncement',{guild_id:$('#announcementGuild').value,title:$('#announcementTitle').value,body:$('#announcementBody').value});
      event.currentTarget.reset();output.textContent='工作室公告已發布。';await load();
    }catch(error){output.textContent=error.message}
    finally{button.disabled=false}
  });
  $('#attemptClose')?.addEventListener('click',closeAttempt);
  modal?.addEventListener('click',event=>{if(event.target===modal)closeAttempt()});
  modal?.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();closeAttempt();return}
    if(event.key!=='Tab')return;
    const focusable=[...modal.querySelectorAll('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')];
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  });
  attemptDetail?.addEventListener('click',event=>{
    const filter=event.target.closest('[data-answer-filter]');
    if(!filter)return;
    attemptDetail.querySelectorAll('[data-answer-filter]').forEach(button=>button.classList.toggle('active',button===filter));
    attemptDetail.querySelectorAll('.attempt-answer-card').forEach(card=>{card.hidden=filter.dataset.answerFilter==='wrong'&&card.dataset.answerCorrect==='true'});
  });
  document.addEventListener('chaoxi-auth-changed',()=>load());
  load();
})();
