import React from "react";
import "./About.css";

function About() {
  return (
    <main className="about-page">
      <h1 className="about-title">About The Tournament</h1>

      <section className="about-content">
        <p className="about-description">
          Welcome to the ultimate proving ground. Our Professional Gaming
          Tournament brings together the finest squad talent and solo
          competitors to battle for glory, bragging rights, and massive
          rewards. Check out the official gameplay tournament demo below!
        </p>

        <div className="about-video">
          <iframe
            src="https://www.youtube.com/embed/i_auZr8h-f0?si=5jIjlTT7wmChsbiv"
            title="Tournament Gameplay Demo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>
    </main>
  );
}

export default About;