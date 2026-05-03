const API_URL = 'http://localhost:3000/api/records';
let isEditMode = false;

document.addEventListener("DOMContentLoaded", () => {
  console.log('✅ Records page loaded - Initializing record system');
  
  const form = document.getElementById("recordForm");
  
  if (!form) {
    console.error("❌ Form with ID 'recordForm' not found!");
    return;
  }

  // Set today's date as default
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('recordDate').value = today;

  // Load records on page load
  loadRecords();

  // Form submission
  form.addEventListener("submit", handleFormSubmit);
});

async function handleFormSubmit(e) {
  e.preventDefault();
  e.stopPropagation();

  const recordId = document.getElementById("recordId").value;
  const patientName = document.getElementById("patientName").value.trim();
  const diagnosis = document.getElementById("diagnosis").value.trim();
  const prescription = document.getElementById("prescription").value.trim();
  const status = document.getElementById("status").value;
  const recordDate = document.getElementById("recordDate").value;

  // Validation
  if (!patientName) {
    alert("❌ Patient Name is required.");
    return;
  }
  if (!diagnosis) {
    alert("❌ Diagnosis is required.");
    return;
  }
  if (!status) {
    alert("❌ Please select a status.");
    return;
  }
  if (!recordDate) {
    alert("❌ Record Date is required.");
    return;
  }

  const recordData = {
    patient_name: patientName,
    diagnosis,
    prescription,
    status,
    record_date: recordDate
  };

  try {
    if (recordId) {
      await updateRecord(recordId, recordData);
    } else {
      await createRecord(recordData);
    }
  } catch (error) {
    console.error('Error:', error);
    alert(`❌ Error: ${error.message}`);
  }
}

async function createRecord(data) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Record created successfully!');
      document.getElementById('recordForm').reset();
      document.getElementById('recordId').value = '';
      // Set today's date again
      document.getElementById('recordDate').value = new Date().toISOString().split('T')[0];
      isEditMode = false;
      await loadRecords();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error creating record:', error);
    throw error;
  }
}

async function updateRecord(id, data) {
  try {
    console.log('🔄 Updating record ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Record updated successfully!');
      document.getElementById('recordForm').reset();
      document.getElementById('recordId').value = '';
      document.getElementById('recordDate').value = new Date().toISOString().split('T')[0];
      isEditMode = false;
      await loadRecords();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error updating record:', error);
    throw error;
  }
}

async function loadRecords() {
  try {
    console.log('📥 Loading records...');
    const response = await fetch(API_URL);
    const result = await response.json();

    if (result.success) {
      console.log('✅ Records loaded:', result.data.length);
      renderRecords(result.data);
    } else {
      console.error('Error loading records:', result.error);
      renderRecords([]);
    }
  } catch (error) {
    console.error('Error loading records:', error);
    renderRecords([]);
  }
}

function renderRecords(records) {
  const tableBody = document.getElementById("recordTableBody");

  if (!tableBody) {
    console.error("❌ Table body with ID 'recordTableBody' not found!");
    return;
  }

  tableBody.innerHTML = "";

  if (!records || records.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted">No records found. Create one now!</td>
      </tr>
    `;
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement('tr');
    const statusClass = `status-badge ${record.status.replace(' ', '-').toLowerCase()}`;
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${record.patient_name}</td>
      <td>${record.diagnosis}</td>
      <td><span class="${statusClass}">${record.status}</span></td>
      <td>${new Date(record.record_date).toLocaleDateString()}</td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editRecordHandler('${record.id}')" type="button">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteRecordHandler('${record.id}')" type="button">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

async function editRecordHandler(id) {
  try {
    console.log('✏️ Editing record ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`);
    const result = await response.json();

    if (result.success) {
      const record = result.data;
      document.getElementById("recordId").value = record.id;
      document.getElementById("patientName").value = record.patient_name;
      document.getElementById("diagnosis").value = record.diagnosis;
      document.getElementById("prescription").value = record.prescription || '';
      document.getElementById("status").value = record.status;
      document.getElementById("recordDate").value = record.record_date;
      
      isEditMode = true;
      console.log('✅ Form populated for editing');
      document.getElementById("recordForm").scrollIntoView({ behavior: "smooth" });
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error fetching record:', error);
    alert('❌ Error loading record details');
  }
}

async function deleteRecordHandler(id) {
  const confirmDelete = confirm("⚠️ Are you sure you want to delete this record? This action cannot be undone.");
  if (!confirmDelete) return;

  try {
    console.log('🗑️ Deleting record ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Record deleted successfully!');
      await loadRecords();
    } else {
      alert(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error deleting record:', error);
    alert('❌ Error deleting record');
  }
}
