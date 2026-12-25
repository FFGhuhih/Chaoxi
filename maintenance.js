(()=>{
  const message=document.querySelector('#maintenanceMessage'),windowBox=document.querySelector('#maintenanceWindow');
  const time=document.querySelector('#maintenanceOpensAt'),countdown=document.querySelector('#maintenanceCountdown');
  let countdownTimer=null,statusTimer=null,statusCheckRunning=false,currentOpensAt='';
  function returnToRequestedPage(){
    const base=new URL('.',location.href),requested=new URLSearchParams(location.search).get('from')||'index.html';
    let target;try{target=new URL(requested,base)}catch{target=new URL('index.html',base)}
    if(target.origin!==location.origin||!target.pathname.startsWith(base.pathname))target=new URL('index.html',base);
    location.replace(target.href);
  }
  function updateCountdown(date){
    const remaining=new Date(date).getTime()-Date.now();
    if(remaining<=0){countdown.textContent='預定開放時間已到，請稍後重新整理。';return}
    const days=Math.floor(remaining/86400000),hours=Math.floor(remaining%86400000/3600000),minutes=Math.floor(remaining%3600000/60000),seconds=Math.floor(remaining%60000/1000);
    countdown.textContent=`距離預定開放還有 ${days} 天 ${hours} 小時 ${minutes} 分 ${seconds} 秒`;
  }
  async function load(){
    if(statusCheckRunning)return;
    statusCheckRunning=true;
    try{
      const {data,error}=await window.chaoxiSupabase.functions.invoke('admin-api',{body:{action:'siteStatus'}});
      if(error)throw error;
      if(!data?.maintenance_enabled){returnToRequestedPage();return}
      message.textContent=data.reason||'網站目前維護中。';
      if(data.opens_at&&data.opens_at!==currentOpensAt){currentOpensAt=data.opens_at;windowBox.classList.remove('hidden');time.textContent=new Date(data.opens_at).toLocaleString('zh-TW',{dateStyle:'long',timeStyle:'short'});if(countdownTimer)clearInterval(countdownTimer);updateCountdown(data.opens_at);countdownTimer=setInterval(()=>updateCountdown(data.opens_at),1000)}
      else if(!data.opens_at){currentOpensAt='';windowBox.classList.add('hidden');if(countdownTimer){clearInterval(countdownTimer);countdownTimer=null}}
    }catch(error){console.error('停站狀態讀取失敗：',error)}
    finally{statusCheckRunning=false}
  }
  load();statusTimer=setInterval(load,1000);window.addEventListener('pagehide',()=>{clearInterval(countdownTimer);clearInterval(statusTimer)});
})();
