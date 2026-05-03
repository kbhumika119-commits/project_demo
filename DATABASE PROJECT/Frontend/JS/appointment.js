const API_URL = 'http://localhost:3000/api/appointments';
let isEditMode = false;

document.addEventListener("DOMContentLoaded", () => {
  console.log('✅ Page loaded - Initializing appointment system');
  
  const form = document.getElementById("appointmentForm");
  
  if (!form) {
    console.error("❌ Form with ID 'appointmentForm' not found!");
    return;
  }

  loadAppointments();
  form.addEventListener("submit", handleFormSubmit);
});

async function handleFormSubmit(e) {
  e.preventDefault();
  e.stopPropagation();

  const appointmentId = document.getElementById("appointmentId").value;
  const patientName = document.getElementById("patientName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const doctor = document.getElementById("doctor").value;
  const department = document.getElementById("department").value;
  const appointmentDate = document.getElementById("appointmentDate").value;
  const message = document.getElementById("message").value.trim();

  // Validation
  if (!patientName) {
    alert("❌ Patient Name is required.");
    return;
  }
  if (!phone) {
    alert("❌ Phone Number is required.");
    return;
  }
  if (!email) {
    alert("❌ Email is required.");
    return;
  }
  if (!doctor) {
    alert("❌ Please select a doctor.");
    return;
  }
  if (!department) {
    alert("❌ Please select a department.");
    return;
  }
  if (!appointmentDate) {
    alert("❌ Appointment Date is required.");
    return;
  }

  const appointmentData = {
    patientName,
    phone,
    email,
    doctor,
    department,
    appointmentDate,
    message
  };

  try {
    if (appointmentId) {
      await updateAppointment(appointmentId, appointmentData);
    } else {
      await createAppointment(appointmentData);
    }
  } catch (error) {
    console.error('Error:', error);
    alert(`❌ Error: ${error.message}`);
  }
}

async function createAppointment(data) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Appointment booked successfully!');
      document.getElementById('appointmentForm').reset();
      document.getElementById('appointmentId').value = '';
      isEditMode = false;
      await loadAppointments();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error creating appointment:', error);
    throw error;
  }
}

async function updateAppointment(id, data) {
  try {
    console.log('🔄 Updating appointment ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Appointment updated successfully!');
      document.getElementById('appointmentForm').reset();
      document.getElementById('appointmentId').value = '';
      isEditMode = false;
      await loadAppointments();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error updating appointment:', error);
    throw error;
  }
}

async function loadAppointments() {
  try {
    console.log('📥 Loading appointments...');
    const response = await fetch(API_URL);
    const result = await response.json();

    if (result.success) {
      console.log('✅ Appointments loaded:', result.data.length);
      renderAppointments(result.data);
    } else {
      console.error('Error loading appointments:', result.error);
      renderAppointments([]);
    }
  } catch (error) {
    console.error('Error loading appointments:', error);
    renderAppointments([]);
  }
}

function renderAppointments(appointments) {
  const tableBody = document.getElementById("appointmentTableBody");

  if (!tableBody) {
    console.error("❌ Table body with ID 'appointmentTableBody' not found!");
    return;
  }

  tableBody.innerHTML = "";

  if (!appointments || appointments.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted">No appointments found. Book one now!</td>
      </tr>
    `;
    return;
  }

  appointments.forEach((appointment, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${appointment.patientName}</td>
      <td>${appointment.phone}</td>
      <td>${appointment.email}</td>
      <td>${appointment.doctor}</td>
      <td>${appointment.department}</td>
      <td>${appointment.appointmentDate}</td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editAppointmentHandler('${appointment.id}')" type="button">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteAppointmentHandler('${appointment.id}')" type="button">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

async function editAppointmentHandler(id) {
  try {
    console.log('✏️ Editing appointment ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`);
    const result = await response.json();

    if (result.success) {
      const appointment = result.data;
      document.getElementById("appointmentId").value = appointment.id;
      document.getElementById("patientName").value = appointment.patientName;
      document.getElementById("phone").value = appointment.phone;
      document.getElementById("email").value = appointment.email;
      document.getElementById("doctor").value = appointment.doctor;
      document.getElementById("department").value = appointment.department;
      document.getElementById("appointmentDate").value = appointment.appointmentDate;
      document.getElementById("message").value = appointment.message || '';
      
      isEditMode = true;
      console.log('✅ Form populated for editing');
      document.getElementById("appointmentForm").scrollIntoView({ behavior: "smooth" });
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error fetching appointment:', error);
    alert('❌ Error loading appointment details');
  }
}

async function deleteAppointmentHandler(id) {
  const confirmDelete = confirm("⚠️ Are you sure you want to delete this appointment? This action cannot be undone.");
  if (!confirmDelete) return;

  try {
    console.log('🗑️ Deleting appointment ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Appointment deleted successfully!');
      await loadAppointments();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error deleting appointment:', error);
    alert('❌ Error deleting appointment');
  }
}