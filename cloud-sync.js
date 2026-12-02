/* Optional shared Supabase sync for this demo. See SUPABASE-SETUP.md. */
(()=>{
  const cfg=window.READY_TO_CART_SUPABASE||{};
  let client=null, started=false, busy=false, pending=null, timer=null, status='offline', note='';
  const workspace='11111111-1111-4111-8111-111111111111';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const show=()=>{if(window.ReadyToCartApp?.render)window.ReadyToCartApp.render()};
  const setStatus=(value,message='')=>{status=value;note=message;show()};
  const api={
    panelHTML(){
      if(!cfg.url||!cfg.anonKey)return '';
      if(!window.supabase?.createClient)return '<aside class="card cloud-panel"><b>Shared syncing could not load</b><span class="mute">Connect to the internet and reload to load the Supabase client.</span></aside>';
      if(status==='connected')return `<aside class="card cloud-panel"><b>Demo shared sync: connected</b><span class="mute">${esc(note||'Demo records sync with this workspace. Do not enter real customer information.')}</span><button type="button" data-cloud-action="signout">Sign out</button></aside>`;
      if(status==='connecting')return '<aside class="card cloud-panel"><b>Connecting to shared sync…</b><span class="mute">Keep this page open for a moment.</span></aside>';
      if(status==='error')return `<aside class="card cloud-panel"><b>Shared sync needs attention</b><span class="mute">${esc(note)}</span>${loginForm()}</aside>`;
      return `<aside class="card cloud-panel"><b>Sign in to demo sync</b><span class="mute">Use an account added to this demo workspace. Do not enter real customer information.</span>${loginForm()}</aside>`;
    },
    async act(action){
      if(action==='signin'){
        const email=document.querySelector('#cloud-email')?.value.trim(),password=document.querySelector('#cloud-password')?.value;
        if(!email||!password)return setStatus('error','Enter the workspace account email and password.');
        if(!client)return setStatus('error','The shared connection is not ready. Check the project settings and reload.');
        setStatus('connecting');
        let result;try{result=await client.auth.signInWithPassword({email,password})}catch(error){return setStatus('error',error.message||'Could not reach the shared database.')}
        const {error}=result;
        if(error)return setStatus('error',error.message);
        await pull();
      }else if(action==='signout'){await client?.auth.signOut();setStatus('signedout','Signed out of shared sync.');}
    },
    queue(state){if(status!=='connected')return;pending=JSON.parse(JSON.stringify(state));clearTimeout(timer);if(!busy)timer=setTimeout(push,450)},
    async start(){
      if(started||!cfg.url||!cfg.anonKey)return;
      if(!window.supabase?.createClient){setStatus('error','The Supabase client did not load. Check the internet connection and reload.');return}
      started=true;client=window.supabase.createClient(cfg.url,cfg.anonKey);
      try{const {data}=await client.auth.getSession();
        if(data.session)await pull();else setStatus('signedout','Sign in to sync updates across devices.');
        client.auth.onAuthStateChange((_event,session)=>{if(!session)setStatus('signedout','Sign in to sync updates across devices.')});
      }catch(error){setStatus('error',error.message||'Could not connect to the shared database.')}
    }
  };
  function loginForm(){return '<div class="cloud-login"><input id="cloud-email" type="email" autocomplete="username" placeholder="Workspace email" aria-label="Workspace email"><input id="cloud-password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><button type="button" data-cloud-action="signin">Sign in</button></div>'}
  async function pull(){
    setStatus('connecting');
    const {data,error}=await client.from('workspace_state').select('payload').eq('workspace_id',workspace).maybeSingle();
    if(error)return setStatus('error',error.message);
    if(data?.payload)window.RTCApplyCloudState?.(data.payload);
    setStatus('connected',`Signed in as ${(await client.auth.getUser()).data.user?.email||'workspace member'}.`);
    client.channel('ready-to-cart-state').on('postgres_changes',{event:'UPDATE',schema:'public',table:'workspace_state',filter:`workspace_id=eq.${workspace}`},event=>{if(event.new?.payload)window.RTCApplyCloudState?.(event.new.payload)}).subscribe();
  }
  async function push(){
    if(!pending||status!=='connected'||busy)return;busy=true;const payload=pending;pending=null;
    let error;try{({error}=await client.from('workspace_state').update({payload,updated_at:new Date().toISOString()}).eq('workspace_id',workspace))}catch(e){error=e}
    busy=false;if(error)setStatus('error',`Could not save shared changes: ${error.message}`);else if(pending){clearTimeout(timer);timer=setTimeout(push,100)}
  }
  window.RTCCloud=api;
})();
