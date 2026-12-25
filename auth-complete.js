(()=>{
  const title=document.querySelector('#authTitle');
  const message=document.querySelector('#authMessage');
  const progress=document.querySelector('#authProgress');
  const userLine=document.querySelector('#authUser');
  const client=window.chaoxiSupabase;
  const params=new URLSearchParams(location.search);
  const hash=new URLSearchParams(location.hash.slice(1));
  const providerError=params.get('error_description')||params.get('error')||hash.get('error_description')||hash.get('error');
  const ticketKey='chaoxi-auth-redirect-once';
  let ticket=null;
  try{ticket=sessionStorage.getItem(ticketKey);sessionStorage.removeItem(ticketKey)}catch{}
  const finish=async()=>{
    const ticketTime=Number(ticket?.split('.')[0]);
    if(!ticket||!Number.isFinite(ticketTime)||Date.now()-ticketTime>15*60*1000)throw new Error('這個登入完成頁已使用或已過期。請返回首頁重新登入。');
    if(providerError)throw new Error(providerError.replaceAll('+',' '));
    if(!client)throw new Error('登入服務目前無法連線，請返回首頁後再試。');
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    if(!data.session?.user)throw new Error('沒有收到 Discord 登入工作階段，請返回首頁後重新登入。');
    window.chaoxiStoreDiscordProviderToken?.(data.session);
    let maintenanceReturn=null;
    try{maintenanceReturn=sessionStorage.getItem('chaoxi-maintenance-return');sessionStorage.removeItem('chaoxi-maintenance-return')}catch{}
    if(maintenanceReturn){
      const roleResult=await client.functions.invoke('admin-api',{body:{action:'myRole'}});
      if(roleResult.error||!['owner','tester'].some(role=>(roleResult.data?.roles||[]).includes(role)))throw new Error('目前只有測試員與擁有者可以在停站期間查看網站。');
      const target=new URL(maintenanceReturn,location.origin+location.pathname.replace(/auth-complete\.html$/,''));
      if(target.origin!==location.origin)throw new Error('登入返回位置無效。');
      location.replace(target.href);
      return;
    }
    history.replaceState(null,'',location.pathname);
    const identity=data.session.user.identities?.find(item=>item.provider==='discord');
    const profile=identity?.identity_data||data.session.user.user_metadata||{};
    const name=profile.global_name||profile.username||profile.preferred_username||'Discord 使用者';
    title.textContent='登入完成';
    message.textContent='歡迎回到潮夕工作室，'+name+'。你的 Discord 帳號已完成驗證。';
    userLine.textContent='已登入 Discord 工作室帳號';
    userLine.classList.remove('hidden');
    progress?.classList.add('is-complete');
    document.body.classList.add('auth-is-complete');
    document.title='登入完成 | 潮夕工作室';
  };
  finish().catch(error=>{
    title.textContent='登入尚未完成';
    message.textContent=error?.message||'無法確認登入狀態，請返回首頁後重新登入。';
    progress?.classList.add('is-error');
    document.body.classList.add('auth-has-error');
  });
})();
