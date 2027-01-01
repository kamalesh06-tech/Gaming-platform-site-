import React, { useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import UserManual from "./UserManual";
import "./AuthLanding.css";

export default function AuthLanding({
  onLoginSuccess,
  signupNotice,
  onSignupComplete,
}) {
  const [mode, setMode] = useState("login");
  const [showManual, setShowManual] = useState(false);

  if (showManual) {
    return <UserManual onBack={() => setShowManual(false)} />;
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <a className="auth-logo" href="#home">
          <span>P</span> PORKALAM<span className="orange">.</span>
        </a>
        <p>COMPETE · CONNECT · CONQUER</p>
        <a
          href="https://github.com/kamalesh06-tech/Gaming-platform"
          target="_blank"
          rel="noreferrer"
        >
          VIEW PROJECT →
        </a>
      </header>

      <section className="auth-layout" id="home">
        <div className="auth-poster">
          <div className="poster-orbit"></div>
          <div className="poster-content">
            <span className="poster-tag">✦ THE NEXT LEVEL STARTS HERE</span>
            <small>YOUR GAME. YOUR GLORY.</small>
            <h1>
              PLAY<br />
              HARDER<span>.</span>
              <br />
              <i>RISE HIGHER.</i>
            </h1>
            <p>
              One arena for competitive players. Discover tournaments, build
              your squad, track the action and prove what you're made of.
            </p>
            <div className="poster-features">
              <div><b>01</b>TOURNAMENTS<br /> & EVENTS</div>
              <div><b>02</b>SQUAD<br />MANAGEMENT</div>
              <div><b>03</b>MATCH<br />TRACKING</div>
            </div>
            <div className="poster-bottom">
              READY PLAYER ONE? <span>BUILT FOR GAMERS</span>
            </div>
          </div>
        </div>

        <div className="auth-side">
          <div className="auth-tabs">
            <button
              className={mode === "login" ? "selected" : ""}
              onClick={() => setMode("login")}
            >
              LOG IN
            </button>
            <button
              className={mode === "signup" ? "selected" : ""}
              onClick={() => setMode("signup")}
            >
              SIGN UP
            </button>
          </div>

          {mode === "login" ? (
            <>
              <Login onLoginSuccess={onLoginSuccess} />
              {signupNotice && (
                <p className="auth-success" role="status">{signupNotice}</p>
              )}
            </>
          ) : (
            <Signup
              onSignupComplete={(message) => {
                onSignupComplete?.(message);
                setMode("login");
              }}
              onClose={() => setMode("login")}
            />
          )}

          <p className="auth-footnote">
            ✦ Secure player accounts powered by Supabase
          </p>

          <button
            type="button"
            className="auth-manual-link"
            onClick={() => setShowManual(true)}
          >
            Read User Manual & Guidelines →
          </button>
        </div>
      </section>

      <footer className="auth-footer">
        <span>© {new Date().getFullYear()} PORKALAM GAMING PLATFORM</span>
        <span>BUILT BY <b>KAMALESH N</b></span>
        <a
          href="https://github.com/kamalesh06-tech"
          target="_blank"
          rel="noreferrer"
        >
          GITHUB →
        </a>
      </footer>
    </main>
  );
}
