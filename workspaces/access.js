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
        gate.classList.remove('hidden');
        content.classList.add('hidden');
        return;
      }
      if(!session.provider_token){
        status.textContent='目前登入尚未取得 Discord 成員查詢授權。請先登出，再重新登入並同意伺服器成員查詢權限。';
        status.classList.add('workspace-gate-status');
        gate.classList.remove('hidden');
        content.classList.add('hidden');
        return;
      }
      const {data,error}=await client.functions.invoke('admin-api',{body:{
        action:'verifyGuild',
        guild_id:guildId,
        provider_access_token:session.provider_token
      }});
      if(error||data?.error)throw new Error(data?.error||error?.message||'無法確認伺服器成員資格。');
      if(!data.member){
        status.textContent='你尚未加入「'+guildName+'」。請先加入伺服器，再按下方按鈕重新驗證。若沒有邀請連結，請向伺服器管理員索取。';
        status.classList.add('workspace-gate-status');
        gate.classList.remove('hidden');
        content.classList.add('hidden');
        return;
      }
      gate.classList.add('hidden');
      content.classList.remove('hidden');
    }catch(error){
      status.textContent=error.message||'驗證失敗，請稍後重試。';
      status.classList.add('workspace-gate-status');
      gate.classList.remove('hidden');
      content.classList.add('hidden');
    }finally{
      checking=false;
      retry?.removeAttribute('disabled');
    }
  }
  retry?.addEventListener('click',verify);
  document.addEventListener('chaoxi-auth-changed',verify);
  verify();
})();