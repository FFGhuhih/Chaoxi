(()=>{
  const message=document.querySelector('#maintenanceMessage'),windowBox=document.querySelector('#maintenanceWindow');
  const time=document.querySelector('#maintenanceOpensAt'),countdown=document.querySelector('#maintenanceCountdown');
  let timer;
  function updateCountdown(date){
    const remaining=new Date(date).getTime()-Date.now();
    if(remaining<=0){countdown.textContent='預定開放時間已到，請稍後重新整理。';return}
    const days=Math.floor(remaining/86400000),hours=Math.floor(remaining%86400000/3600000),minutes=Math.floor(remaining%3600000/60000),seconds=Math.floor(remaining%60000/1000);
    countdown.textContent=`距離預定開放還有 ${days} 天 ${hours} 小時 ${minutes} 分 ${seconds} 秒`;
  }
  async function load(){
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'siteStatus'}});
      if(error)throw error;
      if(!data?.maintenance_enabled){location.replace(new URL(new URLSearchParams(location.search).get('from')||'index.html',location.href).href);return}
      message.textContent=data.reason||'目前正在進行維護，請稍後再回來。';
      if(data.opens_at){windowBox.classList.remove('hidden');time.textContent=new Date(data.opens_at).toLocaleString('zh-TW',{dateStyle:'long',timeStyle:'short'});updateCountdown(data.opens_at);timer=setInterval(()=>updateCountdown(data.opens_at),1000)}
    }catch(error){message.textContent='目前無法讀取維護公告，請稍後再試。';console.error('停站狀態讀取失敗：',error)}
  }
  load();window.addEventListener('pagehide',()=>clearInterval(timer));
})();
