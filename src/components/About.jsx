import React from "react";
function About() {
  return (
    <main style={{ padding: "6rem 4rem", maxWidth: "1400px", margin: "0 auto", minHeight: "calc(100vh - 90px)" }}>
      <h1 style={{ color: "#ff5722", fontSize: "3.5rem", marginBottom: "2rem" }}>About The Tournament</h1>
      
      <div style={{ background: "rgba(30, 30, 30, 0.45)", backdropFilter: "blur(12px)", padding: "3rem", borderRadius: "12px", border: "1px solid #1f2833" }}>
        <p style={{ color: "#c5c6c7", fontSize: "1.3rem", lineHeight: "1.9", marginBottom: "2rem" }}>
          Welcome to the ultimate proving ground. Our Professional Gaming Tournament brings together the finest squad talent and solo competitors to battle for glory, bragging rights, and massive rewards. Check out the official gameplay tournament demo below!
        </p>

        {/* Responsive Video Aspect Ratio Container (16:9 Layout Fixed) */}
        <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", maxWidth: "100%", borderRadius: "8px", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>
          <iframe 
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
            src="https://www.youtube.com/embed/i_auZr8h-f0?si=5jIjlTT7wmChsbiv" 
            title="Tournament Gameplay Demo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </main>
  );
}

export default About;