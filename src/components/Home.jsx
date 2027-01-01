import React from "react";
import "./Home.css";

const features = [
  { number: "01", title: "Discover games", text: "Explore competitive titles, trailers and official game destinations.", page: "explore", label: "Explore games" },
  { number: "02", title: "Join tournaments", text: "Find your format, register your squad and step into the arena.", page: "events", label: "Enter tournaments" },
  { number: "03", title: "Track the action", text: "Keep your player space and platform updates in one place.", page: "dashboard", label: "Open dashboard" },
];

export default function Home({ username, onNavigate }) {
  return <main className="home-page">
    <section className="home-hero">
      <div className="home-hero-copy">
        <span className="home-kicker"><i/> THE COMMUNITY GAMING ARENA</span>
        <h1>MAKE YOUR<br/><em> NEXT MOVE.</em></h1>
        <p className="home-lead">Welcome back, <strong>{username}</strong>. Discover your next challenge, connect with players and make every match count.</p>
        <div className="home-actions">
          <button className="home-primary" onClick={() => onNavigate("events")}>Explore events <span>↗</span></button>
          <button className="home-secondary" onClick={() => onNavigate("explore")}>Browse games</button>
        </div>
        <div className="home-proof"><span><b>01</b> PLAYER HUB</span><span><b>02</b> GAME DISCOVERY</span><span><b>03</b> EVENTS & SCRIMS</span></div>
      </div>
      <div className="home-hero-art" aria-label="Gaming arena artwork">
        <div className="home-art-grid"/>
        <div className="home-art-ring ring-one"/><div className="home-art-ring ring-two"/>
        <div className="home-art-panel"><span>ARENA / 2026</span><strong>PLAY<br/>TO<br/><i>WIN.</i></strong><small>YOUR SKILL. YOUR STORY.</small></div>
        <div className="home-art-chip">● PLAYER ONLINE</div>
        <div className="home-art-index">A / 001</div>
      </div>
    </section>
    <section className="home-section">
      <div className="home-section-heading"><div><span className="home-kicker">YOUR NEXT LEVEL</span><h2>Everything starts <em>here.</em></h2></div><p>A focused space for players to discover games, get tournament-ready and stay connected.</p></div>
      <div className="home-feature-grid">{features.map(item => <article className="home-feature" key={item.number}><span className="feature-number">{item.number}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><button onClick={() => onNavigate(item.page)}>{item.label} <span>↗</span></button></article>)}</div>
    </section>
    <section className="home-cta"><div><span className="home-kicker">READY WHEN YOU ARE</span><h2>YOUR ARENA.<br/><em>YOUR RULES.</em></h2></div><button className="home-primary" onClick={() => onNavigate("dashboard")}>Go to my player hub ↗</button></section>
  </main>;
}
