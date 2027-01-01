
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/notifications";
import "./AdminTeams.css";

export default function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const refreshTeams = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data: teamRows, error: teamError } = await supabase
        .from("teams")
        .select("id,name,game,description,visibility,leader_id,created_at")
        .order("created_at", { ascending: false });

      if (teamError) throw teamError;

      const teamList = teamRows || [];
      const teamIds = teamList.map((team) => team.id);

      if (!teamIds.length) {
        setTeams([]);
        setMembers([]);
        return;
      }

      const { data: memberRows, error: memberError } = await supabase
        .from("team_members")
        .select("team_id,user_id,role,joined_at")
        .in("team_id", teamIds);

      if (memberError) throw memberError;

      const memberList = memberRows || [];
      const userIds = [
        ...new Set([
          ...teamList.map((team) => team.leader_id),
          ...memberList.map((member) => member.user_id)
        ])
      ].filter(Boolean);

      let profileMap = {};

      if (userIds.length) {
        const { data: profileRows, error: profileError } = await supabase
          .from("profiles")
          .select("id,gamer_tag")
          .in("id", userIds);

        if (profileError) throw profileError;

        profileMap = Object.fromEntries(
          (profileRows || []).map((profile) => [
            profile.id,
            profile.gamer_tag || "Player"
          ])
        );
      }

      const enrichedTeams = teamList.map((team) => ({
        ...team,
        leader_name: profileMap[team.leader_id] || "Unknown player"
      }));

      const enrichedMembers = memberList.map((member) => ({
        ...member,
        gamer_tag: profileMap[member.user_id] || "Player"
      }));

      setTeams(enrichedTeams);
      setMembers(enrichedMembers);
    } catch (err) {
      console.error("Admin team loading failed:", err);
      setError(err.message || "Could not load teams.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTeams();
  }, [refreshTeams]);

  const filteredTeams = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return teams;

    return teams.filter((team) => {
      const roster = members
        .filter((member) => member.team_id === team.id)
        .map((member) => member.gamer_tag)
        .join(" ");

      return [
        team.name,
        team.game,
        team.leader_name,
        team.visibility,
        roster
      ].some((value) => String(value || "").toLowerCase().includes(term));
    });
  }, [teams, members, search]);

  const totalMembers = members.length;

  async function removeTeam(team) {
    const confirmed = window.confirm(
      `Permanently remove "${team.name}" and its members? This action cannot be undone.`
    );

    if (!confirmed || deletingId) return;

    setDeletingId(team.id);

    try {
      const { error } = await supabase.rpc("admin_delete_team", {
        p_team_id: team.id
      });

      if (error) throw error;

      setExpandedId((current) =>
        current === team.id ? null : current
      );

      notify("Team removed successfully.", "success");
      await refreshTeams();
    } catch (err) {
      console.error("Admin team removal failed:", err);
      notify(err.message || "Could not remove this team.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="admin-table-card admin-teams-page">
      <div className="admin-table-heading">
        <div>
          <h2>All teams</h2>
          <p>View teams, leaders and players across the platform.</p>
        </div>

        <button onClick={refreshTeams} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="admin-team-stats">
        <article>
          <span>TOTAL TEAMS</span>
          <b>{loading ? "—" : teams.length}</b>
        </article>

        <article>
          <span>TEAM MEMBERS</span>
          <b>{loading ? "—" : totalMembers}</b>
        </article>

        <article>
          <span>OPEN TEAMS</span>
          <b>
            {loading
              ? "—"
              : teams.filter((team) => team.visibility === "open").length}
          </b>
        </article>

        <article>
          <span>INVITE-ONLY TEAMS</span>
          <b>
            {loading
              ? "—"
              : teams.filter((team) => team.visibility === "invite_only").length}
          </b>
        </article>
      </div>

      <input
        className="admin-team-search"
        type="search"
        placeholder="Search team, game, leader or player..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading ? (
        <p>Loading teams...</p>
      ) : error ? (
        <div className="admin-error">
          <p>{error}</p>
          <button onClick={refreshTeams}>Try again</button>
        </div>
      ) : filteredTeams.length === 0 ? (
        <div className="admin-ticket-empty">
          <b>No teams found</b>
          <p>
            {teams.length
              ? "Try another search."
              : "Teams created by players will appear here."}
          </p>
        </div>
      ) : (
        <div className="admin-team-list">
          {filteredTeams.map((team) => {
            const roster = members.filter(
              (member) => member.team_id === team.id
            );

            const expanded = expandedId === team.id;

            return (
              <article className="admin-team-card" key={team.id}>
                <div className="admin-team-card-head">
                  <div>
                    <span className="admin-team-game">{team.game}</span>
                    <h3>{team.name}</h3>
                    <p>
                      Leader: <b>{team.leader_name}</b>
                    </p>
                  </div>

                  <span
                    className={
                      team.visibility === "open"
                        ? "admin-team-visibility open"
                        : "admin-team-visibility private"
                    }
                  >
                    {team.visibility === "open"
                      ? "Open"
                      : "Invite only"}
                  </span>
                </div>

                {team.description && (
                  <p className="admin-team-description">
                    {team.description}
                  </p>
                )}

                <div className="admin-team-meta">
                  <span>{roster.length} players</span>
                  <span>
                    Created:{" "}
                    {team.created_at
                      ? new Date(team.created_at).toLocaleDateString()
                      : "Unknown"}
                  </span>
                </div>

                <div className="admin-team-actions">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(expanded ? null : team.id)
                    }
                  >
                    {expanded ? "Hide players" : "View players"}
                  </button>

                  <button
                    type="button"
                    className="admin-team-remove"
                    disabled={deletingId !== null}
                    onClick={() => removeTeam(team)}
                  >
                    {deletingId === team.id
                      ? "Removing..."
                      : "Remove team"}
                  </button>
                </div>

                {expanded && (
                  <div className="admin-team-roster">
                    <b>TEAM PLAYERS</b>

                    {roster.length === 0 ? (
                      <p>No players found in this team.</p>
                    ) : (
                      roster.map((member) => (
                        <div
                          className="admin-team-member"
                          key={member.user_id}
                        >
                          <span>
                            {member.gamer_tag}
                            {member.user_id === team.leader_id && (
                              <small>Team leader</small>
                            )}
                          </span>

                          <span>
                            {member.role === "leader"
                              ? "Leader"
                              : "Player"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
