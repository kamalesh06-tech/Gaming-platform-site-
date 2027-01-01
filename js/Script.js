
function switchView(viewId) {
    document.getElementById('landing-view').style.display = 'none';
    document.getElementById('tracker-view').style.display = 'none';
    document.getElementById('dashboard-view').style.display = 'none';

    document.getElementById(viewId + '-view').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToSection(sectionId) {
    switchView('landing'); // Forces main landing layout open before calculating scroll heights
    setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) window.scrollTo({ top: el.offsetTop - 85, behavior: 'smooth' });
    }, 50);
}

function toggleModal(modalId, show) {
    document.getElementById(modalId).style.display = show ? 'flex' : 'none';
}

function launchDashboardView(username) {
    if (username) {
        document.getElementById('dash-username').textContent = username.toUpperCase();
    }
    switchView('dashboard');
}

// --- DYNAMIC ISSUE TRACKER (REACT REPLICATED BEHAVIOR) ---
let htmlIssuesArray = [];
const issueForm = document.getElementById("issue-form");

if (issueForm) {
    issueForm.addEventListener("submit", function(e) {
        e.preventDefault(); // Prevents layout drops or flashes

        const titleInput = document.getElementById("html-issue-title");
        const prioritySelect = document.getElementById("html-issue-priority");

        if (!titleInput.value.trim()) return;

        const newIssue = {
            id: Date.now(),
            title: titleInput.value.trim(),
            priority: prioritySelect.value,
            status: "Open"
        };

        htmlIssuesArray.push(newIssue);
        issueForm.reset();
        prioritySelect.value = "Medium";

        renderHtmlIssuesList();
    });
}

function renderHtmlIssuesList() {
    const listContainer = document.getElementById("html-issues-list");
    const countSpan = document.getElementById("html-issue-count");
    
    listContainer.innerHTML = "";
    countSpan.textContent = htmlIssuesArray.length;

    htmlIssuesArray.forEach(issue => {
        const li = document.createElement("li");
        const badgeColor = issue.priority === "High" ? "#ff3333" : (issue.priority === "Medium" ? "#ffcc00" : "#4da6ff");
        
        li.style.cssText = "background: #111; border: 1px solid #1f2833; padding: 1rem; border-radius: 6px; margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3);";
        li.innerHTML = `
            <div>
                <strong style="color: #fff; font-size:1.1rem;">${issue.title}</strong>
                <span style="margin-left: 1rem; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; font-weight: bold; background: ${badgeColor}; color: #fff;">${issue.priority}</span>
            </div>
            <span style="color: #25d366; font-weight: bold;">${issue.status}</span>
        `;
        listContainer.appendChild(li);
    });
}

let htmlSquadMembers = [];

function addHtmlSquadMember() {
    const inputField = document.getElementById("html-player-input");
    const name = inputField.value.trim();

    if (!name || htmlSquadMembers.length >= 4) return;

    htmlSquadMembers.push(name);
    inputField.value = "";
    renderHtmlRoster();
}

function renderHtmlRoster() {
    const listContainer = document.getElementById("html-roster-list");
    const statusText = document.getElementById("roster-status");
    const formWrapper = document.getElementById("html-squad-form-wrapper");
    const lockButton = document.getElementById("html-lock-btn");

    listContainer.innerHTML = "";
    htmlSquadMembers.forEach((player, index) => {
        const li = document.createElement("li");
        li.textContent = player;
        if (index === 0) {
            li.style.color = "#ff5722";
            li.innerHTML += ` <span style="font-size: 0.75rem; color: #4da6ff; font-weight: normal;">(Captain)</span>`;
        }
        listContainer.appendChild(li);
    });

    statusText.textContent = `Incomplete (${htmlSquadMembers.length}/4)`;

    if (htmlSquadMembers.length === 4) {
        statusText.textContent = "Roster Full (4/4)";
        statusText.style.color = "#ffcc00";
        formWrapper.style.display = "none";
        lockButton.style.display = "block";
    }
}

function confirmHtmlRoster() {
    const statusText = document.getElementById("roster-status");
    statusText.textContent = "✓ Roster Fully Confirmed";
    statusText.style.color = "#25d366";

    document.getElementById("html-lock-btn").style.display = "none";
    document.getElementById("score-lock-overlay").style.display = "none";
    document.getElementById("board-lock-overlay").style.display = "none";
    document.getElementById("score-dot").style.background = "#ff3333";
}