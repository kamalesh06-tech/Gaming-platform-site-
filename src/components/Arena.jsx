import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/notifications";
import "./Arena.css";

const games = ["BGMI", "Free Fire", "Valorant", "Call of Duty", "Apex Legends", "Fortnite", "Other"];
const modes = ["Solo", "Duo", "Squad"];
const localDateKey = (date) => { const y=date.getFullYear(); const m=String(date.getMonth()+1).padStart(2,"0"); const d=String(date.getDate()).padStart(2,"0"); return `${y}-${m}-${d}`; };
const calendarCells = (month) => { const first=new Date(month.getFullYear(),month.getMonth(),1); const offset=(first.getDay()+6)%7; const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(); return [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>new Date(month.getFullYear(),month.getMonth(),i+1))]; };

export default function Arena({ username = "Player", profile }) {
  const [events,setEvents] = useState([]); const [scrims,setScrims] = useState([]); const [roomDetails,setRoomDetails] = useState([]); const [roomDrafts,setRoomDrafts] = useState({}); const [visiblePasswords,setVisiblePasswords] = useState({});
  const [myTeams,setMyTeams] = useState([]); const [myTeamIds,setMyTeamIds] = useState([]); const [allTeams,setAllTeams] = useState([]); const [scrimPosters,setScrimPosters] = useState({});
  const [selectedTeam,setSelectedTeam] = useState(""); const [acceptingTeam,setAcceptingTeam] = useState({}); const [editingScrimId,setEditingScrimId] = useState(null);
  const [form,setForm] = useState({game:"BGMI",mode:"Squad",date:"",time:"19:00",skill:"Any level",notes:""}); const [calendarOpen,setCalendarOpen] = useState(false); const [calendarMonth,setCalendarMonth] = useState(()=>new Date());
  const [loading,setLoading] = useState(true); const [saving,setSaving] = useState(false); const [roomSaving,setRoomSaving] = useState(false);
  const [error,setError] = useState("");

  const loadArena = useCallback(async (showLoader=false) => {
    if(showLoader) setLoading(true);
    try {
      const [ev,sr,mt,at,members,rooms,posters] = await Promise.all([
        supabase.from("arena_events").select("id,title,game,organizer,starts_at,registration_url").order("starts_at",{ascending:true}),
        supabase.from("scrim_requests").select("id,created_by,team_id,opponent_team_id,game,mode,starts_at,skill_level,notes,status,created_at").order("created_at",{ascending:false}),
        supabase.from("teams").select("id,name,game,leader_id").eq("leader_id",profile?.id),
        supabase.from("teams").select("id,name,game,leader_id"),
        supabase.from("team_members").select("team_id").eq("user_id",profile?.id),
        supabase.from("scrim_room_details").select("scrim_id,room_id,room_password,server,map_name,host_team_id,updated_at"),
        supabase.rpc("get_scrim_posters")
      ]);
      for(const result of [ev,sr,mt,at,members,rooms,posters]) if(result.error) throw result.error;
      setEvents(ev.data||[]); setScrims(sr.data||[]); setMyTeams(mt.data||[]); setAllTeams(at.data||[]); setMyTeamIds((members.data||[]).map(row=>row.team_id)); setRoomDetails(rooms.data||[]); setScrimPosters(Object.fromEntries((posters.data||[]).map(row=>[row.scrim_id,row.leader_gamer_tag])));
      if(!selectedTeam && mt.data?.length){setSelectedTeam(mt.data[0].id);setForm(current=>({...current,game:mt.data[0].game}));}
      setError("");
    } catch(e){console.error("Arena data could not load:",e);setError(e.message||"Community listings could not load. Please refresh.");}
    finally{setLoading(false);}
  },[profile?.id,selectedTeam]);

  useEffect(()=>{loadArena(true);const timer=window.setInterval(()=>loadArena(false),15000);const refresh=()=>loadArena(false);window.addEventListener("focus",refresh);return()=>{window.clearInterval(timer);window.removeEventListener("focus",refresh);};},[loadArena]);

  async function createScrim(event){
    event.preventDefault();setSaving(true);
    try{
      const selected=myTeams.find(team=>team.id===selectedTeam);
      if(!selected) throw new Error("Select one of your teams. Only team leaders can post challenges.");
      if(selected.game.toLowerCase()!==form.game.toLowerCase()) throw new Error("The selected team game must match the challenge game.");
      const start=new Date(`${form.date}T${form.time}`);if(!form.date||!form.time||Number.isNaN(start.getTime())||start.getTime()<=Date.now())throw new Error("Choose a future date and time.");
      const details={game:selected.game,mode:form.mode,starts_at:start.toISOString(),skill_level:form.skill,notes:form.notes.trim()};
      if(editingScrimId){
        const {data,error:saveError}=await supabase.from("scrim_requests").update(details).eq("id",editingScrimId).eq("created_by",profile?.id).eq("status","open").select("id");
        if(saveError)throw saveError;
        if(!data?.length)throw new Error("This challenge could not be updated. It may have already been accepted or removed.");
        notify("Challenge updated successfully!","success");
        setEditingScrimId(null);
      }else{
        const {data:sessionData,error:sessionError}=await supabase.auth.getSession();if(sessionError)throw sessionError;
        const userId=sessionData.session?.user?.id;if(!userId)throw new Error("Your session expired. Please log in again.");
        const {error:saveError}=await supabase.from("scrim_requests").insert({created_by:userId,team_id:selectedTeam,...details});
        if(saveError)throw saveError;
        notify("Challenge posted! Other teams playing the same game can accept it.","success");
      }
      setForm(current=>({...current,date:"",time:"19:00",notes:""}));setCalendarOpen(false);await loadArena(false);
    }catch(e){console.error(editingScrimId?"Scrim update failed:":"Scrim posting failed:",e);notify(e.message||(editingScrimId?"Could not update the challenge.":"Could not post the challenge."),"error");}finally{setSaving(false);}
  }

  function editChallenge(scrim){
    if(scrim.status!=="open"||scrim.created_by!==profile?.id||!myTeams.some(team=>team.id===scrim.team_id))return;
    const start=new Date(scrim.starts_at);
    setSelectedTeam(scrim.team_id);
    setForm({game:scrim.game,mode:scrim.mode,date:localDateKey(start),time:`${String(start.getHours()).padStart(2,"0")}:${String(start.getMinutes()).padStart(2,"0")}`,skill:scrim.skill_level,notes:scrim.notes||""});
    setCalendarMonth(new Date(start.getFullYear(),start.getMonth(),1));
    setEditingScrimId(scrim.id);
    setCalendarOpen(false);
    notify("Editing your challenge. Update the details in the form.","success");
    document.querySelector(".arena-form")?.scrollIntoView({behavior:"smooth",block:"start"});
  }

  async function deleteChallenge(scrim){
    if(scrim.status!=="open"||scrim.created_by!==profile?.id||!myTeams.some(team=>team.id===scrim.team_id))return;
    if(!window.confirm("Delete this open challenge? This action cannot be undone."))return;
    setSaving(true);
    try{
      const {data,error:deleteError}=await supabase.from("scrim_requests").delete().eq("id",scrim.id).eq("created_by",profile.id).eq("status","open").select("id");
      if(deleteError)throw deleteError;
      if(!data?.length)throw new Error("This challenge could not be deleted. It may have already been accepted or removed.");
      if(editingScrimId===scrim.id){setEditingScrimId(null);setForm(current=>({...current,date:"",time:"19:00",notes:""}));}
      notify("Challenge deleted successfully.","success");
      await loadArena(false);
    }catch(e){console.error("Scrim deletion failed:",e);notify(e.message||"Could not delete the challenge.","error");}finally{setSaving(false);}
  }

  function cancelScrimEdit(){
    setEditingScrimId(null);
    setForm(current=>({...current,date:"",time:"19:00",notes:""}));
    setCalendarOpen(false);
  }

  async function acceptChallenge(scrim){
    const teamId=acceptingTeam[scrim.id];if(!teamId){notify("Select which of your teams will accept.","error");return;}
    setSaving(true);
    try{const {error:acceptError}=await supabase.rpc("accept_scrim_request",{p_scrim_id:scrim.id,p_team_id:teamId});if(acceptError)throw acceptError;notify("Challenge accepted. The match is confirmed for both teams.","success");await loadArena(false);}
    catch(e){console.error("Challenge acceptance failed:",e);notify(e.message||"Could not accept this challenge.","error");}finally{setSaving(false);}
  }
  async function saveRoomDetails(scrim){
    const existing=roomDetails.find(room=>room.scrim_id===scrim.id);
    const draft=roomDrafts[scrim.id]||{};
    const roomId=String(draft.room_id??existing?.room_id??"").trim();
    const roomPassword=String(draft.room_password??existing?.room_password??"").trim();
    const hostTeamId=draft.host_team_id||existing?.host_team_id||myTeams.find(team=>team.id===scrim.team_id||team.id===scrim.opponent_team_id)?.id;
    if(!roomId){notify("Enter the in-game room ID before saving.","error");return;}
    if(!hostTeamId){notify("Select the team hosting this room.","error");return;}
    setRoomSaving(true);
    try{
      const {error:saveError}=await supabase.rpc("upsert_scrim_room_details",{p_scrim_id:scrim.id,p_room_id:roomId,p_room_password:roomPassword||null,p_server:String(draft.server??existing?.server??"").trim()||null,p_map_name:String(draft.map_name??existing?.map_name??"").trim()||null,p_host_team_id:hostTeamId});
      if(saveError)throw saveError;
      notify("In-game room details shared with both teams!","success");
      await loadArena(false);
    }catch(e){console.error("Room details save failed:",e);notify(e.message||"Could not share the room details.","error");}
    finally{setRoomSaving(false);}
  }
  async function copyRoomText(value,label){
    if(!value){notify("Nothing to copy yet.","error");return;}
    try{await navigator.clipboard.writeText(value);notify(label+" copied!","success");}
    catch{notify("Clipboard access was blocked. Please select and copy it manually.","error");}
  }
  const teamName=id=>allTeams.find(team=>team.id===id)?.name||"Team";
  return <main className="site-page arena-page">
    <header className="arena-heading"><span className="home-kicker"><i/> COMMUNITY MATCHMAKING</span><h1>Find your next <em>match.</em></h1><p>Team leaders post scrim challenges. Another team leader accepts, and both squads can track the confirmed match here.</p><div className="arena-tags"><span>EXTERNAL EVENTS</span><span>TEAM VS TEAM SCRIMS</span><span>PLAYER-LED</span></div></header>
    <section className="arena-section"><div className="arena-section-head"><div><span className="arena-kicker">01 / COMPETE</span><h2>External tournaments</h2></div><span className="arena-count">{events.length} LISTED</span></div>
      {loading?<p className="arena-empty">Loading events…</p>:events.length===0?<div className="arena-empty"><b>No events listed yet.</b><p>Official tournament opportunities added by the Arena team will appear here. Register through the organiser’s official page.</p></div>:<div className="arena-event-grid">{events.map(item=><article className="arena-card" key={item.id}><span className="arena-card-label">EXTERNAL EVENT</span><h3>{item.title}</h3><p>{item.game} · Organised by {item.organizer}</p><small>{new Date(item.starts_at).toLocaleString()}</small><a href={item.registration_url} target="_blank" rel="noreferrer">Official registration ↗</a></article>)}</div>}
    </section>
    <section className="arena-section arena-scrims"><div className="arena-section-head"><div><span className="arena-kicker">02 / TEAM MATCHMAKING</span><h2>Team scrim challenges</h2></div><span className="arena-count">{scrims.filter(item=>item.status==="open").length} OPEN CHALLENGES</span></div>
      <div className="arena-scrim-layout"><form className="arena-form arena-card" onSubmit={createScrim}><h3>{editingScrimId?"Edit your team challenge":"Post a team challenge"}</h3><p>Only a team leader can post for a team they lead.</p>
        {myTeams.length===0?<div className="arena-inline-note">You are not a team leader yet. Create a team first, then return here to post a challenge.</div>:<>
          <label>Your team<select value={selectedTeam} onChange={e=>{const team=myTeams.find(item=>item.id===e.target.value);setSelectedTeam(e.target.value);if(team)setForm(current=>({...current,game:team.game}));}} required>{myTeams.map(team=><option key={team.id} value={team.id}>{team.name} · {team.game}</option>)}</select></label>
          <label>Game<input value={form.game} readOnly aria-readonly="true"/></label>
          <div className="arena-form-row"><label>Mode<select value={form.mode} onChange={e=>setForm({...form,mode:e.target.value})}>{modes.map(mode=><option key={mode}>{mode}</option>)}</select></label><label>Skill level<select value={form.skill} onChange={e=>setForm({...form,skill:e.target.value})}><option>Any level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label></div>
          <div className="arena-date-time-field"><label htmlFor="arena-date-trigger">Preferred date</label><button id="arena-date-trigger" type="button" className="arena-date-trigger" aria-expanded={calendarOpen} aria-controls="arena-calendar" onClick={()=>{setCalendarOpen(open=>!open);setCalendarMonth(form.date?new Date(`${form.date}T12:00:00`):new Date());}}><span aria-hidden="true">▦</span>{form.date?new Date(`${form.date}T12:00:00`).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"long",year:"numeric"}):"Choose a date"}<span className="arena-date-chevron">{calendarOpen?"▲":"▼"}</span></button>{calendarOpen&&<div className="arena-calendar" id="arena-calendar"><div className="arena-calendar-head"><button type="button" aria-label="Previous month" onClick={()=>setCalendarMonth(month=>new Date(month.getFullYear(),month.getMonth()-1,1))}>‹</button><strong>{calendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</strong><button type="button" aria-label="Next month" onClick={()=>setCalendarMonth(month=>new Date(month.getFullYear(),month.getMonth()+1,1))}>›</button></div><div className="arena-calendar-grid arena-calendar-weekdays">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=><span key={day}>{day}</span>)}</div><div className="arena-calendar-grid">{calendarCells(calendarMonth).map((day,index)=>day?<button type="button" key={localDateKey(day)} className={`arena-calendar-day ${form.date===localDateKey(day)?"selected":""} ${localDateKey(day)===localDateKey(new Date())?"today":""}`} disabled={localDateKey(day)<localDateKey(new Date())} onClick={()=>{setForm(current=>({...current,date:localDateKey(day)}));setCalendarOpen(false);}}>{day.getDate()}</button>:<span key={`blank-${index}`}/>)}</div></div>}</div><label>Preferred time<input className="arena-time-input" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required/></label>
          <label>Message (optional)<textarea rows="3" maxLength="300" placeholder="Map, rules, best-of format, etc." value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
          <button className="arena-submit" disabled={saving}>{saving?(editingScrimId?"SAVING…":"POSTING…"):(editingScrimId?"SAVE CHANGES":"POST TEAM CHALLENGE ↗")}</button>{editingScrimId&&<button type="button" className="arena-cancel-edit" onClick={cancelScrimEdit} disabled={saving}>CANCEL EDIT</button>}</>}</form>
        <div className="arena-scrim-list">{loading?<div className="arena-empty">Loading challenges…</div>:scrims.length===0?<div className="arena-empty"><b>No team challenges yet.</b><p>Be the first team to challenge another squad.</p></div>:scrims.map(item=>{
          const ownTeam=myTeamIds.includes(item.team_id)||myTeamIds.includes(item.opponent_team_id);const open=item.status==="open";const eligible=myTeams.filter(team=>team.id!==item.team_id&&team.game.toLowerCase()===item.game.toLowerCase());const accepted=item.status==="accepted";
          return <article className="arena-card arena-scrim-card" key={item.id}><div className="arena-scrim-top"><span>{item.game}</span><span>{item.mode}</span><span className={open?"arena-status-open":"arena-status-accepted"}>{open?"OPEN":item.status.toUpperCase()}</span></div>
            <h3>{teamName(item.team_id)} · {open?"Looking for an opponent":("vs "+teamName(item.opponent_team_id))}</h3>
            <p className="arena-poster-byline">Posted by <strong>{scrimPosters[item.id]||"Leader"}</strong></p>
            {open&&item.created_by===profile?.id&&myTeams.some(team=>team.id===item.team_id)&&<div className="arena-owner-actions"><span>YOUR CHALLENGE</span><button type="button" onClick={()=>editChallenge(item)} disabled={saving}>EDIT</button><button type="button" className="danger" onClick={()=>deleteChallenge(item)} disabled={saving}>DELETE</button></div>}<p>{item.skill_level} · {new Date(item.starts_at).toLocaleString()}</p>{item.notes&&<small>{item.notes}</small>}
            {item.team_id&&open&&eligible.length>0&&<div className="arena-accept-row"><label>Accept with<select value={acceptingTeam[item.id]||""} onChange={e=>setAcceptingTeam(current=>({...current,[item.id]:e.target.value}))}><option value="">Select your team</option>{eligible.map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select></label><button type="button" className="arena-submit" disabled={saving} onClick={()=>acceptChallenge(item)}>ACCEPT CHALLENGE</button></div>}
            {item.team_id&&open&&eligible.length===0&&!myTeamIds.includes(item.team_id)&&<p className="arena-inline-note">To accept, lead a team registered for {item.game}. You cannot accept your own team’s challenge.</p>}
            {accepted&&<div className="arena-confirmed"><b>MATCH CONFIRMED</b><span>{teamName(item.team_id)} vs {teamName(item.opponent_team_id)}</span><small>Scheduled: {new Date(item.starts_at).toLocaleString()}</small></div>}
            {accepted&&ownTeam&&(()=>{
              const room=roomDetails.find(entry=>entry.scrim_id===item.id);
              const leaderTeams=myTeams.filter(team=>team.id===item.team_id||team.id===item.opponent_team_id);
              const canManage=leaderTeams.length>0;
              const draft=roomDrafts[item.id]||{};
              return <div className="arena-room-panel">
                <div className="arena-room-heading"><div><b>IN-GAME ROOM LOBBY</b><small>Shared privately with both matched teams</small></div><span>{room?"DETAILS READY":"AWAITING DETAILS"}</span></div>
                {room?<div className="arena-room-shared">
                  <p><span>HOST TEAM</span><b>{teamName(room.host_team_id)}</b></p>
                  <p><span>ROOM ID</span><strong>{room.room_id}</strong><button type="button" onClick={()=>copyRoomText(room.room_id,"Room ID")}>COPY ID</button></p>
                  {room.room_password&&<p><span>ROOM PASSWORD</span><strong>{visiblePasswords[item.id]?room.room_password:"••••••••"}</strong><button type="button" onClick={()=>setVisiblePasswords(current=>({...current,[item.id]:!current[item.id]}))}>{visiblePasswords[item.id]?"HIDE":"SHOW"}</button><button type="button" onClick={()=>copyRoomText(room.room_password,"Room password")}>COPY</button></p>}
                  {room.server&&<p><span>SERVER</span><b>{room.server}</b></p>}
                  {room.map_name&&<p><span>MAP</span><b>{room.map_name}</b></p>}
                  <button type="button" className="arena-room-copy-all" onClick={()=>copyRoomText(["Room ID: "+room.room_id,room.room_password?"Password: "+room.room_password:"",room.server?"Server: "+room.server:"",room.map_name?"Map: "+room.map_name:""].filter(Boolean).join("\n"),"Room details")}>COPY ALL ROOM DETAILS</button>
                </div>:<p className="arena-inline-note">The hosting team leader has not shared the in-game room details yet.</p>}
                {canManage&&<form className="arena-room-form" onSubmit={event=>{event.preventDefault();saveRoomDetails(item);}}>
                  <b>{room?"UPDATE ROOM DETAILS":"SHARE ROOM DETAILS"}</b>
                  <label>Hosting team<select value={draft.host_team_id||room?.host_team_id||leaderTeams[0]?.id||""} onChange={event=>setRoomDrafts(current=>({...current,[item.id]:{...current[item.id],host_team_id:event.target.value}}))}>{leaderTeams.map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select></label>
                  <label>In-game Room ID<input value={draft.room_id??room?.room_id??""} onChange={event=>setRoomDrafts(current=>({...current,[item.id]:{...current[item.id],room_id:event.target.value}}))} placeholder="Enter custom room ID" maxLength={80} required/></label>
                  <label>Room password<input value={draft.room_password??room?.room_password??""} onChange={event=>setRoomDrafts(current=>({...current,[item.id]:{...current[item.id],room_password:event.target.value}}))} placeholder="Enter room password (if any)" maxLength={120}/></label>
                  <div className="arena-room-fields"><label>Server (optional)<input value={draft.server??room?.server??""} onChange={event=>setRoomDrafts(current=>({...current,[item.id]:{...current[item.id],server:event.target.value}}))} placeholder="e.g. Asia"/></label><label>Map (optional)<input value={draft.map_name??room?.map_name??""} onChange={event=>setRoomDrafts(current=>({...current,[item.id]:{...current[item.id],map_name:event.target.value}}))} placeholder="e.g. Erangel"/></label></div>
                  <button className="arena-submit" disabled={roomSaving}>{roomSaving?"SHARING...":room?"UPDATE SHARED DETAILS":"SHARE WITH BOTH TEAMS"}</button>
                </form>}
              </div>;
            })()}</article>;
        })}</div></div>
      {error&&<p className="arena-feedback error" role="alert">{error}</p>}
    </section><p className="arena-footnote">Porkalam coordinates challenges. Teams play in the selected game’s own client; room details are shared by the team leaders after acceptance.</p>
  </main>;
}