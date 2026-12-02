/* Staff sign-in is checked against Supabase Auth and the staff_roles table.
   Configure only a project URL and public anon key in supabase-config.js. */
(() => {
  const cfg = window.READY_TO_CART_SUPABASE || {};
  const requiredRole = document.body.dataset.role;
  const state = { status: 'checking', user: null, error: '', client: null };
  const allowed = {
    store: ['store', 'owner', 'admin'],
    rider: ['rider', 'owner', 'admin'],
    admin: ['admin', 'owner'],
    monitor: ['admin', 'owner']
  };
  function configured() { return !!(cfg.url && cfg.anonKey && window.supabase?.createClient); }
  async function refresh(session) {
    state.user = session?.user || null;
    state.error = '';
    if (!state.user) state.status = configured() ? 'signedout' : 'unconfigured';
    else {
      state.status = 'checking'; window.RTCStaffAuthChanged?.();
      const { data, error } = await state.client.from('staff_roles').select('role,store_id').eq('user_id', state.user.id);
      if (error) { state.status = 'error'; state.error = 'Could not verify this account’s staff access. Check the staff role setup.'; }
      else if ((data || []).some(row => allowed[requiredRole]?.includes(row.role))) state.status = 'authorized';
      else { state.status = 'unauthorized'; state.error = 'This account does not have access to this app.'; }
    }
    window.RTCStaffAuthChanged?.();
  }
  async function start() {
    if (!configured()) { state.status = 'unconfigured'; window.RTCStaffAuthChanged?.(); return; }
    state.client = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storageKey: 'rtc-staff-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    state.client.auth.onAuthStateChange((_event, session) => { setTimeout(() => refresh(session), 0); });
    const { data, error } = await state.client.auth.getSession();
    if (error) { state.status = 'error'; state.error = 'Could not check your sign-in. Please reload this page.'; window.RTCStaffAuthChanged?.(); return; }
    await refresh(data.session);
  }
  async function signIn(email, password) {
    if (!state.client) throw new Error('Staff sign-in has not been configured yet.');
    const { data, error } = await state.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await refresh(data.session);
  }
  async function signOut() { if (state.client) await state.client.auth.signOut(); await refresh(null); }
  function panel() {
    if (state.status === 'authorized') return '';
    const msg = state.error ? `<p class="bad" role="alert">${state.error}</p>` : '';
    if (state.status === 'checking') return `<main class="staff-auth card stack"><h2>Checking staff access</h2><p class="mute">Please wait while this account is verified.</p></main>`;
    if (state.status === 'unconfigured') return `<main class="staff-auth card stack"><h2>Staff sign-in</h2><p>Staff sign-in is not configured yet.</p><p class="mute">A business owner must connect the Supabase project and assign staff roles before these pages can be used. Do not enter a password here until setup is complete.</p></main>`;
    return `<main class="staff-auth card stack"><h2>Staff sign-in</h2>${msg}<form id="staff-login-form" class="stack"><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="pri" type="submit">Sign in</button></form>${state.status==='unauthorized'?'<button type="button" data-staff-action="signout">Sign out</button>':''}</main>`;
  }
  document.addEventListener('submit', async event => {
    if (event.target.id !== 'staff-login-form') return;
    event.preventDefault(); const form = event.target; const button = form.querySelector('button[type="submit"]');
    button.disabled = true; state.error = '';
    try { await signIn(form.elements.email.value.trim(), form.elements.password.value); }
    catch (error) { state.status = 'signedout'; state.error = error.message || 'Sign-in failed. Check the email and password.'; window.RTCStaffAuthChanged?.(); }
    finally { button.disabled = false; }
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-staff-action="signout"]')) signOut().catch(() => { state.error = 'Could not sign out. Please try again.'; window.RTCStaffAuthChanged?.(); });
  });
  window.RTCStaffAuth = { start, panel, signOut, get authorized() { return state.status === 'authorized'; } };
})();
