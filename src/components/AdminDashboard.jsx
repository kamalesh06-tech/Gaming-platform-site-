
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/notifications";
import "./AdminConsole.css";
import AdminTeams from "./AdminTeams";
import AdminArena from "./AdminArena";

export default function AdminDashboard({ onLogout }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletionRequests, setDeletionRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");

  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState("");
  const [ticketDrafts, setTicketDrafts] = useState({});
  const [ticketSavingId, setTicketSavingId] = useState(null);

  const [section, setSection] = useState("overview");
  const [deletingId, setDeletingId] = useState(null);

  async function refreshDeletionRequests() {
    setRequestsLoading(true);

    const { data, error } = await supabase
      .from("account_deletion_requests")
      .select("id,user_id,gamer_tag,email,status,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setRequestsError(error.message);
    } else {
      setDeletionRequests(data || []);
      setRequestsError("");
    }

    setRequestsLoading(false);
  }

  const refreshTickets = useCallback(async () => {
    setTicketsLoading(true);

    const { data, error } = await supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin ticket loading failed:", error);
      setTicketsError(error.message);
      setTicketsLoading(false);
      return;
    }

    const ticketRows = data || [];
    const userIds = [...new Set(ticketRows.map((ticket) => ticket.user_id))];

    let profileMap = {};

    if (userIds.length) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id,gamer_tag")
        .in("id", userIds);

      if (profileError) {
        console.error("Ticket owner lookup failed:", profileError);
      } else {
        profileMap = Object.fromEntries(
          (profileData || []).map((profile) => [
            profile.id,
            profile.gamer_tag || "Player"
          ])
        );
      }
    }

    const enrichedTickets = ticketRows.map((ticket) => ({
      ...ticket,
      player_name: profileMap[ticket.user_id] || "Player"
    }));

    setTickets(enrichedTickets);

    setTicketDrafts((current) => {
      const next = { ...current };

      enrichedTickets.forEach((ticket) => {
        if (!next[ticket.id]) {
          next[ticket.id] = {
            status: ticket.status,
            response: ticket.admin_response || ""
          };
        }
      });

      return next;
    });

    setTicketsError("");
    setTicketsLoading(false);
  }, []);

  async function saveTicket(ticket) {
    const draft = ticketDrafts[ticket.id] || {
      status: ticket.status,
      response: ticket.admin_response || ""
    };

    if (ticketSavingId) return;

    if (draft.response.length > 2000) {
      notify("Admin response cannot exceed 2000 characters.", "error");
      return;
    }

    setTicketSavingId(ticket.id);

    const { data, error } = await supabase
      .from("support_tickets")
      .update({
        status: draft.status,
        admin_response: draft.response.trim() || null
      })
      .eq("id", ticket.id)
      .select()
      .single();

    if (error) {
      console.error("Ticket update failed:", error);
      notify(error.message || "Could not update this ticket.", "error");
    } else {
      setTickets((current) =>
        current.map((item) =>
          item.id === ticket.id
            ? { ...item, ...data, player_name: ticket.player_name }
            : item
        )
      );

      setTicketDrafts((current) => ({
        ...current,
        [ticket.id]: {
          status: data.status,
          response: data.admin_response || ""
        }
      }));

      notify("Ticket updated successfully.", "success");
    }

    setTicketSavingId(null);
  }

  async function handleDeleteAccount(request) {
    const label = request.gamer_tag || request.email || "this account";

    if (!window.confirm(
      `Permanently delete ${label}? This removes the Supabase login and profile. This action cannot be undone.`
    )) return;

    setDeletingId(request.id);

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-delete-account",
        { body: { request_id: request.id } }
      );

      if (error) {
        let detail = error.message || "Account deletion failed.";
        try {
          const payload = await error.context.clone().json();
          if (payload?.error) detail = payload.error;
        } catch {}
        throw new Error(detail);
      }

      if (data?.error) throw new Error(data.error);

      notify(data?.message || "Account deleted successfully.", "success");

      await refreshDeletionRequests();

      const { data: profileData } = await supabase
        .from("profiles")
        .select("id,gamer_tag,phone_number,age,role,created_at")
        .order("created_at", { ascending: false });

      setUsers(profileData || []);
    } catch (error) {
      console.error("Admin account deletion failed:", error);
      notify(error.message || "Could not delete this account. Please try again.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleRemoveRequest(request) {
    if (!window.confirm(
      "Permanently remove this processed deletion request? This will not affect any account."
    )) return;

    setDeletingId(request.id);

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-remove-deletion-request",
        { body: { request_id: request.id } }
      );

      if (error) {
        let detail = error.message || "Could not remove request.";
        try {
          const payload = await error.context.clone().json();
          if (payload?.error) detail = payload.error;
        } catch {}
        throw new Error(detail);
      }

      if (data?.error) throw new Error(data.error);

      notify("Deletion request removed successfully.", "success");
      await refreshDeletionRequests();
    } catch (error) {
      console.error("Admin request removal failed:", error);
      notify(error.message || "Could not remove this request.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    document.body.classList.add("admin-mode");
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,gamer_tag,phone_number,age,role,created_at")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) setError(error.message);
      else setUsers(data || []);

      setLoading(false);
    }

    load();
    refreshDeletionRequests();
    refreshTickets();

    return () => {
      active = false;
      document.body.classList.remove("admin-mode");
    };
  }, [refreshTickets]);

  const playerCount = users.filter((u) => u.role !== "admin").length;
  const pendingTickets = tickets.filter(
    (ticket) => ticket.status === "Open" || ticket.status === "In Progress"
  ).length;

  const pageTitle =
  section === "overview"
    ? "Dashboard"
    : section === "players"
    ? "Players"
    : section === "deletions"
    ? "Account removal requests"
    : section === "teams"
    ? "Teams"
    : section === "arena"
    ? "Arena Management"
    : "Player reports";

  return (
    <main className="site-page admin-console">
      <aside className="admin-sidebar">
        <div className="admin-emblem">
          <span>Ａ</span>
          <div>
            <b>AVENGERS</b>
            <small>COMMAND CENTER</small>
          </div>
        </div>

        <div className="admin-side-label">OPERATIONS</div>

        <button
          className={section === "overview" ? "selected" : ""}
          onClick={() => setSection("overview")}
        >
          <span>⌂</span> Overview
        </button>

        <button
          className={section === "players" ? "selected" : ""}
          onClick={() => setSection("players")}
        >
          <span>♙</span> Player directory
        </button>

        <button
          className={section === "deletions" ? "selected" : ""}
          onClick={() => setSection("deletions")}
        >
          <span>⚑</span> Deletion requests
          {deletionRequests.filter((r) => r.status === "pending").length > 0 && (
            <b className="admin-request-count">
              {deletionRequests.filter((r) => r.status === "pending").length}
            </b>
          )}
        </button>

        <div className="admin-side-label">PLATFORM MODULES</div>

        <button
  className={section === "teams" ? "selected" : ""}
  onClick={() => setSection("teams")}
>
  <span>♧</span> Teams
</button>

       <button
  className={section === "arena" ? "selected" : ""}
  onClick={() => setSection("arena")}
>
  <span>♧</span> Arena Management
</button>

        <button
          className={section === "tickets" ? "selected" : ""}
          onClick={() => setSection("tickets")}
        >
          <span>⚑</span>
          Reports & issues
          {pendingTickets > 0 && (
            <b className="admin-request-count">{pendingTickets}</b>
          )}
        </button>

        <div className="admin-module">
          <span>✦</span>
          <div><b>Announcements</b><small>Module planned</small></div>
        </div>

        <div className="admin-sidebar-bottom">
          <span>SECURE ADMIN SESSION</span>
          <button onClick={onLogout}>Sign out ↗</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topline">
          <div>
            <span className="admin-kicker">PORKALAM / RESTRICTED ACCESS</span>
            <h1>{pageTitle}<em>.</em></h1>
            <p>
              Welcome to the platform operations room. Monitor your gaming
              community from here.
            </p>
          </div>
          <span className="admin-live"><i /> ADMIN SESSION ACTIVE</span>
        </header>

        {section === "overview" ? (
          <>
            <div className="admin-hero-strip">
              <div>
                <span>THE INITIATIVE IS ONLINE</span>
                <h2>One platform. Every squad.<br />One command centre.</h2>
                <p>Keep the community connected and the competition moving.</p>
              </div>
              <div className="admin-hero-mark">A</div>
            </div>

            <div className="admin-section-title">
              <h2>Platform status</h2>
              <span>LIVE DATABASE COUNTS</span>
            </div>

            <section className="admin-summary">
              <article>
                <span>REGISTERED PROFILES</span>
                <b>{loading ? "—" : users.length}</b>
                <small>All registered accounts</small>
              </article>
              <article>
                <span>ADMIN ACCOUNTS</span>
                <b>{loading ? "—" : users.filter((u) => u.role === "admin").length}</b>
                <small>Privileged operators</small>
              </article>
              <article>
                <span>PLAYER ACCOUNTS</span>
                <b>{loading ? "—" : playerCount}</b>
                <small>Community members</small>
              </article>
            </section>

            <section className="admin-table-card">
              <div className="admin-table-heading">
                <div>
                  <h2>Recently registered</h2>
                  <p>Latest accounts from the player directory.</p>
                </div>
                <button onClick={() => setSection("players")}>View all players ↗</button>
              </div>

              {loading ? (
                <p>Loading registered profiles…</p>
              ) : error ? (
                <p className="admin-error">
                  We couldn't load player profiles. Please check your admin database permissions.
                </p>
              ) : (
                <PlayerTable users={users.slice(0, 5)} />
              )}
            </section>
          </>
       ) : section === "teams" ? (
  <AdminTeams />
) : section === "arena" ? (
  <AdminArena />
) : section === "players" ? (
          <section className="admin-table-card">
            <div className="admin-table-heading">
              <div>
                <h2>Player directory</h2>
                <p>Registered accounts from Supabase.</p>
              </div>
              <span>LIVE SUPABASE DATA</span>
            </div>

            {loading ? <p>Loading registered profiles…</p> :
              error ? <p className="admin-error">{error}</p> :
              <PlayerTable users={users} />}
          </section>
        ) : section === "deletions" ? (
          <section className="admin-table-card">
            <div className="admin-table-heading">
              <div>
                <h2>Account deletion requests</h2>
                <p>Review requests submitted by players. Accounts remain active until securely processed.</p>
              </div>
              <button onClick={refreshDeletionRequests} disabled={requestsLoading}>
                {requestsLoading ? "Refreshing…" : "Refresh ↻"}
              </button>
            </div>

            {requestsLoading ? <p>Loading deletion requests…</p> :
              requestsError ? <p className="admin-error">{requestsError}</p> :
              <DeletionRequestTable
                requests={deletionRequests}
                deletingId={deletingId}
                onDelete={handleDeleteAccount}
                onRemove={handleRemoveRequest}
              />}
          </section>
        ) : (
          <section className="admin-table-card">
            <div className="admin-table-heading">
              <div>
                <h2>Player support tickets</h2>
                <p>
                  Review player reports, update progress and send responses.
                  {` ${tickets.length} total · ${pendingTickets} awaiting completion.`}
                </p>
              </div>
              <button onClick={refreshTickets} disabled={ticketsLoading}>
                {ticketsLoading ? "Refreshing…" : "Refresh ↻"}
              </button>
            </div>

            {ticketsLoading ? (
              <p>Loading support tickets…</p>
            ) : ticketsError ? (
              <div className="admin-error">
                <p>Could not load support tickets: {ticketsError}</p>
                <button onClick={refreshTickets}>Try again</button>
              </div>
            ) : tickets.length === 0 ? (
              <div className="admin-ticket-empty">
                <b>No support tickets yet</b>
                <p>Player-submitted reports will appear here.</p>
              </div>
            ) : (
              <div className="admin-ticket-list">
                {tickets.map((ticket) => {
                  const draft = ticketDrafts[ticket.id] || {
                    status: ticket.status,
                    response: ticket.admin_response || ""
                  };

                  return (
                    <article className="admin-ticket" key={ticket.id}>
                      <div className="admin-ticket-head">
                        <div>
                          <span className="admin-ticket-number">
                            {ticket.ticket_number}
                          </span>
                          <h3>{ticket.title}</h3>
                        </div>
                        <span className={"priority-" + ticket.priority.toLowerCase()}>
                          {ticket.priority} priority
                        </span>
                      </div>

                      <div className="admin-ticket-meta">
                        <span>Player: <b>{ticket.player_name}</b></span>
                        <span>{ticket.category}</span>
                        <span>
                          {ticket.created_at
                            ? new Date(ticket.created_at).toLocaleString()
                            : "Date unavailable"}
                        </span>
                      </div>

                      <p className="admin-ticket-description">
                        {ticket.description}
                      </p>

                      <div className="admin-ticket-controls">
                        <label>
                          Ticket status
                          <select
                            value={draft.status}
                            onChange={(event) =>
                              setTicketDrafts((current) => ({
                                ...current,
                                [ticket.id]: {
                                  ...draft,
                                  status: event.target.value
                                }
                              }))
                            }
                          >
                            <option value="Open">Received</option>
<option value="In Progress">Being reviewed</option>
<option value="Resolved">Problem fixed</option>
<option value="Closed">Completed</option>
                          </select>
                        </label>

                        <label>
                          Response to player
                          <textarea
                            rows={4}
                            maxLength={2000}
                            value={draft.response}
                            onChange={(event) =>
                              setTicketDrafts((current) => ({
                                ...current,
                                [ticket.id]: {
                                  ...draft,
                                  response: event.target.value
                                }
                              }))
                            }
                            placeholder="Write an update or solution for the player..."
                          />
                        </label>

                        <div className="admin-ticket-save-row">
                          <span>{draft.response.length}/2000 characters</span>
                          <button
                            disabled={ticketSavingId !== null}
                            onClick={() => saveTicket(ticket)}
                          >
                            {ticketSavingId === ticket.id
                              ? "Saving..."
                              : "Save changes ↗"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <p className="admin-privacy">
          AVENGERS-INSPIRED ADMIN CONSOLE · Passwords are never accessible or displayed here.
        </p>
      </section>
    </main>
  );
}

function PlayerTable({ users }) {
  return (
    <div className="admin-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Gamer ID</th>
            <th>Phone</th>
            <th>Age</th>
            <th>Role</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.gamer_tag || "—"}</td>
              <td>{u.phone_number || "—"}</td>
              <td>{u.age ?? "—"}</td>
              <td>
                <span className={u.role === "admin" ? "admin-role" : "player-role"}>
                  {u.role || "user"}
                </span>
              </td>
              <td>
                {u.created_at
                  ? new Date(u.created_at).toLocaleDateString()
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeletionRequestTable({ requests, deletingId, onDelete, onRemove }) {
  if (!requests.length) {
    return <p>No account deletion requests have been submitted.</p>;
  }

  return (
    <div className="admin-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Gamer ID</th>
            <th>Email</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Request ID</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.gamer_tag || "—"}</td>
              <td>{r.email || "—"}</td>
              <td>
                {r.created_at
                  ? new Date(r.created_at).toLocaleString()
                  : "—"}
              </td>
              <td>
                <span className={r.status === "pending" ? "player-role" : "admin-role"}>
                  {r.status}
                </span>
              </td>
              <td title={r.id}>{r.id.slice(0, 8)}…</td>
              <td>
                {r.status === "pending" ? (
                  <button
                    className="admin-delete-action"
                    disabled={deletingId === r.id}
                    onClick={() => onDelete(r)}
                  >
                    {deletingId === r.id ? "Deleting…" : "Delete account"}
                  </button>
                ) : (
                  <button
                    className="admin-delete-action"
                    disabled={deletingId === r.id}
                    onClick={() => onRemove(r)}
                  >
                    {deletingId === r.id ? "Removing…" : "Remove request"}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
