import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import {notify} from "../lib/notifications";

export default function Signup({ onSignupComplete, onClose }) {
  const [gamerTag, setGamerTag] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [age, setAge] = useState("");
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false); const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 120) { notify("You must be at least 13 years old.","error"); return; }
    if (password.length < 8) { notify("Password must contain at least 8 characters.","error"); return; }
    if (password !== confirm) { notify("Passwords do not match.","error"); return; }
    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone.trim())) { notify("Enter a valid phone number.","error"); return; }
    if (gamerTag.trim().length < 3 || gamerTag.trim().length > 24) { notify("Gamer ID must be 3–24 characters.","error"); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { gamer_tag: gamerTag.trim(), phone_number: phone.trim(), age: parsedAge } } });
      if (error) { console.error("Signup failed:", error); notify("We couldn’t create your account. Please check your details and try again.","error"); return; }
      if (!data.session) { onSignupComplete?.("Your account was created. Please check your email for a confirmation link, then log in."); return; }
      await supabase.auth.signOut();
      onSignupComplete?.("Your account has been created. Please log in with your Gamer ID or email.");
    } catch (error) { console.error("Signup failed:", error); notify("We couldn’t create your account. Please try again.","error"); }
    finally { setLoading(false); }
  }

  return <section className="auth-form-panel auth-signup">
    <div className="auth-kicker">JOIN THE COMMUNITY</div><h2>Create your player ID<span>.</span></h2><p className="auth-subtitle">Build your profile and get tournament-ready.</p>
    <form onSubmit={submit}>
      <label>Gamer ID</label><input value={gamerTag} onChange={e=>setGamerTag(e.target.value)} placeholder="Choose a unique Gamer ID" minLength={3} maxLength={24} required />
      <label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
      <div className="auth-fields"><div><label>Phone number</label><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91..." minLength={7} maxLength={20} required /></div><div><label>Age (13+)</label><input type="number" value={age} onChange={e=>setAge(e.target.value)} min="13" max="120" placeholder="Age" required /></div></div>
      <label>Password</label><div className="auth-password"><input type={showPass?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} placeholder="Minimum 8 characters" autoComplete="new-password" required /><button type="button" onClick={()=>setShowPass(v=>!v)}>{showPass?"Hide":"Show"}</button></div>
      <label>Confirm password</label><div className="auth-password"><input type={showConfirm?"text":"password"} value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} placeholder="Re-enter password" autoComplete="new-password" required /><button type="button" onClick={()=>setShowConfirm(v=>!v)}>{showConfirm?"Hide":"Show"}</button></div>
<button className="auth-submit" disabled={loading}>{loading?"CREATING ACCOUNT...":"CREATE ACCOUNT"}</button>
    </form><button className="auth-switch" type="button" onClick={onClose}>Already registered? <b>Log in</b></button>
  </section>;
}
