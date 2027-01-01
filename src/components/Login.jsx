import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import {notify} from "../lib/notifications";

export default function Login({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState(""); const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false); const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault(); setLoading(true);
    try {
      const { data, error: functionError } = await supabase.functions.invoke("gamer-tag-login", { body: { identifier: identifier.trim(), password } });
      let auth = null;
      if (!functionError && !data?.error && data?.access_token && data?.refresh_token) {
        const { data: sessionData, error: sessionError } = await supabase.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
        if (sessionError) { notify("Unable to start your session. Please try again.","error"); return; }
        auth = sessionData;
      } else if (identifier.trim().includes("@")) {
        // Email login fallback keeps admin email access working if the Gamer ID Edge Function is unavailable.
        const { data: directData, error: directError } = await supabase.auth.signInWithPassword({ email: identifier.trim(), password });
        if (!directError && directData.session) auth = directData;
      }
      if (!auth?.user) { notify("Invalid Gamer ID/email or password. Please try again.","error"); return; }
      const { data: profile, error: profileError } = await supabase.from("profiles").select("gamer_tag,phone_number,age,role").eq("id", auth.user.id).single();
      if (profileError) { notify("Signed in, but your player profile could not be loaded. Please contact support.","error"); await supabase.auth.signOut(); return; }
      onLoginSuccess({ ...profile, id: auth.user.id, email: auth.user.email });
    } catch (loginError) { console.error("Login failed:", loginError); notify("Unable to sign in right now. Please try again.","error"); }
    finally { setLoading(false); }
  }

  return <section className="auth-form-panel"><div className="auth-kicker">PLAYER ACCESS</div><h2>Welcome back<span>.</span></h2><p className="auth-subtitle">Enter the arena. Your next match awaits.</p>
    <form onSubmit={submit}><label>Gamer ID or Email</label><input value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Gamer ID or email address" autoComplete="username" required />
      <label>Password</label><div className="auth-password"><input type={visible?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" required /><button type="button" onClick={()=>setVisible(v=>!v)}>{visible?"Hide":"Show"}</button></div>
      <button className="auth-submit" disabled={loading}>{loading?"SIGNING IN...":"ENTER THE ARENA"}</button>
    </form></section>;
}
