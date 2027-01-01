
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify as showNotification } from "../lib/notifications";
import "./Teams.css";

export default function Teams({ profile }) {
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [name, setName] = useState("");
  const [game, setGame] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("open");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [createdCode, setCreatedCode] = useState("");
  const [editingTeamId, setEditingTeamId] = useState("");
  const [editName, setEditName] = useState("");
  const [editGame, setEditGame] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editVisibility, setEditVisibility] = useState("open");

  const notify = (text, type = "info") =>
    showNotification(text, type);
const loadTeams = useCallback(async () => {
  setLoading(true);

  try {
    // Load team details WITHOUT exposing invite codes.
    const { data: teamRows, error: teamError } = await supabase
      .from("teams")
      .select("id,name,game,description,visibility,leader_id,created_at")
      .order("created_at", { ascending: false });

    if (teamError) throw teamError;

    // Securely retrieve codes belonging only to active memberships.
    const { data: codeRows, error: codeError } = await supabase.rpc(
      "get_my_team_codes"
    );

    if (codeError) throw codeError;

    const codeMap = new Map(
      (codeRows || []).map((item) => [
        item.team_id,
        item.join_code
      ])
    );

    const teamsWithCodes = (teamRows || []).map((team) => ({
      ...team,
      join_code: codeMap.get(team.id) || null
    }));

    // Load the permitted team roster.
    const { data: memberRows, error: memberError } =
      await supabase.rpc("get_team_roster");

    if (memberError) throw memberError;

    setTeams(teamsWithCodes);
    setMembers(memberRows || []);

  } catch (error) {
    console.error("Could not load teams:", error);

    notify(
      error.message || "Could not load teams. Please refresh and try again.",
      "error"
    );
  } finally {
    setLoading(false);
  }
}, []);
  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const myMemberships = useMemo(
    () => members.filter((member) => member.user_id === profile?.id),
    [members, profile?.id]
  );

  const myTeamIds = useMemo(
    () => new Set(myMemberships.map((member) => member.team_id)),
    [myMemberships]
  );

  const visibleTeams = useMemo(
    () =>
      teams.filter(
        (team) =>
          team.visibility === "open" || myTeamIds.has(team.id)
      ),
    [teams, myTeamIds]
  );

  async function createTeam(event) {
    event.preventDefault();
    setBusy(true);
    setCreatedCode("");
    notify("");

    try {
      const { data, error } = await supabase.rpc("create_team", {
        p_name: name.trim(),
        p_game: game.trim(),
        p_description: description.trim(),
        p_visibility: visibility
      });

      if (error) throw error;

      const created = Array.isArray(data) ? data[0] : data;

      if (!created?.team_id || !created?.team_code) {
        throw new Error(
          "Team was created, but its code could not be loaded. Refresh the page."
        );
      }

      setCreatedCode(created.team_code);
      setName("");
      setGame("");
      setDescription("");

      notify(
        "Your team is ready. Share this code with your teammates.",
        "success"
      );

      await loadTeams();
    } catch (error) {
      console.error("Team creation failed:", error);
      notify(error.message || "Could not create your team.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Normalize manually typed invite codes.
  function handleJoinCodeChange(value) {
    const normalized = value
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 8);

    setJoinCode(normalized);
  }

  // Handle clipboard paste separately to preserve the complete code.
  function handleJoinCodePaste(event) {
    event.preventDefault();

    const pastedText =
      event.clipboardData?.getData("text/plain") || "";

    handleJoinCodeChange(pastedText);
  }

  async function joinTeam(event) {
    event.preventDefault();

    const normalizedCode = joinCode
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();

    if (normalizedCode.length !== 8) {
      notify(
        "Please enter the complete 8-character team invite code.",
        "error"
      );
      return;
    }

    setBusy(true);
    notify("");

    try {
      const { error } = await supabase.rpc(
        "join_team_by_code",
        { p_code: normalizedCode }
      );

      if (error) throw error;

      setJoinCode("");

      notify("You joined the team successfully!", "success");

      await loadTeams();
    } catch (error) {
      console.error("Joining team failed:", error);
      notify(error.message || "Could not join that team.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(
        String(code || "").trim().toUpperCase()
      );

      notify("Team code copied!", "success");
    } catch {
      notify(
        "Copy was blocked by your browser. Select and copy the code manually.",
        "error"
      );
    }
  }

  function startEditing(team) {
    setEditingTeamId(team.id);
    setEditName(team.name);
    setEditGame(team.game);
    setEditDescription(team.description || "");
    setEditVisibility(team.visibility);
  }

  async function saveTeamDetails(event, teamId) {
    event.preventDefault();
    setBusy(true);

    try {
      const { error } = await supabase.rpc(
        "update_team_details",
        {
          p_team_id: teamId,
          p_name: editName.trim(),
          p_game: editGame.trim(),
          p_description: editDescription.trim(),
          p_visibility: editVisibility
        }
      );

      if (error) throw error;

      setEditingTeamId("");
      notify("Team details updated successfully.", "success");

      await loadTeams();
    } catch (error) {
      notify(error.message || "Could not update team details.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function deleteTeam(team) {
    if (
      !window.confirm(
        `Permanently delete ${team.name}? This removes the team and its roster. This action cannot be undone.`
      )
    ) return;

    setBusy(true);

    try {
      const { error } = await supabase.rpc(
        "delete_team",
        { p_team_id: team.id }
      );

      if (error) throw error;

      notify("Team deleted successfully.", "success");

      await loadTeams();
    } catch (error) {
      notify(
        error.message ||
          "Could not delete this team. It may have linked records that need to be resolved first.",
        "error"
      );
    } finally {
      setBusy(false);
    }
  }

  async function leaveTeam(teamId) {
    if (!window.confirm("Leave this team?")) return;

    setBusy(true);

    try {
      const { error } = await supabase.rpc(
        "leave_team",
        { p_team_id: teamId }
      );

      if (error) throw error;

      notify("You left the team.", "success");

      await loadTeams();
    } catch (error) {
      notify(error.message || "Could not leave the team.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(teamId, userId) {
    if (!window.confirm("Remove this player from your team?")) return;

    setBusy(true);

    try {
      const { error } = await supabase.rpc(
        "remove_team_member",
        {
          p_team_id: teamId,
          p_user_id: userId
        }
      );

      if (error) throw error;

      notify("Player removed from the team.", "success");

      await loadTeams();
    } catch (error) {
      notify(error.message || "Could not remove this player.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site-page teams-page">

      <header className="teams-heading">
        <span className="teams-kicker">
          PORKALAM / PLAYER COMMUNITY
        </span>

        <h1>
          Teams <em>&amp; Squads.</em>
        </h1>

        <p>
          Create your squad, invite friends with a unique code,
          or join an existing team.
        </p>
      </header>

      <section className="teams-create-grid">

        {/* CREATE TEAM */}

        <form
          className="teams-panel teams-create"
          onSubmit={createTeam}
        >
          <div className="teams-panel-title">
            <span>01 / BUILD YOUR SQUAD</span>
            <h2>Create a team</h2>
          </div>

          <label>
            Team name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={3}
              maxLength={32}
              placeholder="e.g. Stark Legends"
              required
            />
          </label>

          <label>
            Primary game
            <input
              value={game}
              onChange={(event) => setGame(event.target.value)}
              maxLength={40}
              placeholder="e.g. Valorant, BGMI, Free Fire"
              required
            />
          </label>

          <label>
            Short description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="What is your squad about? (optional)"
            />
          </label>

          <label>
            Team visibility
            <select
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
            >
              <option value="open">
                Open — visible to players
              </option>
              <option value="invite_only">
                Invite only — code required
              </option>
            </select>
          </label>

          <button className="teams-primary" disabled={busy}>
            {busy ? "PLEASE WAIT..." : "CREATE TEAM ↗"}
          </button>

          {createdCode && (
            <div className="teams-code-result">
              <span>YOUR NEW TEAM CODE</span>
              <strong>{createdCode}</strong>
              <button
                type="button"
                onClick={() => copyCode(createdCode)}
              >
                COPY CODE
              </button>
            </div>
          )}
        </form>

        {/* JOIN TEAM */}

        <form
          className="teams-panel teams-join"
          onSubmit={joinTeam}
        >
          <div className="teams-panel-title">
            <span>02 / JOIN YOUR FRIENDS</span>
            <h2>Join with a code</h2>
          </div>

          <p>
            Got an invite from a team leader?
            Enter the unique team code to join their squad.
          </p>

          <label>
            Team invite code

            <input
              value={joinCode}
              onChange={(event) =>
                handleJoinCodeChange(event.target.value)
              }
              onPaste={handleJoinCodePaste}
              maxLength={8}
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="ENTER 8-CHARACTER CODE"
              required
            />
          </label>

          <button
            className="teams-primary"
            disabled={busy || joinCode.length !== 8}
          >
            {busy ? "JOINING..." : "JOIN TEAM ↗"}
          </button>

          <div className="teams-join-note">
            <b>TEAM LEADERS</b>
            <span>
              Create your team first. Your unique code will appear
              here so you can copy and share it with your players.
            </span>
          </div>
        </form>
      </section>

      {/* TEAM DIRECTORY */}

      <section className="teams-directory">

        <div className="teams-directory-head">
          <div>
            <span className="teams-kicker">
              03 / COMMUNITY ROSTER
            </span>
            <h2>Discover teams</h2>
          </div>

          <button
            type="button"
            className="teams-refresh"
            onClick={loadTeams}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="teams-empty">
            Loading teams...
          </div>
        ) : visibleTeams.length === 0 ? (
          <div className="teams-empty">
            <b>No teams yet.</b>
            <span>
              Create the first squad or join one using an invite code.
            </span>
          </div>
        ) : (

          <div className="teams-list">
            {visibleTeams.map((team) => {
              const roster = members.filter(
                (member) => member.team_id === team.id
              );

              const mine = myTeamIds.has(team.id);
              const leader = team.leader_id === profile?.id;

              return (
                <article className="teams-card" key={team.id}>

                  <div className="teams-card-top">
                    <span>
                      {team.visibility === "open"
                        ? "OPEN SQUAD"
                        : "INVITE ONLY"}
                    </span>

                    <span>
                      {roster.length}{" "}
                      {roster.length === 1 ? "PLAYER" : "PLAYERS"}
                    </span>
                  </div>

                  <h3>{team.name}</h3>

                  <p className="teams-game">
                    {team.game}
                  </p>

                  {team.description && (
                    <p className="teams-description">
                      {team.description}
                    </p>
                  )}

                  <div className="teams-card-meta">
                    <span>
                      {leader
                        ? "YOU ARE THE LEADER"
                        : mine
                          ? "YOU ARE A MEMBER"
                          : "TEAM COMMUNITY"}
                    </span>

                    {mine && (
                      <span className="teams-role">
                        {leader ? "LEADER" : "MEMBER"}
                      </span>
                    )}
                  </div>

                  {mine && (
                    <div className="teams-roster">
                      <b>ROSTER</b>

                      {roster.map((member) => (
                        <div
                          className="teams-member"
                          key={member.user_id}
                        >
                          <span>
                           <span>
  {member.role === "leader" ? "★ LEADER" : "PLAYER"}
  {" · "}
  {member.gamer_tag || "Player"}
  {" · "}
  Joined{" "}
  {member.joined_at
    ? new Date(member.joined_at).toLocaleDateString()
    : "Date unavailable"}
</span>
                          </span>

                          {leader && member.role !== "leader" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                removeMember(
                                  team.id,
                                  member.user_id
                                )
                              }
                            >
                              REMOVE
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {mine && (
                    <div className="teams-card-actions">
                      <button
                        type="button"
                        onClick={() => copyCode(team.join_code)}
                      >
                        COPY INVITE CODE
                      </button>

                      <span>{team.join_code}</span>
                    </div>
                  )}

                  {leader && (
                    <div className="teams-manage-actions">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          editingTeamId === team.id
                            ? setEditingTeamId("")
                            : startEditing(team)
                        }
                      >
                        {editingTeamId === team.id
                          ? "CANCEL EDIT"
                          : "EDIT DETAILS"}
                      </button>

                      <button
                        type="button"
                        className="teams-delete"
                        disabled={busy}
                        onClick={() => deleteTeam(team)}
                      >
                        DELETE TEAM
                      </button>
                    </div>
                  )}

                  {leader && editingTeamId === team.id && (
                    <form
                      className="teams-edit-form"
                      onSubmit={(event) =>
                        saveTeamDetails(event, team.id)
                      }
                    >
                      <label>
                        Team name
                        <input
                          value={editName}
                          onChange={(event) =>
                            setEditName(event.target.value)
                          }
                          minLength={3}
                          maxLength={32}
                          required
                        />
                      </label>

                      <label>
                        Primary game
                        <input
                          value={editGame}
                          onChange={(event) =>
                            setEditGame(event.target.value)
                          }
                          maxLength={40}
                          required
                        />
                      </label>

                      <label>
                        Description
                        <textarea
                          value={editDescription}
                          onChange={(event) =>
                            setEditDescription(event.target.value)
                          }
                          maxLength={300}
                          rows={3}
                        />
                      </label>

                      <label>
                        Visibility
                        <select
                          value={editVisibility}
                          onChange={(event) =>
                            setEditVisibility(event.target.value)
                          }
                        >
                          <option value="open">
                            Open — visible to players
                          </option>
                          <option value="invite_only">
                            Invite only — code required
                          </option>
                        </select>
                      </label>

                      <button
                        className="teams-primary"
                        disabled={busy}
                      >
                        {busy
                          ? "SAVING..."
                          : "SAVE TEAM DETAILS"}
                      </button>
                    </form>
                  )}

                  {mine && !leader && (
                    <button
                      type="button"
                      className="teams-leave"
                      disabled={busy}
                      onClick={() => leaveTeam(team.id)}
                    >
                      LEAVE TEAM
                    </button>
                  )}

                  {!mine && team.visibility === "open" && (
                    <p className="teams-join-hint">
                      To join, ask a team member for their invite code.
                    </p>
                  )}

                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

