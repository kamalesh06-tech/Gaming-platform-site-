alert("render.js is successfully connected!");

document.addEventListener("DOMContentLoaded", () => {

   
    const participantsList = document.getElementById("participants-list");
    if (participantsList && tournamentData.participants) {
        participantsList.innerHTML = tournamentData.participants
            .map(item => `<li>${item.text}</li>`)
            .join("");
    }

  
    const categorySelect = document.getElementById("category");
    if (categorySelect && tournamentData.categories) {
        tournamentData.categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category.toLowerCase().replace(/\s+/g, "-");
            option.textContent = category;
            categorySelect.appendChild(option);
        });
    }

   
    const registrationForm = document.getElementById("registration-form");
    if (registrationForm) {
        registrationForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const teamName = document.getElementById("teamName").value;
            const email = document.getElementById("email").value;
            const category = categorySelect.options[categorySelect.selectedIndex].text;

            alert(`Success! Team "${teamName}" has been registered for the ${category} event.`);
            registrationForm.reset();
        });
    }
});