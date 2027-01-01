
import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import { notify as dispatchNotification } from "./lib/notifications";

import AuthLanding from "./components/AuthLanding";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/AdminDashboard";
import About from "./components/About";
import Explore from "./components/Explore";
import Arena from "./components/Arena";
import IssueApp from "./components/IssueApp";
import Contact from "./components/Contact";
import Home from "./components/Home";
import Teams from "./components/Teams";
import UserManual from "./components/UserManual";

import "./App.css";
import "./components/SiteShell.css";

// ========================================
// BACK TO TOP BUTTON
// ========================================

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="back-to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      title="Back to top"
    >
      {String.fromCharCode(8593)}
    </button>
  );
}
// ========================================
// PROFILE PAGE
// ========================================

function ProfilePage({
  profile,
  onProfileUpdated,
  onClose,
  onRequestDelete,
  onOpenManual,
}) {
  const [gamerTag, setGamerTag] = useState(profile.gamer_tag || "");
  const [phone, setPhone] = useState(profile.phone_number || "");
  const [age, setAge] = useState(String(profile.age || ""));
  const [busy, setBusy] = useState(false);

  async function saveProfile(event) {
    event.preventDefault();

    const cleanTag = gamerTag.trim();
    const cleanPhone = phone.trim();
    const parsedAge = Number(age);

    if (cleanTag.length < 3 || cleanTag.length > 24) {
      dispatchNotification(
        "Gamer ID must be between 3 and 24 characters.",
        "error"
      );
      return;
    }

    if (
      !/^\+?[0-9\s()-]{7,20}$/.test(cleanPhone) ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 13 ||
      parsedAge > 120
    ) {
      dispatchNotification(
        "Check your phone number and age (13â€“120).",
        "error"
      );
      return;
    }

    setBusy(true);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const userId = sessionData.session?.user?.id;

      if (!userId) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      const { data, error } = await supabase
        .from("profiles")
        .update({
          gamer_tag: cleanTag,
          phone_number: cleanPhone,
          age: parsedAge,
        })
        .eq("id", userId)
        .select("gamer_tag,phone_number,age,role")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "The profile was not updated. Check the profile update permission in Supabase and try again."
        );
      }

      onProfileUpdated(data);
      onClose("Profile updated successfully.");
    } catch (error) {
      console.error("Profile update failed:", error);

      const message =
        error?.code === "23505"
          ? "That Gamer ID is already taken."
          : error?.code === "42501"
          ? "We couldnâ€™t update your profile. Please contact support."
          : "We couldnâ€™t save your changes. Please try again.";

      dispatchNotification(message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site-page profile-page">
      <button
        type="button"
        className="profile-back"
        onClick={() => onClose()}
        aria-label="Back to home"
      >
        <span aria-hidden="true">â†</span> CLOSE PROFILE
      </button>

      <div className="page-heading">
        <span className="eyebrow">PLAYER SETTINGS</span>
        <h1>
          Your profile<span>.</span>
        </h1>
        <p>
          Update your player details and account preferences.
        </p>
      </div>

      <form className="profile-card" onSubmit={saveProfile}>
        <label>
          Gamer ID
          <input
            value={gamerTag}
            onChange={(e) => setGamerTag(e.target.value)}
            minLength="3"
            maxLength="24"
            required
          />
        </label>

        <label>
          Phone number
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </label>

        <label>
          Age
          <input
            type="number"
            min="13"
            max="120"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
        </label>

        <label>
          Account role
          <input value={profile.role || "Player"} disabled />
        </label>

        <div className="profile-actions">
          <button className="primary-action" disabled={busy}>
            {busy ? "SAVING..." : "SAVE CHANGES"}
          </button>

          <button
            type="button"
            className="danger-action"
            onClick={onRequestDelete}
            disabled={busy}
          >
            REQUEST ACCOUNT DELETION
          </button>
        </div>

        <button
          type="button"
          className="manual-profile-link"
          onClick={onOpenManual}
        >
          READ USER MANUAL & GUIDELINES →
        </button>
      </form>
    </main>
  );
}

// ========================================
// MAIN APPLICATION
// ========================================

