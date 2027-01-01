
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/notifications";
import "./AdminArena.css";

const emptyEvent = {
  title: "",
  game: "BGMI",
  organizer: "",
  starts_at: "",
  registration_url: ""
};

const localDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function AdminArena() {
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [scrims, setScrims] = useState([]);
  const [teams, setTeams] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventForm, setEventForm] = useState(emptyEvent);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [eventResult, scrimResult, teamResult, roomResult] =
        await Promise.all([
          supabase.from("arena_events")
            .select("id,title,game,organizer,starts_at,registration_url,created_at")
            .order("starts_at", { ascending: true }),

          supabase.from("scrim_requests")
            .select("id,created_by,team_id,opponent_team_id,game,mode,starts_at,skill_level,notes,status,created_at,accepted_at")
            .order("created_at", { ascending: false }),

          supabase.from("teams")
            .select("id,name,game,leader_id"),

          supabase.from("scrim_room_details")
            .select("scrim_id,room_id,room_password,server,map_name,host_team_id,updated_by,updated_at")
        ]);

      for (const result of [eventResult, scrimResult, teamResult, roomResult]) {
        if (result.error) throw result.error;
      }

      const scrimRows = scrimResult.data || [];
      const teamRows = teamResult.data || [];
      const roomRows = roomResult.data || [];

      const userIds = [...new Set(scrimRows.map((s) => s.created_by).filter(Boolean))];

      let profileMap = {};

      if (userIds.length) {
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("id,gamer_tag")
          .in("id", userIds);

        if (profileError) throw profileError;

        profileMap = Object.fromEntries(
          (data || []).map((p) => [p.id, p.gamer_tag || "Player"])
        );
      }

      setEvents(eventResult.data || []);
      setScrims(scrimRows);
      setTeams(teamRows);
      setProfiles(profileMap);
      setRooms(roomRows);
    } catch (e) {
      console.error("Admin Arena loading failed:", e);
      setError(e.message || "Could not load Arena information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const teamName = (id) =>
    teams.find((team) => team.id === id)?.name || "Team unavailable";

  const stats = useMemo(() => ({
    events: events.length,
    open: scrims.filter((s) => s.status === "open").length,
    accepted: scrims.filter((s) => s.status === "accepted").length,
    cancelled: scrims.filter((s) => s.status === "cancelled").length,
    rooms: rooms.length
  }), [events, scrims, rooms]);

  const filteredEvents = events.filter((event) => {
    const text = `${event.title} ${event.game} ${event.organizer}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const filteredScrims = scrims.filter((scrim) => {
    const text = [
      scrim.game,
      scrim.mode,
      scrim.status,
      scrim.skill_level,
      teamName(scrim.team_id),
      teamName(scrim.opponent_team_id),
      profiles[scrim.created_by]
    ].join(" ").toLowerCase();

    return text.includes(search.toLowerCase()) &&
      (filter === "all" || scrim.status === filter);
  });

  function startNewEvent() {
    setEditingEvent(null);
    setEventForm(emptyEvent);
  }

  function startEditEvent(event) {
    setEditingEvent(event.id);
    setEventForm({
      title: event.title || "",
      game: event.game || "BGMI",
      organizer: event.organizer || "",
      starts_at: localDateTime(event.starts_at),
      registration_url: event.registration_url || ""
    });
  }

  async function saveEvent(event) {
    event.preventDefault();

    if (saving) return;

    if (!eventForm.title.trim() || !eventForm.organizer.trim() ||
        !eventForm.starts_at || !eventForm.registration_url.trim()) {
      notify("Please complete all event details.", "error");
      return;
    }

    try {
      const parsedDate = new Date(eventForm.starts_at);

      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error("Enter a valid event date and time.");
      }

      const url = new URL(eventForm.registration_url.trim());

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Use a valid registration link.");
      }

      setSaving(true);

      const payload = {
        title: eventForm.title.trim(),
        game: eventForm.game,
        organizer: eventForm.organizer.trim(),
        starts_at: parsedDate.toISOString(),
        registration_url: url.toString()
      };

      const result = editingEvent
        ? await supabase.from("arena_events")
            .update(payload).eq("id", editingEvent).select().single()
        : await supabase.from("arena_events")
            .insert(payload).select().single();

      if (result.error) throw result.error;

      notify(editingEvent ? "Event updated successfully." : "Event added successfully.", "success");
      setEditingEvent(null);
      setEventForm(emptyEvent);
      await loadData();
    } catch (e) {
      notify(e.message || "Could not save this event.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;

    setDeleting(event.id);

    try {
      const { error } = await supabase
        .from("arena_events")
        .delete()
        .eq("id", event.id);

      if (error) throw error;

      notify("Event deleted.", "success");
      if (editingEvent === event.id) startNewEvent();
      await loadData();
    } catch (e) {
      notify(e.message || "Could not delete the event.", "error");
    } finally {
      setDeleting(null);
    }
  }

  async function cancelScrim(scrim) {
    if (scrim.status === "cancelled") return;

    if (!window.confirm(
      "Cancel this scrim challenge? The players will see its cancelled status."
    )) return;

    setDeleting(scrim.id);

    try {
      const { data, error } = await supabase
        .from("scrim_requests")
        .update({ status: "cancelled" })
        .eq("id", scrim.id)
        .neq("status", "cancelled")
        .select("id");

      if (error) throw error;
      if (!data?.length) throw new Error("This scrim was already changed.");

      notify("Scrim cancelled.", "success");
      await loadData();
    } catch (e) {
      notify(e.message || "Could not cancel this scrim.", "error");
    } finally {
      setDeleting(null);
    }
  }

  async function deleteScrim(scrim) {
    if (!window.confirm(
      "Permanently delete this scrim and its associated room details? This cannot be undone."
    )) return;

    setDeleting(scrim.id);

    try {
      const { data, error } = await supabase
        .from("scrim_requests")
        .delete()
        .eq("id", scrim.id)
        .select("id");

      if (error) throw error;
      if (!data?.length) throw new Error("The scrim could not be deleted.");

      notify("Scrim and associated room details deleted.", "success");
      await loadData();
    } catch (e) {
      notify(e.message || "Could not delete this scrim.", "error");
    } finally {
      setDeleting(null);
    }
  }

  async function deleteRoom(room) {
    if (!window.confirm(
      "Remove these room details? The confirmed match will remain."
    )) return;

    setDeleting(room.scrim_id);

    try {
      const { error } = await supabase
        .from("scrim_room_details")
        .delete()
        .eq("scrim_id", room.scrim_id);

      if (error) throw error;

      notify("Room details removed.", "success");
      await loadData();
    } catch (e) {
      notify(e.message || "Could not remove room details.", "error");
    } finally {
      setDeleting(null);
    }
  }

  const confirmedMatches = filteredScrims.filter(
    (scrim) => scrim.status === "accepted"
  );

  return (
    <div className="admin-arena">
      <div className="aa-heading">
        <div>
          <span className="aa-kicker">PLATFORM MODULE / ARENA</span>
          <h2>Arena Management</h2>
          <p>Manage events, team challenges and confirmed matches.</p>
        </div>
        <button className="aa-refresh" onClick={loadData} disabled={loading}>
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      <div className="aa-stats">
        <article><span>EVENTS</span><b>{stats.events}</b></article>
        <article><span>OPEN CHALLENGES</span><b>{stats.open}</b></article>
        <article><span>CONFIRMED MATCHES</span><b>{stats.accepted}</b></article>
        <article><span>CANCELLED</span><b>{stats.cancelled}</b></article>
        <article><span>ROOMS SET UP</span><b>{stats.rooms}</b></article>
      </div>

      <div className="aa-tabs">
        <button className={tab === "events" ? "active" : ""} onClick={() => { setTab("events"); setSearch(""); }}>
          Events
        </button>
        <button className={tab === "scrims" ? "active" : ""} onClick={() => { setTab("scrims"); setSearch(""); }}>
          Scrim requests
        </button>
        <button className={tab === "matches" ? "active" : ""} onClick={() => { setTab("matches"); setSearch(""); }}>
          Confirmed matches
        </button>
        <button className={tab === "rooms" ? "active" : ""} onClick={() => { setTab("rooms"); setSearch(""); }}>
          Room details
        </button>
      </div>

      {error && <div className="aa-error">{error}</div>}

      {tab === "events" && (
        <div className="aa-layout">
          <section className="aa-panel">
            <div className="aa-panel-heading">
              <div>
                <h3>{editingEvent ? "Edit event" : "Add an event"}</h3>
                <p>Publish an external tournament or gaming event.</p>
              </div>
              {editingEvent && <button onClick={startNewEvent}>New event</button>}
            </div>

            <form className="aa-form" onSubmit={saveEvent}>
              <label>Event name
                <input maxLength={150} value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="Tournament name" required />
              </label>

              <label>Game
                <select value={eventForm.game}
                  onChange={(e) => setEventForm({ ...eventForm, game: e.target.value })}>
                  {["BGMI", "Free Fire", "Valorant", "Call of Duty", "Apex Legends", "Fortnite", "Other"].map(game =>
                    <option key={game}>{game}</option>
                  )}
                </select>
              </label>

              <label>Organizer
                <input maxLength={150} value={eventForm.organizer}
                  onChange={(e) => setEventForm({ ...eventForm, organizer: e.target.value })}
                  placeholder="Organizer name" required />
              </label>

              <label>Date and time
                <input
  type="datetime-local"
  value={eventForm.starts_at}
  onChange={(e) =>
    setEventForm({ ...eventForm, starts_at: e.target.value })
  }
  onClick={(e) => {
    try {
      e.currentTarget.showPicker();
    } catch (error) {
      console.log("Date picker:", error);
    }
  }}
  required
/>
              </label>

              <label>Official registration link
                <input type="url" maxLength={1000} value={eventForm.registration_url}
                  onChange={(e) => setEventForm({ ...eventForm, registration_url: e.target.value })}
                  placeholder="https://..." required />
              </label>

              <button className="aa-primary" disabled={saving}>
                {saving ? "Saving..." : editingEvent ? "Save changes" : "Publish event"}
              </button>
            </form>
          </section>

          <section className="aa-panel">
            <div className="aa-panel-heading">
              <div><h3>External events</h3><p>{events.length} events listed</p></div>
            </div>

            <input className="aa-search" value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..." />

            {loading ? <p className="aa-empty">Loading events...</p> :
              filteredEvents.length === 0 ? <p className="aa-empty">No events found.</p> :
              <div className="aa-list">
                {filteredEvents.map(event => (
                  <article className="aa-item" key={event.id}>
                    <div className="aa-item-top">
                      <span className="aa-game">{event.game}</span>
                      <span className="aa-date">{new Date(event.starts_at).toLocaleString()}</span>
                    </div>
                    <h4>{event.title}</h4>
                    <p>Organized by {event.organizer}</p>
                    <a href={event.registration_url} target="_blank" rel="noreferrer">Open registration link ↗</a>
                    <div className="aa-actions">
                      <button onClick={() => startEditEvent(event)}>Edit</button>
                      <button className="danger" disabled={deleting === event.id}
                        onClick={() => deleteEvent(event)}>
                        {deleting === event.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            }
          </section>
        </div>
      )}

      {(tab === "scrims" || tab === "matches") && (
        <section className="aa-panel">
          <div className="aa-panel-heading">
            <div>
              <h3>{tab === "matches" ? "Confirmed matches" : "All scrim requests"}</h3>
              <p>{tab === "matches" ? `${confirmedMatches.length} confirmed matches` : `${filteredScrims.length} matching requests`}</p>
            </div>
          </div>

          <div className="aa-toolbar">
            <input className="aa-search" value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teams, game or player..." />
            {tab === "scrims" && (
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="accepted">Accepted</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}
          </div>

          {loading ? <p className="aa-empty">Loading scrim requests...</p> :
            (tab === "matches" ? confirmedMatches : filteredScrims).length === 0
              ? <p className="aa-empty">No matching scrim requests.</p>
              : <div className="aa-list">
                {(tab === "matches" ? confirmedMatches : filteredScrims).map(scrim => {
                  const room = rooms.find(r => r.scrim_id === scrim.id);

                  return (
                    <article className="aa-item" key={scrim.id}>
                      <div className="aa-item-top">
                        <span className="aa-game">{scrim.game} · {scrim.mode}</span>
                        <span className={`aa-status ${scrim.status}`}>{scrim.status}</span>
                      </div>
                      <h4>{teamName(scrim.team_id)} {scrim.status === "accepted" ? "vs" : "·"} {scrim.opponent_team_id ? teamName(scrim.opponent_team_id) : "Waiting for opponent"}</h4>
                      <p>Posted by {profiles[scrim.created_by] || "Player"}</p>
                      <p>{scrim.skill_level} · {new Date(scrim.starts_at).toLocaleString()}</p>
                      {scrim.notes && <p className="aa-notes">{scrim.notes}</p>}
                      {scrim.status === "accepted" && (
                        <p className="aa-room-status">
                          Room: {room ? "Details available" : "Not set up yet"}
                        </p>
                      )}
                      <div className="aa-actions">
                        {scrim.status !== "cancelled" && (
                          <button className="danger" disabled={deleting === scrim.id}
                            onClick={() => cancelScrim(scrim)}>
                            {deleting === scrim.id ? "Working..." : "Cancel challenge"}
                          </button>
                        )}
                        <button className="danger outline" disabled={deleting === scrim.id}
                          onClick={() => deleteScrim(scrim)}>
                          Delete permanently
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
          }
        </section>
      )}

      {tab === "rooms" && (
        <section className="aa-panel">
          <div className="aa-panel-heading">
            <div><h3>Match room details</h3><p>{rooms.length} room records · Passwords hidden by default</p></div>
          </div>

          {loading ? <p className="aa-empty">Loading room details...</p> :
            rooms.length === 0 ? <p className="aa-empty">No room details have been shared yet.</p> :
            <div className="aa-list">
              {rooms.map(room => {
                const scrim = scrims.find(s => s.id === room.scrim_id);

                return (
                  <article className="aa-item" key={room.scrim_id}>
                    <div className="aa-item-top">
                      <span className="aa-game">{scrim?.game || "Match"}</span>
                      <span className="aa-status accepted">ROOM READY</span>
                    </div>
                    <h4>{scrim ? `${teamName(scrim.team_id)} vs ${teamName(scrim.opponent_team_id)}` : "Match unavailable"}</h4>
                    <p>Host: {teamName(room.host_team_id)}</p>
                    <p>Room ID: <strong>{room.room_id}</strong></p>
                    <p>Password: <strong>{room.room_password
                      ? visiblePasswords[room.scrim_id] ? room.room_password : "••••••••"
                      : "Not set"}</strong></p>
                    {room.room_password && (
                      <button className="aa-small-button"
                        onClick={() => setVisiblePasswords(current => ({
                          ...current,
                          [room.scrim_id]: !current[room.scrim_id]
                        }))}>
                        {visiblePasswords[room.scrim_id] ? "Hide password" : "Show password"}
                      </button>
                    )}
                    <p>Server: {room.server || "Not set"} · Map: {room.map_name || "Not set"}</p>
                    <small>Last updated: {room.updated_at ? new Date(room.updated_at).toLocaleString() : "Unavailable"}</small>
                    <div className="aa-actions">
                      <button className="danger" disabled={deleting === room.scrim_id}
                        onClick={() => deleteRoom(room)}>
                        {deleting === room.scrim_id ? "Removing..." : "Remove room details"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          }
        </section>
      )}

      <p className="aa-footnote">
        Admin actions are recorded through the secured Supabase session. Removing room details does not delete the confirmed match.
      </p>
    </div>
  );
}
