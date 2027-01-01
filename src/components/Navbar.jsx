import React, { useState } from "react";
import { useTheme } from "../context/ThemeContext";

const links = [
  ["home", "Home"], ["dashboard", "Player Hub"], ["about", "About"],
  ["explore", "Explore Games"], ["events", "Events & Scrims"], ["teams", "Teams & Squads"], ["issues", "Issue Tracker"], ["contact", "Contact"]
];

export default function Navbar({ activePage, onNavigate, username, onLogout, role }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleLinks = role === "admin" ? [["dashboard", "Admin Console"]] : links;
  const navigate = (page) => { onNavigate(page); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return <header className="site-navbar">
    <button className="site-brand" onClick={() => navigate("home")} aria-label="Go to home"><span className="brand-mark">P</span><span>PORKALAM<span className="brand-dot">.</span></span></button>
    <nav className={`site-nav-links ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
      {visibleLinks.map(([id,label]) => <button key={id} className={activePage === id ? "active" : ""} aria-current={activePage === id ? "page" : undefined} onClick={() => navigate(id)}>{label}</button>)}
      <button className="nav-profile-link" onClick={() => navigate("profile")}>◉ {role === "admin" ? "Admin profile" : username}</button>
      <span className={role === "admin" ? "admin-nav-label" : "sr-only"}>{role === "admin" ? "ADMINISTRATOR" : ""}</span>
      <button onClick={toggleTheme} className="nav-theme" aria-label="Toggle colour theme">{theme === "dark" ? "☀ Light" : "☾ Dark"}</button>
      <button className="nav-logout" onClick={() => { setMenuOpen(false); onLogout(); }}>Log out ↗</button>
    </nav>
    <button className="site-menu-toggle" aria-label="Toggle navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? "✕" : "☰"}</button>
  </header>;
}
