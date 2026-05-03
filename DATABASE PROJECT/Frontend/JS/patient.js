document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("patientForm");
  const tableBody = document.getElementById("patientTableBody");

  if (!form || !tableBody) return;

  renderPatients();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const patientId = document.getElementById("patientId").value;
    const name = document.getElementById("fullName").value.trim();
    const age = document.getElementById("age").value.trim();
    const gender = document.getElementById("gender").value;
    const disease = document.getElementById("disease").value.trim();
    const contact = document.getElementById("contact").value.trim();
    const address = document.getElementById("address").value.trim();

    if (!name || !age || !gender || !disease || !contact || !address) {
      alert("Please fill all required fields.");
      return;
    }

    const patients = getPatients();

    if (patientId) {
      const index = patients.findIndex((item) => item.id === patientId);
      if (index !== -1) {
        patients[index] = {
          id: patientId,
          name,
          age,
          gender,
          disease,
          contact,
          address
        };
      }
    } else {
      patients.push({
        id: Date.now().toString(),
        name,
        age,
        gender,
        disease,
        contact,
        address
      });
    }

    localStorage.setItem("patients", JSON.stringify(patients));
    form.reset();
    document.getElementById("patientId").value = "";
    renderPatients();
  });
});

function getPatients() {
  return JSON.parse(localStorage.getItem("patients")) || [];
}

function renderPatients() {
  const tableBody = document.getElementById("patientTableBody");
  const patients = getPatients();

  tableBody.innerHTML = "";

  if (patients.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center">No patient records found.</td>
      </tr>
    `;
    return;
  }

  patients.forEach((patient, index) => {
    tableBody.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${patient.name}</td>
        <td>${patient.age}</td>
        <td>${patient.gender}</td>
        <td>${patient.disease}</td>
        <td>${patient.contact}</td>
        <td>${patient.address}</td>
        <td>
          <button class="btn btn-sm btn-primary me-1" onclick="editPatient('${patient.id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deletePatient('${patient.id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

function editPatient(id) {
  const patients = getPatients();
  const patient = patients.find((item) => item.id === id);

  if (!patient) return;

  document.getElementById("patientId").value = patient.id;
  document.getElementById("fullName").value = patient.name;
  document.getElementById("age").value = patient.age;
  document.getElementById("gender").value = patient.gender;
  document.getElementById("disease").value = patient.disease;
  document.getElementById("contact").value = patient.contact;
  document.getElementById("address").value = patient.address;
}

function deletePatient(id) {
  const confirmDelete = confirm("Are you sure you want to delete this patient?");
  if (!confirmDelete) return;

  const patients = getPatients().filter((item) => item.id !== id);
  localStorage.setItem("patients", JSON.stringify(patients));
  renderPatients();
}
