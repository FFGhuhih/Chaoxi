(function(){
  const D=window.SL_BASELINE;
  const onboardingMode=new URLSearchParams(location.search).get('mode')==='onboarding';
  const onboarding=window.SL_ONBOARDING;
  const panel=document.querySelector('#examPanel');
  const levels=D.levels;
  const categoryNames=D.categories.map(c=>c[0]);
  if(D.skillBanks)D.skillBanks['軟體設計']=Object.fromEntries(D.levels.map(level=>[level,onboarding?.questions||[]]));
  const testMode=Boolean(window.chaoxiTestMode?.active);
  const quizStorage=testMode?sessionStorage:localStorage;
  const draftKey=testMode?`chaoxi-test-${onboardingMode?'onboarding':'baseline'}-draft`:`chaoxi-${onboardingMode?'onboarding':'baseline'}-draft`;
  const submissionKey=testMode?`chaoxi-test-${onboardingMode?'onboarding':'baseline'}-submission`:`chaoxi-${onboardingMode?'onboarding':'baseline'}-submission`;
  const savedDraft=quizStorage.getItem(draftKey);
  let data=savedDraft?JSON.parse(savedDraft):{answers:{}};
  ['email','robloxId','discordId','examCode'].forEach(key=>delete data[key]);
  const oldSubmission=quizStorage.getItem(submissionKey);
  if(oldSubmission){try{const previous=JSON.parse(oldSubmission);['email','robloxId','discordId','examCode'].forEach(key=>delete previous[key]);quizStorage.setItem(submissionKey,JSON.stringify(previous))}catch{quizStorage.removeItem(submissionKey)}}
  const OPENS_AT='2026-12-11T10:00:00.000Z';
  let stage='checking-access', questionSet=[], questionIndex=0, gateTimer=null;
  const backStack=[];
  document.querySelector('#examRules').textContent=onboardingMode?onboarding.rules:D.rules;
  if(onboardingMode){document.querySelector('#examEyebrow').textContent='SL DEVELOPER ONBOARDING';document.querySelector('#examTitle').textContent='開發入職測驗';document.querySelector('#examIntroNote').textContent='本測驗不分等級，每個帳號僅能作答一次；答對 15 題以上為通過。';}

  function shuffle(items){
    const result=[...items];
    for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
    return result;
  }
  function questionId(question){
    const source=`${data.category}|${data.rank}|${question[0]}`;
    let hash=2166136261;
    for(let i=0;i<source.length;i++){hash^=source.charCodeAt(i);hash=Math.imul(hash,16777619)}
    return `${data.category}-${data.rank}-${(hash>>>0).toString(36)}`;
  }
  function startQuestions(items){
    if(!Array.isArray(data.integrityEvents))data.integrityEvents=[];
    questionSet=shuffle(items);
    questionIndex=0;
    if(!data.choiceOrders)data.choiceOrders={};
    move('question');
  }
  function saveDraft(){quizStorage.setItem(draftKey,JSON.stringify(data))}
  function move(nextStage){backStack.push({stage,questionIndex});stage=nextStage;render()}
  function selectedValue(name){return panel.querySelector(`input[name="${name}"]:checked`)?.value}
  function choiceMarkup(name,values,selected){return `<div class="choice-list">${values.map((value,i)=>`<label class="choice-row${selected===value?' selected':''}"><input type="radio" name="${name}" value="${escapeAttr(value)}" ${selected===value?'checked':''}><span>${escapeHtml(value)}</span></label>`).join('')}</div>`}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function escapeAttr(value){return escapeHtml(value)}
  function controls(backLabel='返回',nextLabel='下一步'){return `<div class="exam-error" id="examError"></div><div class="exam-controls"><button class="ghost" type="button" id="backButton">${backLabel}</button><button class="primary" type="button" id="nextButton">${nextLabel}</button></div>`}
  function wireControls(onNext){panel.querySelector('#backButton')?.addEventListener('click',goBack);panel.querySelector('#nextButton')?.addEventListener('click',onNext)}
  function error(message){const node=panel.querySelector('#examError');if(node)node.textContent=message}

  function render(){
    saveDraft();
    if(stage==='checking-access'){
      panel.innerHTML='<div class="exam-meta"><span>測驗資格確認</span><span>請稍候</span></div><h2>正在確認開放時間與重考資格…</h2><p class="exam-note">確認完成前不會進入測驗步驟。</p>';
      return;
    }
    if(stage==='login-required'){
      panel.innerHTML=`<div class="exam-meta"><span>登入工作室帳號</span><span>開始前請先登入</span></div><h2>登入後才能進行測驗</h2><p class="exam-note">請使用 Discord 登入。完成登入後即可${onboardingMode?'開始入職測驗':'選擇專業與等級'}。</p><div class="exam-error" id="examError"></div><div class="exam-controls"><a class="primary" href="../index.html">返回測驗目錄</a><button class="primary" type="button" id="requiredLogin">登入並繼續</button></div>`;
      panel.querySelector('#requiredLogin').addEventListener('click',()=>document.querySelector('#loginOpen')?.click());
      return;
    }
    if(stage==='category'){
      panel.innerHTML=`<div class="exam-meta"><span>選擇專業</span><span>專業類別</span></div><div class="step-bar"><span style="width:12%"></span></div><h2>請選擇專業</h2>${choiceMarkup('category',categoryNames,data.category)}${controls('離開測驗','下一步')}`;
      panel.querySelector('#backButton').onclick=()=>location.href='../index.html';
      panel.querySelector('#nextButton').onclick=()=>{const value=selectedValue('category');if(!value){error('請選擇一項開發專業。');return}if(data.category&&data.category!==value){delete data.rank;data.answers={};data.choiceOrders={}}data.category=value;data.categoryIndex=categoryNames.indexOf(value);move('rank')};return;
    }
    if(stage==='rank'){
      const c=D.categories[data.categoryIndex];const qno=[6,7,38,39,40,41,42,43,44,45,46][data.categoryIndex];
      panel.innerHTML=`<div class="exam-meta"><span>${escapeHtml(c[1])}</span><span>專業等級</span></div><div class="step-bar"><span style="width:16%"></span></div><h2>${escapeHtml(c[1])}<br><small>${escapeHtml(c[2])}</small></h2><p class="exam-note">${escapeHtml(D.reminder).replace(/\n/g,'<br>')}</p><div style="height:14px"></div>${choiceMarkup('rank',levels,data.rank)}${controls('上一步','開始作答')}`;
      wireControls(async()=>{const value=selectedValue('rank');if(!value){error('請選擇階級。');return}const button=panel.querySelector('#nextButton');button.disabled=true;error('正在確認測驗開放與重考資格…');try{const client=window.chaoxiSupabase;if(!client||!window.chaoxiAuthUser)throw new Error('請先登入 Discord 帳號。');const {data:gate,error:gateError}=await client.functions.invoke('admin-api',{body:{action:'quizStatus'}});if(gateError||gate?.error)throw new Error(gate?.error||gateError?.message||'無法確認測驗資格。');if(!gate.can_start){const when=gate.next_available_at?new Date(gate.next_available_at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}):'開放時間';error(gate.block_reason==='cooldown'?`完成測驗後 24 小時內不能重考，可於 ${when} 再次作答。`:'測驗將於 2026/12/11 18:00（UTC+8）開放；Admin 與 Owner 可提前開始。');return}if(data.rank&&data.rank!==value){data.answers={};data.choiceOrders={}}data.rank=value;if(data.category==='建模(Blender)'&&value==='B:基礎'){startQuestions(D.basicQuestions)}else if(data.category==='建模(Blender)'&&value==='A:了解'){startQuestions([...D.awareQuestions,...(D.skillBanks?.['建模(Blender)']?.['A:了解']||[])])}else{const items=D.skillBanks?.[data.category]?.[value]||[];if(items.length)startQuestions(items);else move('agreement')}}catch(err){error(err.message||'無法確認測驗資格。')}finally{if(panel.querySelector('#nextButton'))panel.querySelector('#nextButton').disabled=false}});return;
    }
    if(stage==='question'){
      const q=questionSet[questionIndex];
      const key=questionId(q);
      if(!data.choiceOrders)data.choiceOrders={};
      if(!data.choiceOrders[key])data.choiceOrders[key]=shuffle(q[1]);
      const options=data.choiceOrders[key];
      panel.innerHTML=`<div class="exam-meta"><span>${escapeHtml(data.category)} · ${escapeHtml(onboardingMode?'不分級':data.rank)}</span><span>${questionIndex+1} / ${questionSet.length}</span></div><div class="step-bar"><span style="width:${Math.round((questionIndex+1)/questionSet.length*100)}%"></span></div><h2 class="exam-question">${escapeHtml(q[0])}</h2>${choiceMarkup('skillAnswer',options,data.answers[key])}${controls(questionIndex?'上一題':(onboardingMode?'離開測驗':'返回階級'),questionIndex===questionSet.length-1?'前往規則與協議':'下一題')}`;
      panel.querySelector('#backButton').onclick=()=>{if(questionIndex){questionIndex--;render()}else goBack()};
      panel.querySelector('#nextButton').onclick=()=>{const value=selectedValue('skillAnswer');if(!value){error('請選擇一個答案。');return}data.answers[key]=value;if(questionIndex<questionSet.length-1){questionIndex++;render()}else move('agreement')};return;
    }
    if(stage==='agreement'){
      const policyText=onboardingMode?onboarding.rules:D.agreement;
      const consentPrompt=onboardingMode?'我確認本次答案均由本人獨立完成，未使用人工智慧工具、自動寫作助理或他人協助。':'你是否同意我們發配任務?(可自行申請任務)';
      const consentOptions=onboardingMode?['確認','不同意']:['同意','不同意','其他'];
      panel.innerHTML=`<div class="exam-meta"><span>閱讀指南與協議</span><span>最後確認</span></div><div class="step-bar"><span style="width:94%"></span></div><h2>指南與協議</h2><div class="policy-block">${escapeHtml(policyText)}</div>${onboardingMode?'<p class="exam-note">作答前請再次確認獨立完成聲明。</p>':'<p class="exam-note">協議提醒：依表單說明，倒數第二題請選擇「其他」並填寫「不同意」；最後一題末尾加上「同意」。</p>'}<h3 class="exam-question">${consentPrompt}</h3>${choiceMarkup('taskConsent',consentOptions,data.taskConsent)}${onboardingMode?'':`<label class="form-field" id="otherWrap" style="margin-top:10px;${data.taskConsent==='其他'?'':'display:none'}">其他內容<input class="other-entry" id="otherConsent" value="${escapeAttr(data.otherConsent||'')}" placeholder="請輸入"></label>`}<h3 class="exam-question">${onboardingMode?'請輸入「本人確認」完成最後確認。':'你是否了解並接受以上條款/規則?'}</h3><label class="form-field"><input id="termsCheck" type="text" value="${escapeAttr(data.termsCheck||'')}" placeholder="${onboardingMode?'本人確認':'請依表單要求填寫閱讀檢查文字'}" required></label>${controls('返回','提交測驗')}`;
      panel.querySelectorAll('input[name="taskConsent"]').forEach(input=>input.addEventListener('change',()=>{data.taskConsent=input.value;const other=panel.querySelector('#otherWrap');if(other)other.style.display=input.value==='其他'?'grid':'none'}));
      wireControls(async()=>{
        data.taskConsent=selectedValue('taskConsent');
        data.otherConsent=panel.querySelector('#otherConsent')?.value.trim()||'';
        data.termsCheck=panel.querySelector('#termsCheck').value.trim();
        if(!data.taskConsent){error('請回答是否同意任務分配。');return}
        if(onboardingMode&&data.taskConsent!=='確認'){error('需確認你是獨立完成本次作答，才能提交入職測驗。');return}
        if(onboardingMode&&data.termsCheck!=='本人確認'){error('請輸入「本人確認」完成最後確認。');return}
        if(data.taskConsent==='其他'&&!data.otherConsent){error('請填寫「其他」內容。');return}
        if(!data.termsCheck){error('請完成最後的閱讀檢查。');return}
        const submitButton=panel.querySelector('#nextButton');
        submitButton.disabled=true;
        submitButton.textContent='正在評分與儲存…';
        error('');
        try{
          const client=window.chaoxiSupabase;
          if(!client||!window.chaoxiAuthUser)throw new Error('登入狀態已失效，請重新登入。');
          const submittedAnswers=questionSet.map(question=>{
            const question_id=questionId(question);
            return {question_id,question_text:question[0],selected_answer:data.answers[question_id]||''};
          });
          const {data:result,error:submitError}=await client.functions.invoke('submit-quiz',{
            body:{
              category:data.category,
              level:data.rank,
              quiz_type:onboardingMode?'developer_onboarding':'developer_baseline',
              answers:submittedAnswers,
              task_consent:data.taskConsent,
              other_consent:data.otherConsent,
              terms_check:data.termsCheck,
              integrity_events:Array.isArray(data.integrityEvents)?data.integrityEvents.slice(0,200):[]
            }
          });
          if(submitError){
            let serverMessage='';
            try{
              const response=submitError.context;
              if(response&&typeof response.clone==='function'){
                const payload=await response.clone().json();
                serverMessage=payload?.error||'';
              }
            }catch{}
            const detail=serverMessage||result?.error||submitError.message||'提交失敗。';
            throw new Error(`${data.category} · ${data.rank}：${detail}`);
          }
          if(result?.error)throw new Error(result.error);
          data.completedAt=new Date().toISOString();
          data.attemptId=result.attempt_id;
          data.score=result.score;
          data.correctCount=result.correct_count;
          data.passed=result.passed;
          data.sheetSynced=result.sheet_synced;
          quizStorage.setItem(submissionKey,JSON.stringify(data));
          quizStorage.removeItem(draftKey);
          if(!testMode){
            const secure=location.protocol==='https:'?'; Secure':'';
            document.cookie=`chaoxi-baseline-completed=1; Max-Age=2592000; Path=/; SameSite=Lax${secure}`;
          }
          location.href=`result.html${onboardingMode?'?mode=onboarding':''}`;
        }catch(err){
          error(err.message||'提交失敗，請稍後再試。');
          submitButton.disabled=false;
          submitButton.textContent='提交測驗';
        }
      });return;
    }
  }

  function formatCountdown(milliseconds){
    const total=Math.max(0,Math.floor(milliseconds/1000));
    const days=Math.floor(total/86400);
    const hours=Math.floor((total%86400)/3600);
    const minutes=Math.floor((total%3600)/60);
    const seconds=total%60;
    return `${days} 天 ${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
  }
  function showAccessGate(kind,until){
    if(gateTimer){clearInterval(gateTimer);gateTimer=null}
    stage=kind==='cooldown'?'cooldown-gate':'schedule-gate';
    const heading=kind==='cooldown'?'暫時無法重考':'測驗尚未開放';
    const targetText=kind==='cooldown'?'可再次作答時間':'測驗開放時間';
    const notes=kind==='cooldown'
      ?'<li>完成一次測驗後，24 小時內不能再次作答。</li><li>倒數結束後會重新確認資格。</li>'
      :'<li>一般使用者須等到開放時間才能開始，畫面不會提供下一步。</li><li>Admin 與 Owner 登入後可提前開始。</li>';
    panel.innerHTML=`<div class="exam-meta"><span>測驗時間</span><span>資格確認</span></div><div class="step-bar"><span style="width:0%"></span></div><h2>${heading}</h2><p class="exam-note">${targetText}：2026/12/11 18:00（UTC+8）</p><div class="access-countdown" id="accessCountdown">${formatCountdown(until-Date.now())}</div><h3 class="exam-question">須知</h3><ul class="exam-note access-notes">${notes}<li>測驗期間請留在測驗頁；移出頁面或切換分頁會顯示警告並記錄。</li><li>請先閱讀頁面上方的考試規則與協議。</li></ul>`;
    const tick=()=>{
      const remaining=until-Date.now();
      const node=panel.querySelector('#accessCountdown');
      if(node)node.textContent=formatCountdown(remaining);
      if(remaining<=0){
        clearInterval(gateTimer);
        gateTimer=null;
        resolveEntryStage();
      }
    };
    tick();
    if(until>Date.now())gateTimer=setInterval(tick,1000);
  }
  async function resolveEntryStage(){
    if(gateTimer){clearInterval(gateTimer);gateTimer=null}
    stage='checking-access';
    render();
    const now=Date.now(), opensAt=Date.parse(OPENS_AT);
    if(!window.chaoxiAuthUser){
      if(now<opensAt){showAccessGate('schedule',opensAt);return}
      stage='login-required';render();return;
    }
    try{
      const client=window.chaoxiSupabase;
      if(!client)throw new Error('測驗服務尚未載入。');
      const {data:gate,error:gateError}=await client.functions.invoke('admin-api',{body:{action:'quizStatus',quiz_type:onboardingMode?'developer_onboarding':'developer_baseline'}});
      if(gateError||gate?.error)throw new Error(gate?.error||gateError?.message||'無法確認測驗資格。');
      if(gate?.block_reason==='already_used'){
        panel.innerHTML='<div class="exam-meta"><span>作答資格</span><span>已完成</span></div><h2>此入職測驗只能作答一次</h2><p class="exam-note">系統已找到此帳號的入職測驗紀錄。請洽南迴管理員查看結果。</p><div class="exam-controls"><a class="primary quiz-strong-cta" href="../index.html">回到測驗目錄</a></div>';stage='used-gate';return;
      }
      if(gate?.block_reason==='cooldown'&&gate.next_available_at){
        showAccessGate('cooldown',Date.parse(gate.next_available_at));return;
      }
      if(!gate?.can_start&&gate?.block_reason==='not_open'){
        showAccessGate('schedule',Date.parse(gate.opens_at||OPENS_AT));return;
      }
      if(onboardingMode){data.category=onboarding.category;data.rank=onboarding.level;data.integrityEvents=[];startQuestions(onboarding.questions)}else{stage='category';render()}
    }catch(error){
      if(now<opensAt){showAccessGate('schedule',opensAt);return}
      if(onboardingMode){stage='access-error';panel.innerHTML=`<div class="exam-meta"><span>測驗資格確認</span><span>暫時無法使用</span></div><h2>無法確認一次作答資格</h2><p class="exam-note">${escapeHtml(error.message||'請重新整理後再試。')}</p><div class="exam-controls"><button class="primary quiz-strong-cta" type="button" id="retryAccess">重新確認</button><a class="secondary" href="../index.html">回到測驗目錄</a></div>`;panel.querySelector('#retryAccess').onclick=resolveEntryStage;return}
      stage='category';render();
    }
  }

  function goBack(){const prev=backStack.pop();if(!prev){stage='category'}else{stage=prev.stage;questionIndex=prev.questionIndex}render()}
  let lastPointerLeave=0,lastPageHidden=0;
  function recordIntegrityEvent(trigger){
    if(stage!=='question'&&stage!=='agreement')return;
    const now=Date.now();
    if(trigger==='滑鼠移出測驗頁'){if(now-lastPointerLeave<1200)return;lastPointerLeave=now}else{if(now-lastPageHidden<1200)return;lastPageHidden=now}
    if(!Array.isArray(data.integrityEvents))data.integrityEvents=[];
    data.integrityEvents.push({trigger,triggered_at:new Date(now).toISOString(),stage,question_number:stage==='question'?questionIndex+1:null});
    saveDraft();
    const warning=document.querySelector('#integrityWarning');
    if(warning){warning.textContent=`警告：偵測到「${trigger}」。本次測驗已記錄 ${data.integrityEvents.length} 次，管理員可查看觸發位置。`;warning.classList.remove('hidden');clearTimeout(warning._hideTimer);warning._hideTimer=setTimeout(()=>warning.classList.add('hidden'),7000)}
  }
  document.documentElement.addEventListener('pointerleave',event=>{if(event.relatedTarget===null)recordIntegrityEvent('滑鼠移出測驗頁')});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')recordIntegrityEvent('切換頁面／分頁隱藏')});
  document.addEventListener('chaoxi-auth-changed',()=>resolveEntryStage());
  resolveEntryStage();
})();