function App() {
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [page, setPage] = useState("home");
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);

  // LOAD USER PROFILE
  const loadProfile = useCallback(async (user) => {
    if (!user) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("gamer_tag,phone_number,age,role")
      .eq("id", user.id)
      .single();

    const { data: latest } = await supabase.auth.getSession();

    if (latest.session?.user?.id !== user.id) return;

    if (error) {
      console.error("Could not load player profile:", error);
      setProfile(null);
      return;
    }

    setProfile({
      ...data,
      id: user.id,
      email: user.email,
    });
  }, []);

  // AUTHENTICATION INITIALIZATION
  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data } = await supabase.auth.getSession();

      if (active) {
        await loadProfile(data.session?.user || null);
      }

      if (active) {
        setAuthLoading(false);
      }
    }

    initialize();

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (!session) {
          setProfile(null);
        } else {
          loadProfile(session.user);
        }
      });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  // GLOBAL NOTIFICATIONS
  useEffect(() => {
    const onNotification = (event) => {
      const detail = event.detail || {};

      if (!detail.message) return;

      setToast({
        message: String(detail.message),
        type: detail.type || "info",
      });

      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }

      toastTimer.current = window.setTimeout(() => {
        setToast(null);
      }, 2000);
    };

    window.addEventListener(
      "porkalam:notification",
      onNotification
    );

    return () => {
      window.removeEventListener(
        "porkalam:notification",
        onNotification
      );

      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // AUTHENTICATION HANDLERS
  async function handleLogout() {
    setToast(null);
    await supabase.auth.signOut();
    setProfile(null);
    setPage("home");
  }

  function handleSignupComplete(message) {
    dispatchNotification(
      message ||
        "Your account has been created. Please log in with your Gamer ID or email.",
      "success"
    );
  }

  function handleLoginSuccess(user) {
    setProfile(user);
    setPage("home");
  }

  // NOTIFICATION HANDLERS
  function showToast(message, type = "info") {
    dispatchNotification(message, type);
  }

  function handleProfileClose(message) {
    setPage("home");

    if (message) {
      showToast(message, "success");
    }
  }

  function handleProfileUpdated(updated) {
    setProfile((current) => ({
      ...current,
      ...updated,
    }));
  }

  // ACCOUNT DELETION REQUEST
  async function requestDelete() {
    if (!profile?.id) {
      return showToast(
        "Please log in again before submitting a request.",
        "error"
      );
    }

    if (
      !window.confirm(
        "Submit an account deletion request? Your account will remain active until an administrator reviews it."
      )
    ) {
      return;
    }

    try {
      const { error } = await supabase
        .from("account_deletion_requests")
        .insert({
          user_id: profile.id,
          gamer_tag: profile.gamer_tag,
          email: profile.email || null,
        });

      if (error) {
        if (error.code === "23505") {
          return showToast(
            "You already have a pending account deletion request.",
            "error"
          );
        }

        console.error(
          "Account deletion request failed:",
          error
        );

        return showToast(
          "We couldnâ€™t submit your request. Please try again.",
          "error"
        );
      }

      showToast(
        "Your account deletion request was submitted. Your account remains active until it is reviewed.",
        "success"
      );
    } catch (error) {
      console.error(
        "Account deletion request failed:",
        error
      );

      showToast(
        "We couldnâ€™t submit your request. Please try again.",
        "error"
      );
    }
  }

  // PAGE RENDERING
  function renderPage() {
    if (!profile) return null;

    if (profile.role === "admin" && page !== "profile" && page !== "manual") {
      return <AdminDashboard onLogout={handleLogout} />;
    }

    switch (page) {
      case "home":
        return (
          <Home
            username={profile.gamer_tag}
            onNavigate={setPage}
          />
        );

      case "dashboard":
        return profile.role === "admin" ? (
          <AdminDashboard onLogout={handleLogout} />
        ) : (
          <Dashboard
            username={profile.gamer_tag}
            onNavigate={setPage}
          />
        );

      case "about":
        return <About />;

      case "explore":
        return <Explore />;

      case "events":
        return (
          <Arena
            username={profile.gamer_tag}
            profile={profile}
          />
        );

      case "teams":
        return <Teams profile={profile} />;

      case "issues":
        return (
          <IssueApp
            username={profile.gamer_tag}
            userId={profile.id}
          />
        );

      case "contact":
        return <Contact />;

      case "profile":
        return (
          <ProfilePage
            profile={profile}
            onProfileUpdated={handleProfileUpdated}
            onClose={handleProfileClose}
            onRequestDelete={requestDelete}
            onOpenManual={() => setPage("manual")}
          />
        );

      case "manual":
        return <UserManual onBack={() => setPage("profile")} />;

      default:
        return (
          <Home
            username={profile.gamer_tag}
            onNavigate={setPage}
          />
        );
    }
  }

  // LOADING SCREEN
  if (authLoading) {
    return (
      <div className="app-loading">
        <span className="loading-mark">P</span>
        <p>Loading Porkalam...</p>
      </div>
    );
  }

  // LOGIN AND SIGNUP SCREEN
  if (!profile) {
    return (
      <>
        <AuthLanding
          onLoginSuccess={handleLoginSuccess}
          signupNotice=""
          onSignupComplete={handleSignupComplete}
        />

        {toast && (
          <div
            className={`site-toast ${toast.type}`}
            role="status"
            aria-live="polite"
          >
            <span>
              {toast.type === "success"
                ? "âœ“"
                : toast.type === "error"
                ? "!"
                : "i"}
            </span>
            {toast.message}
          </div>
        )}

        <BackToTopButton />
      </>
    );
  }

  // AUTHENTICATED APPLICATION
  return (
    <div className="app-shell">
      <Navbar
        activePage={page}
        onNavigate={setPage}
        username={profile.gamer_tag}
        role={profile.role}
        onLogout={handleLogout}
      />

      {renderPage()}

      <BackToTopButton />

      {toast && (
        <div
          className={`site-toast ${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>
            {toast.type === "success"
              ? "âœ“"
              : toast.type === "error"
              ? "!"
              : "i"}
          </span>
          {toast.message}
        </div>
      )}

      <footer className="site-footer">
        <span>
          &#169; {new Date().getFullYear()} PORKALAM GAMING PLATFORM
        </span>

        <span>
          BUILT BY <b>KAMALESH N</b>
        </span>

        <a
          href="https://github.com/kamalesh06-tech"
          target="_blank"
          rel="noreferrer"
        >
          GITHUB â†—
        </a>
      </footer>
    </div>
  );
}

export default App;






