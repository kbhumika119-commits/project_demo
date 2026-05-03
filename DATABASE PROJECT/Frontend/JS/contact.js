const API_URL = 'http://localhost:3000/api/contact';

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ Contact page loaded');
  
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', sendMessage);
  }
  
  // Load all messages on page load
  loadMessages();
});

// Send contact message
async function sendMessage(event) {
  event.preventDefault();
  
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const message = document.getElementById('message').value.trim();
  
  // Validation
  if (!name) {
    showAlert('❌ Please enter your name', 'error');
    return;
  }
  
  if (!email) {
    showAlert('❌ Please enter your email', 'error');
    return;
  }
  
  // Simple email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showAlert('❌ Please enter a valid email address', 'error');
    return;
  }
  
  if (!message) {
    showAlert('❌ Please write a message', 'error');
    return;
  }
  
  const formData = {
    name,
    email,
    phone: phone || null,
    message
  };
  
  try {
    console.log('📤 Sending message...', formData);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      showAlert('✅ Your message has been sent successfully! We will get back to you soon.', 'success');
      document.getElementById('contactForm').reset();
      
      // Reload messages after sending
      setTimeout(() => {
        loadMessages();
      }, 1000);
    } else {
      showAlert(`❌ Error: ${data.error}`, 'error');
    }
  } catch (error) {
    console.error('Error sending message:', error);
    showAlert(`❌ Failed to send message: ${error.message}`, 'error');
  }
}

// Load all messages
async function loadMessages() {
  try {
    console.log('📥 Loading messages...');
    
    const response = await fetch(API_URL);
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Messages loaded:', data.data.length);
      displayMessages(data.data);
    } else {
      console.error('Error loading messages:', data.error);
      displayMessages([]);
    }
  } catch (error) {
    console.error('Error loading messages:', error);
    displayMessages([]);
  }
}

// Display messages in table
function displayMessages(messages) {
  const tableBody = document.getElementById('messagesTableBody');
  
  if (!tableBody) {
    console.error('❌ Messages table body not found');
    return;
  }
  
  tableBody.innerHTML = '';
  
  if (!messages || messages.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted">No messages found. Send one now!</td>
      </tr>
    `;
    return;
  }
  
  messages.forEach((msg, index) => {
    const date = new Date(msg.created_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    
    const time = new Date(msg.created_at).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${msg.name}</td>
      <td>${msg.email}</td>
      <td>${msg.phone || 'N/A'}</td>
      <td>
        <small>${msg.message.substring(0, 30)}${msg.message.length > 30 ? '...' : ''}</small>
      </td>
      <td>
        <span class="status-badge status-${msg.status}">
          ${msg.status.charAt(0).toUpperCase() + msg.status.slice(1)}
        </span>
      </td>
      <td>${date} ${time}</td>
      <td>
        <button class="btn btn-sm btn-info me-1" onclick="viewMessage(${msg.id})" type="button" title="View">
          <i class="bi bi-eye"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteMessage(${msg.id})" type="button" title="Delete">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// View message details
function viewMessage(id) {
  console.log('👁️ Viewing message ID:', id);
  alert(`📋 You can see message details here. Message ID: ${id}`);
}

// Delete message
async function deleteMessage(id) {
  if (!confirm('⚠️ Are you sure you want to delete this message?')) {
    return;
  }
  
  try {
    console.log('🗑️ Deleting message ID:', id);
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showAlert('✅ Message deleted successfully!', 'success');
      loadMessages();
    } else {
      showAlert(`❌ Error: ${data.error}`, 'error');
    }
  } catch (error) {
    console.error('Error deleting message:', error);
    showAlert(`❌ Error deleting message: ${error.message}`, 'error');
  }
}

// Show alert message
function showAlert(message, type) {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert-message ${type}`;
  alertDiv.innerHTML = `
    <div class="d-flex align-items-center">
      <i class="bi ${type === 'success' ? 'bi-check-circle' : 'bi-exclamation-circle'} me-2"></i>
      <div>${message}</div>
    </div>
  `;
  
  document.body.appendChild(alertDiv);
  
  // Remove after 4 seconds
  setTimeout(() => {
    alertDiv.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      alertDiv.remove();
    }, 300);
  }, 4000);
}
