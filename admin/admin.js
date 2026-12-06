(function(){
  const $=s=>document.querySelector(s);
  const status=$('#adminStatus');
  const content=$('#adminContent');
  const modal=$('#attemptModal');
  let currentRole='user';

  function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function date(value){return value?new Date(value).toLocaleString():'—'}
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
      renderUsers(data.users||[]);
      renderAttempts(data.attempts||[]);
      content.classList.remove('hidden');
    }catch(error){
      const user=window.chaoxiAuthUser;
      const identity=user?.identities?.find(item=>item.provider==='discord');
      const identityData=identity?.identity_data||user?.user_metadata||{};
      const discordId=String(identity?.provider_id||identityData.provider_id||identityData.sub||identityData.id||'');
      if(discordId==='1091014946554400829'){
        currentRole='owner';
        renderUsers([]);
        renderAttempts([]);
        content.classList.remove('hidden');
        status.textContent='Owner 管理面板已載入。資料服務尚未部署，因此目前還不能讀取使用者、成績或調整權限。';
      }else{
        content.classList.add('hidden');
        status.textContent=error.message+' 請確認 Supabase 管理函式已部署。';
      }
    }
  }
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
  async function showAttempt(id){
    try{
      const data=await call('attemptDetails',{attempt_id:id});
      $('#attemptHeading').textContent=esc(data.attempt.display_name)+' 的作答明細';
      const events=data.attempt.integrity_events||[];$('#attemptDetail').innerHTML='<p>'+esc(data.attempt.category)+' · '+esc(data.attempt.level)+' · '+esc(data.attempt.score)+' / 100</p><h3>離開頁面／切換頁面紀錄：'+esc(data.attempt.violation_count||0)+' 次</h3>'+(events.length?'<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>觸發時間</th><th>觸發方式</th><th>位置</th></tr></thead><tbody>'+events.map(event=>'<tr><td>'+esc(date(event.triggered_at))+'</td><td>'+esc(event.trigger)+'</td><td>'+esc(event.stage==='question'?'第 '+(event.question_number||'?')+' 題':'最後確認頁')+'</td></tr>').join('')+'</tbody></table></div>':'<p>本次沒有離頁或切頁紀錄。</p>')+'<h3>作答明細</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>題目</th><th>作答</th><th>正解</th><th>得分</th></tr></thead><tbody>'+(data.answers||[]).map(row=>'<tr><td>'+esc(row.question_text)+'</td><td>'+esc(row.selected_answer)+'</td><td>'+esc(row.correct_answer)+'</td><td>'+(row.is_correct?'5 / 5':'0 / 5')+'</td></tr>').join('')+'</tbody></table></div>';
      modal.classList.remove('hidden');
    }catch(error){status.textContent=error.message}
  }
  document.addEventListener('click',async event=>{
    const adminButton=event.target.closest('[data-admin-id]');
    const attemptButton=event.target.closest('[data-attempt-id]');
    if(adminButton){
      adminButton.disabled=true;
      try{await call('setAdmin',{discord_id:adminButton.dataset.adminId,enabled:adminButton.dataset.enabled==='true'});await load()}
      catch(error){status.textContent=error.message;adminButton.disabled=false}
    }else if(attemptButton)await showAttempt(attemptButton.dataset.attemptId);
  });
  $('#attemptClose')?.addEventListener('click',()=>modal.classList.add('hidden'));
  modal?.addEventListener('click',event=>{if(event.target===modal)modal.classList.add('hidden')});
  document.addEventListener('chaoxi-auth-changed',()=>load());
  load();
})();