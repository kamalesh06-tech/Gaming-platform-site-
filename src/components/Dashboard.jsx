import React from "react";
import "./PlayerHub.css";

const actions=[
 {id:"explore",number:"01",eyebrow:"DISCOVER",title:"Find your next game",text:"Browse game profiles, watch trailers and open official download pages.",cta:"Explore games",icon:"◈"},
 {id:"events",number:"02",eyebrow:"COMMUNITY",title:"Events & scrims",text:"Find external tournament listings and post friendly scrim requests with other players.",cta:"Explore events",icon:"✦"},
 {id:"teams",number:"03",eyebrow:"SQUAD UP",title:"Teams & squads",text:"Create a team, share an invite code and build your player roster.",cta:"Open teams",icon:"♜"},
 {id:"issues",number:"04",eyebrow:"SUPPORT",title:"Get help with the platform",text:"Create a clear support report, keep its reference and send it to support.",cta:"Open support",icon:"⌁"},
 {id:"profile",number:"05",eyebrow:"YOUR ACCOUNT",title:"Keep your profile current",text:"Update your Gamer ID and player details whenever they change.",cta:"Edit profile",icon:"◎"}
];
export default function Dashboard({username="Player",onNavigate}){
 return <main className="player-hub site-page">
  <section className="hub-welcome">
   <div className="hub-welcome-copy"><span className="home-kicker"><i/> YOUR PLAYER SPACE</span><p className="hub-greeting">WELCOME BACK</p><h1>{username}<span className="hub-title-dot">.</span></h1><p className="hub-intro">This is your starting point. Choose what you want to do next — discover games, explore community activities, get support or manage your account.</p><div className="hub-welcome-actions"><button className="hub-main-action" onClick={()=>onNavigate?.("explore")}>Explore games <span>↗</span></button><button className="hub-alt-action" onClick={()=>onNavigate?.("profile")}>My profile</button></div></div>
   <div className="hub-visual" aria-label="Arena player space artwork"><div className="hub-visual-lines"/><span>ARENA / PLAYER SPACE</span><strong>READY<br/><em>WHEN<br/>YOU ARE.</em></strong><small>DISCOVER · CONNECT · PLAY</small><div className="hub-visual-status"><i/> PLAYER SESSION ACTIVE</div></div>
  </section>
  <section className="hub-section"><div className="hub-section-head"><div><span className="home-kicker">QUICK START / 05 PATHS</span><h2>What would you like to do?</h2></div><p>Each card takes you directly to the right place. Use the top menu whenever you want to switch sections.</p></div><div className="hub-actions">{actions.map(item=><article className="hub-action" key={item.id}><div className="hub-action-top"><span>{item.number} / {item.eyebrow}</span><b aria-hidden="true">{item.icon}</b></div><h3>{item.title}</h3><p>{item.text}</p><button onClick={()=>onNavigate?.(item.id)}>{item.cta}<span>↗</span></button></article>)}</div></section>
  <section className="hub-help"><div><span className="home-kicker">NEED A HAND?</span><h2>Not sure where to start?</h2><p>Start with Explore Games to browse available titles. If something isn't working, open a support report and include the steps you followed.</p></div><button onClick={()=>onNavigate?.("issues")}>Get platform support ↗</button></section>
 </main>;
}
