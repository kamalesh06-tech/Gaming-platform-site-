import React,{useState} from "react";
import emailjs from "@emailjs/browser";
import {notify} from "../lib/notifications";
import "./ContactPro.css";

// Restored the EmailJS configuration already used by the previous working contact form.
// These are browser-side EmailJS public identifiers, not Supabase secrets.
const SERVICE_ID=import.meta.env.VITE_EMAILJS_SERVICE_ID||"service_6gs8abe";
const TEMPLATE_ID=import.meta.env.VITE_EMAILJS_TEMPLATE_ID||"template_oyvio01";
const PUBLIC_KEY=import.meta.env.VITE_EMAILJS_PUBLIC_KEY||"QqZhU9dUHUniRmph-";

export default function Contact(){
 const [form,setForm]=useState({name:"",email:"",message:""});
 const [sending,setSending]=useState(false);
 const update=e=>setForm(v=>({...v,[e.target.name]:e.target.value}));
 async function sendFeedback(e){
  e.preventDefault();if(sending)return;
  if(!SERVICE_ID||!TEMPLATE_ID||!PUBLIC_KEY){notify("EmailJS configuration is missing. Please check the service, template and public key.","error");return;}
  if(form.message.trim().length<10){notify("Please write at least 10 characters so support can understand your message.","error");return;}
  setSending(true);
  try{
   const result=await emailjs.send(SERVICE_ID,TEMPLATE_ID,{
    from_name:form.name.trim(),
    from_email:form.email.trim(),
    reply_to:form.email.trim(),
    message:form.message.trim()
   },{publicKey:PUBLIC_KEY});
   if(result.status!==200)throw new Error("EmailJS returned status "+result.status);
   notify("Message sent successfully! Thanks for contacting us.","success");
   setForm({name:"",email:"",message:""});
  }catch(error){
   console.error("EmailJS send failed:",error);
   notify(error?.text||error?.message||"We couldn’t send your message. Please try again in a moment.","error");
  }finally{setSending(false);}
 }
 return <main className="contact-pro site-page">
  <header className="contact-pro-heading"><span className="home-kicker"><i/> LET'S CONNECT</span><h1>Talk to the <em>team.</em></h1><p>Questions, feedback or tournament ideas? Send a note and we'll take it from there.</p></header>
  <div className="contact-pro-layout">
   <section className="contact-pro-info"><span className="contact-pro-label">DIRECT CHANNELS</span><h2>Good games<br/>start with <em>good people.</em></h2><p>Choose a channel that works for you. For a detailed message, use the feedback form.</p>
    <div className="contact-socials">
     <a href="mailto:kamaleshnatarajan98@gmail.com" aria-label="Email Kamalesh" title="Email"><span>✉</span><div><small>EMAIL</small><b>Send an email</b></div><i>↗</i></a>
     <a href="https://github.com/kamalesh06-tech" target="_blank" rel="noreferrer" aria-label="GitHub profile" title="GitHub"><span>⌘</span><div><small>GITHUB</small><b>View GitHub profile</b></div><i>↗</i></a>
    </div><div className="contact-location"><span>RESPONSE CHANNEL</span><b>Messages are sent to the recipient configured in the EmailJS template.</b></div>
   </section>
   <section className="contact-pro-form"><div className="contact-form-top"><span className="contact-pro-label">SEND A MESSAGE</span><span className="contact-secure">● EMAILJS FEEDBACK</span></div><h2>What's on your <em>mind?</em></h2>
    <form onSubmit={sendFeedback}>
     <label htmlFor="contact-name">YOUR NAME</label><input id="contact-name" name="name" value={form.name} onChange={update} placeholder="Your name" autoComplete="name" required maxLength={80}/>
     <label htmlFor="contact-email">EMAIL ADDRESS</label><input id="contact-email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required maxLength={160}/>
     <label htmlFor="contact-message">MESSAGE</label><textarea id="contact-message" name="message" value={form.message} onChange={update} placeholder="Tell us what you'd like to share..." rows={6} required minLength={10} maxLength={3000}/>
     <button type="submit" disabled={sending}>{sending?"SENDING...":"SEND MESSAGE"} <span>↗</span></button>
     <small className="contact-form-note">Please don't include passwords, OTPs or sensitive account information. EmailJS acceptance does not guarantee inbox delivery.</small>
    </form>
   </section>
  </div>
 </main>;
}
