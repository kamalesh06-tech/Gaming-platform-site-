
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/notifications";
import "./IssueTrackerPro.css";

const initialForm = {
  title: "",
  category: "Bug report",
  priority: "Medium",
  description: ""
};

const priorityLabels = {
  High: "Urgent",
  Medium: "Normal",
  Low: "Not urgent"
};

const statusLabels = {
  Open: "Received",
  "In Progress": "Being reviewed",
  Resolved: "Problem fixed",
  Closed: "Completed"
};

export default function IssueApp({ username = "Player", userId }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const refreshTickets = useCallback(async (silent = false) => {
    if (!userId) {
      setError("Please sign in again to view your reports.");
      setLoading(false);
      return;
    }

    if (silent) setRefreshing(true);
    else setLoading(true);

    const { data, error: fetchError } = await supabase
      .from("support_tickets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Report loading failed:", fetchError);
      setError("We couldn't load your reports. Please try again.");
    } else {
      setItems(data || []);
      setError("");
    }

    setLoading(false);
    setRefreshing(false);
  }, [userId]);

  useEffect(() => {
    refreshTickets();
  }, [refreshTickets]);

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const title = form.title.trim();
    const description = form.description.trim();

    if (!userId) {
      notify("Please sign in again before sending your report.", "error");
      return;
    }

    if (title.length < 5 || description.length < 20) {
      notify("Please enter a title (at least 5 characters) and explain the problem (at least 20 characters).", "error");
      return;
    }

    setSubmitting(true);

    const ticketNumber =
      "AR-" + Date.now().toString(36).toUpperCase();

    try {
      const { data, error: insertError } = await supabase
        .from("support_tickets")
        .insert({
          user_id: userId,
          ticket_number: ticketNumber,
          title,
          description,
          category: form.category,
          priority: form.priority
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setItems((current) => [data, ...current]);
      setForm(initialForm);
      setFilter("All");
      setQuery("");

      notify("Your report has been sent successfully!", "success");
    } catch (err) {
      console.error("Report submission failed:", err);
      notify("We couldn't send your report. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();

    return items.filter((ticket) => {
      const priorityMatches =
        filter === "All" || ticket.priority === filter;

      const searchMatches = [
        ticket.ticket_number,
        ticket.title,
        ticket.description,
        ticket.category,
        ticket.status,
        ticket.admin_response || ""
      ].join(" ").toLowerCase().includes(search);

      return priorityMatches && searchMatches;
    });
  }, [items, filter, query]);

  const copy = async (ticketNumber) => {
    try {
      await navigator.clipboard.writeText(ticketNumber);
      setCopied(ticketNumber);
      notify("Reference number copied!", "success");
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      notify("Couldn't copy the reference number.", "error");
    }
  };

  const count = (priority) =>
    priority === "All"
      ? items.length
      : items.filter((ticket) => ticket.priority === priority).length;

  return (
    <main className="site-page tracker-page">
      <header className="tracker-heading">
        <span className="home-kicker">
          <i /> PLAYER HELP CENTER
        </span>
        <h1>Let's fix it <em>together.</em></h1>
        <p>
          Welcome, {username}. Tell us what went wrong and check for updates
          anytime from your account.
        </p>
      </header>

      <div className="tracker-layout">
        <section className="tracker-form-card">
          <div className="tracker-card-kicker">01 / SEND US A REPORT</div>
          <h2>What do you need help with?</h2>

          <form onSubmit={submit}>
            <label>
              What is the problem?
              <input
                name="title"
                value={form.title}
                onChange={update}
                placeholder="Example: I can't update my profile"
                maxLength={100}
                minLength={5}
                required
              />
            </label>

            <div className="tracker-form-row">
              <label>
                Choose a category
                <select name="category" value={form.category} onChange={update}>
                  <option>Bug report</option>
                  <option>Login / account</option>
                  <option>Tournament registration</option>
                  <option>Game / link issue</option>
                  <option>Suggestion</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                How urgent is it?
                <select name="priority" value={form.priority} onChange={update}>
                  <option value="Low">Not urgent</option>
                  <option value="Medium">Normal</option>
                  <option value="High">Urgent</option>
                </select>
              </label>
            </div>

            <label>
              Tell us what happened
              <textarea
                name="description"
                value={form.description}
                onChange={update}
                rows={6}
                minLength={20}
                maxLength={2000}
                placeholder="Which page were you using? What did you try? What happened, and what did you expect?"
                required
              />
            </label>

            <p className="tracker-hint">
              Never share your password or verification codes.
            </p>

            <button className="tracker-submit" disabled={submitting}>
              {submitting ? "SENDING REPORT..." : "SEND REPORT"}
              <span>↗</span>
            </button>
          </form>
        </section>

        <section className="tracker-list-card">
          <div className="tracker-list-top">
            <div>
              <div className="tracker-card-kicker">02 / YOUR REPORTS</div>
              <h2>My Reports</h2>
            </div>

            <span className="tracker-total">
              {items.length} REPORTS
            </span>
          </div>

          <div className="tracker-stats">
            {["All", "High", "Medium", "Low"].map((priority) => (
              <button
                key={priority}
                type="button"
                className={filter === priority ? "selected" : ""}
                onClick={() => setFilter(priority)}
              >
                <b>{count(priority)}</b>
                <span>
                  {priority === "All" ? "All reports" : priorityLabels[priority]}
                </span>
              </button>
            ))}
          </div>

          <div className="tracker-list-top">
            <input
              className="tracker-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your reports..."
              aria-label="Search your reports"
            />
            <button
              type="button"
              className="tracker-refresh"
              onClick={() => refreshTickets(true)}
              disabled={refreshing || loading}
            >
              {refreshing ? "Checking..." : "↻ Check for Updates"}
            </button>
          </div>

          {loading ? (
            <div className="tracker-empty">
              <b>Loading your reports...</b>
              <p>Please wait a moment.</p>
            </div>
          ) : error ? (
            <div className="tracker-empty">
              <b>We couldn't load your reports</b>
              <p>{error}</p>
              <button
                type="button"
                className="tracker-refresh"
                onClick={() => refreshTickets()}
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="tracker-ticket-list">
              {visible.length === 0 ? (
                <div className="tracker-empty">
                  <span>◉</span>
                  <b>{items.length ? "No matching reports" : "No reports yet"}</b>
                  <p>
                    {items.length
                      ? "Try another search or category."
                      : "Send us a report if you need help. You can track it here."}
                  </p>
                </div>
              ) : (
                visible.map((ticket) => (
                  <article className="tracker-ticket" key={ticket.id}>
                    <div className="tracker-ticket-top">
                      <button
                        type="button"
                        className="ticket-copy-id"
                        onClick={() => copy(ticket.ticket_number)}
                        title="Copy reference number"
                      >
                        {copied === ticket.ticket_number
                          ? "COPIED"
                          : "REF: " + ticket.ticket_number + " ⧉"}
                      </button>

                      <span className={"priority-" + ticket.priority.toLowerCase()}>
                        {priorityLabels[ticket.priority] || ticket.priority}
                      </span>
                    </div>

                    <h3>{ticket.title}</h3>
                    <p>{ticket.description}</p>

                    <div className="tracker-ticket-meta">
                      <span>{ticket.category}</span>
                      <span>
                        {ticket.updated_at
  ? new Date(ticket.updated_at).toLocaleString()
  : "Date unavailable"}
                      </span>
                      <span className="ticket-status">
                        {statusLabels[ticket.status] || ticket.status}
                      </span>
                    </div>

                    {ticket.admin_response && (
                      <div className="tracker-admin-response">
                        <b>REPLY FROM OUR TEAM</b>
                        <p>{ticket.admin_response}</p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          )}

          <p className="tracker-storage-note">
            Your reports are saved to your account. Only you and our support
            team can see them. Come back anytime to check for updates and replies.
          </p>
        </section>
      </div>
    </main>
  );
}
