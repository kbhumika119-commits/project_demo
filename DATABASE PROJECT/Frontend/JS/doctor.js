// doctor.js

// Functionality for creating doctor cards
function createDoctorCard(doctor) {
    const card = document.createElement('div');
    card.classList.add('doctor-card');
    card.innerHTML = `
        <h2>${doctor.name}</h2>
        <p>Specialty: ${doctor.specialty}</p>
        <p>Experience: ${doctor.experience} years</p>
    `;
    return card;
}

// Functionality for filtering doctors based on specialty
function filterDoctors(doctors, specialty) {
    return doctors.filter(doctor => doctor.specialty === specialty);
}

// Functionality for searching doctors
function searchDoctors(doctors, searchTerm) {
    return doctors.filter(doctor => doctor.name.toLowerCase().includes(searchTerm.toLowerCase()));
}

// Example of interactive functionality
document.getElementById('searchInput').addEventListener('input', (event) => {
    const searchTerm = event.target.value;
    const filteredDoctors = searchDoctors(doctors, searchTerm);
    displayDoctors(filteredDoctors);
});

function displayDoctors(doctors) {
    const container = document.getElementById('doctorContainer');
    container.innerHTML = '';
    doctors.forEach(doctor => {
        const card = createDoctorCard(doctor);
        container.appendChild(card);
    });
}