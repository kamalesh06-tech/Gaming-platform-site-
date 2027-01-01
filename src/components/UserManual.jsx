import React from "react";
import "./UserManual.css";

const sections = [
  {
    number: "01",
    title: "Getting Started",
    points: [
      "Create an account using the Sign Up option.",
      "Log in using your registered Gamer ID or email.",
      "After successful login, you will reach the Home page.",
      "Keep your profile details up to date."
    ]
  },
  {
    number: "02",
    title: "Home & Player Hub",
    points: [
      "Use Home to explore the platform.",
      "Player Hub provides shortcuts to important features.",
      "Use the navigation menu to switch between sections."
    ]
  },
  {
    number: "03",
    title: "Explore Games",
    points: [
      "Browse available games and their information.",
      "Check game descriptions and trailers.",
      "Use official game links when visiting game destinations."
    ]
  },
  {
    number: "04",
    title: "Events & Scrims",
    points: [
      "Explore tournament and community event information.",
      "Submit scrim requests with accurate details.",
      "Check event requirements before participating."
    ]
  },
  {
    number: "05",
    title: "Teams & Squads",
    points: [
      "Create a team and manage your squad.",
      "Share your invite code with intended members.",
      "Use a valid invite code when joining a team.",
      "Respect other team members."
    ]
  },
  {
    number: "06",
    title: "Issue Tracker & Support",
    points: [
      "Report bugs or technical problems through Issue Tracker.",
      "Describe the issue clearly and provide relevant details.",
      "Keep your issue reference number for future follow-up."
    ]
  },
  {
    number: "07",
    title: "Profile & Account",
    points: [
      "Keep your Gamer ID, phone number and age accurate.",
      "Save changes after editing your profile.",
      "Use the account deletion request option if needed."
    ]
  },
  {
    number: "08",
    title: "Community Guidelines",
    points: [
      "Treat all players respectfully.",
      "Do not share passwords or sensitive account information.",
      "Do not misuse platform features or submit false reports.",
      "Avoid abusive, threatening or inappropriate content.",
      "Respect fair play and the gaming community."
    ]
  }
];

export default function UserManual({ onBack }) {
  return (
    <main className="manual-page">
      <header className="manual-header">
        <button className="manual-back" onClick={onBack}>
          ← BACK
        </button>
        <span>PORKALAM<span className="manual-dot">.</span></span>
      </header>

      <section className="manual-hero">
        <span className="manual-kicker">PLAYER GUIDE / OFFICIAL DOCUMENTATION</span>
        <h1>USER MANUAL<span>.</span></h1>
        <p>
          Everything you need to know about using Porkalam Gaming Platform.
          Explore the features, understand the guidelines and make the most
          of your gaming experience.
        </p>
      </section>

      <section className="manual-sections">
        {sections.map((section) => (
          <article className="manual-card" key={section.number}>
            <span className="manual-number">{section.number}</span>
            <div>
              <h2>{section.title}</h2>
              <ul>
                {section.points.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <footer className="manual-footer">
        <p>PLAY FAIR. STAY CONNECTED. KEEP LEVELING UP.</p>
        <span>© {new Date().getFullYear()} PORKALAM GAMING PLATFORM</span>
      </footer>
    </main>
  );
}