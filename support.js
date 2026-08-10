// PMO Companion Dashboard - Support Functions

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateTime();
    initializeData();
    setInterval(updateTime, 60000); // Update time every minute
});

// Update time in status bar
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('time').textContent = `${hours}:${minutes}`;
}

// Initialize project data
const projectData = {
    name: '9 Turnbull Court Project',
    budget: 250000,
    spent: 142000,
    invoices: [
        { id: 'INV-2024-001', date: 'Aug 5, 2024', amount: 8500, status: 'paid' },
        { id: 'INV-2024-002', date: 'Aug 3, 2024', amount: 12300, status: 'paid' },
        { id: 'INV-2024-003', date: 'Jul 31, 2024', amount: 6200, status: 'pending' },
        { id: 'INV-2024-004', date: 'Jul 28, 2024', amount: 9800, status: 'paid' },
        { id: 'INV-2024-005', date: 'Jul 25, 2024', amount: 15000, status: 'paid' },
        { id: 'INV-2024-006', date: 'Jul 22, 2024', amount: 7600, status: 'pending' },
        { id: 'INV-2024-007', date: 'Jul 19, 2024', amount: 11200, status: 'paid' },
        { id: 'INV-2024-008', date: 'Jul 16, 2024', amount: 8900, status: 'paid' },
        { id: 'INV-2024-009', date: 'Jul 13, 2024', amount: 13400, status: 'paid' },
        { id: 'INV-2024-010', date: 'Jul 10, 2024', amount: 9200, status: 'overdue' }
    ],
    elements: [
        { id: 1, name: 'Foundation & Excavation', icon: '🏗️', progress: 85, status: 'On Track' },
        { id: 2, name: 'Structural Works', icon: '🧱', progress: 60, status: 'On Track' },
        { id: 3, name: 'Electrical Installation', icon: '💡', progress: 35, status: 'At Risk' },
        { id: 4, name: 'Plumbing & HVAC', icon: '🚿', progress: 25, status: 'On Track' },
        { id: 5, name: 'Interior Finishes', icon: '🎨', progress: 0, status: 'Pending' },
        { id: 6, name: 'Landscaping', icon: '🌳', progress: 0, status: 'Pending' }
    ]
};

function initializeData() {
    updateProjectMetrics();
    renderInvoices();
}

// Update project metrics on dashboard
function updateProjectMetrics() {
    const budget = projectData.budget;
    const spent = projectData.spent;
    const remaining = budget - spent;
    const percentage = Math.round((spent / budget) * 100);

    document.getElementById('projectName').textContent = projectData.name;
    document.getElementById('budgetAmount').textContent = formatCurrency(budget);
    document.getElementById('spentAmount').textContent = formatCurrency(spent);
    document.getElementById('remainingBudget').textContent = formatCurrency(remaining);
    document.getElementById('invoiceCount').textContent = projectData.invoices.length;

    // Update the spent card subtitle
    document.querySelector('#spentCard .card-subtitle').textContent = `${percentage}% of Budget`;
}

// Format currency
function formatCurrency(amount) {
    return '$' + (amount / 1000).toFixed(0) + 'K';
}

// Render invoices list
function renderInvoices() {
    const invoicesList = document.getElementById('invoicesList');
    invoicesList.innerHTML = '';

    // Show only first 3 invoices
    projectData.invoices.slice(0, 3).forEach(invoice => {
        const invoiceItem = document.createElement('div');
        invoiceItem.className = 'invoice-item';
        invoiceItem.innerHTML = `
            <div class="invoice-info">
                <div class="invoice-id">${invoice.id}</div>
                <div class="invoice-date">${invoice.date}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge ${invoice.status}">${capitalizeFirst(invoice.status)}</span>
                <div class="invoice-amount">${formatCurrencyFull(invoice.amount)}</div>
            </div>
        `;
        invoiceItem.style.cursor = 'pointer';
        invoiceItem.onclick = () => showInvoiceDetails(invoice);
        invoicesList.appendChild(invoiceItem);
    });

    // Add view all button
    const viewAllBtn = document.createElement('button');
    viewAllBtn.className = 'button secondary';
    viewAllBtn.style.width = '100%';
    viewAllBtn.style.marginTop = '12px';
    viewAllBtn.textContent = 'View All Invoices';
    viewAllBtn.onclick = viewAllInvoices;
    invoicesList.appendChild(viewAllBtn);
}

// Format currency in full
function formatCurrencyFull(amount) {
    return '$' + amount.toLocaleString();
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Modal Functions
function openAddInvoice() {
    document.getElementById('addInvoiceModal').classList.add('active');
}

function openAdjustBudget() {
    document.getElementById('adjustBudgetModal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal.active');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Handle add invoice form submission
function handleAddInvoice(event) {
    event.preventDefault();
    const form = event.target;
    const invoiceNumber = form.elements[0].value;
    const amount = parseFloat(form.elements[1].value);
    const date = form.elements[2].value;
    const description = form.elements[3].value;

    // Add new invoice to data
    const newInvoice = {
        id: invoiceNumber,
        date: new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        amount: amount,
        status: 'pending'
    };

    projectData.invoices.unshift(newInvoice);
    projectData.spent += amount;

    // Reset form and close modal
    form.reset();
    closeModal('addInvoiceModal');

    // Update display
    updateProjectMetrics();
    renderInvoices();

    // Show success message
    showNotification(`Invoice ${invoiceNumber} added successfully!`, 'success');
}

// Handle budget adjustment
function handleAdjustBudget(event) {
    event.preventDefault();
    const form = event.target;
    const adjustmentType = document.getElementById('adjustmentType').value;
    const amount = parseFloat(document.getElementById('adjustmentAmount').value);
    const reason = form.elements[3].value;
    const requiresApproval = document.querySelector('input[name="approval"]:checked').value === 'yes';

    let newBudget = projectData.budget;

    if (adjustmentType === 'increase') {
        newBudget += amount;
    } else if (adjustmentType === 'decrease') {
        newBudget -= amount;
    } else if (adjustmentType === 'set') {
        newBudget = amount;
    }

    const oldBudget = projectData.budget;
    projectData.budget = newBudget;

    // Reset form and close modal
    form.reset();
    closeModal('adjustBudgetModal');

    // Update display
    updateProjectMetrics();

    // Show success message
    const change = newBudget - oldBudget;
    const changeStr = change > 0 ? `+${formatCurrencyFull(change)}` : formatCurrencyFull(change);
    showNotification(
        `Budget adjusted: ${changeStr} (${requiresApproval ? 'Pending Approval' : 'Approved'})`,
        requiresApproval ? 'warning' : 'success'
    );
}

// Update adjustment UI based on selection
function updateAdjustmentUI() {
    const type = document.getElementById('adjustmentType').value;
    const amountInput = document.getElementById('adjustmentAmount');

    if (type === 'increase') {
        amountInput.placeholder = 'Enter amount to increase';
    } else if (type === 'decrease') {
        amountInput.placeholder = 'Enter amount to decrease';
    } else {
        amountInput.placeholder = 'Enter new budget amount';
    }
}

// Show invoice details
function showInvoiceDetails(invoice) {
    alert(`Invoice: ${invoice.id}\nAmount: ${formatCurrencyFull(invoice.amount)}\nDate: ${invoice.date}\nStatus: ${capitalizeFirst(invoice.status)}`);
}

// View all invoices
function viewAllInvoices() {
    let invoiceList = 'All Invoices:\n\n';
    projectData.invoices.forEach(inv => {
        invoiceList += `${inv.id} - ${formatCurrencyFull(inv.amount)} - ${inv.status.toUpperCase()}\n`;
    });
    alert(invoiceList);
}

// Notification system
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 40px;
        left: 50%;
        transform: translateX(-50%);
        max-width: 400px;
        width: calc(100% - 32px);
        padding: 12px 16px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 500;
        z-index: 2000;
        animation: slideDown 0.3s ease;
    `;

    if (type === 'success') {
        notification.style.background = '#34C759';
        notification.style.color = 'white';
    } else if (type === 'warning') {
        notification.style.background = '#FF9500';
        notification.style.color = 'white';
    } else {
        notification.style.background = '#007AFF';
        notification.style.color = 'white';
    }

    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }
    @keyframes slideUp {
        from {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        to {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Tab switching
function switchTab(tabName) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');

    // In a full app, this would switch between different content sections
    switch(tabName) {
        case 'dashboard':
            showNotification('Dashboard view active');
            break;
        case 'invoices':
            showNotification('Showing all invoices');
            break;
        case 'budget':
            showNotification('Budget analysis view');
            break;
        case 'tasks':
            showNotification('Showing project tasks');
            break;
    }
}

// Select element handler (for future enhancement)
function selectElement(elementId) {
    const element = projectData.elements.find(el => el.id === elementId);
    if (element) {
        alert(`Element: ${element.name}\nProgress: ${element.progress}%\nStatus: ${element.status}`);
    }
}

// Export data function
function exportProjectData() {
    const dataStr = JSON.stringify(projectData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'project-data.json';
    link.click();
    URL.revokeObjectURL(url);
    showNotification('Project data exported');
}

// Import data function
function importProjectData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            projectData.name = importedData.name || projectData.name;
            projectData.budget = importedData.budget || projectData.budget;
            projectData.spent = importedData.spent || projectData.spent;
            projectData.invoices = importedData.invoices || projectData.invoices;
            projectData.elements = importedData.elements || projectData.elements;

            updateProjectMetrics();
            renderInvoices();
            showNotification('Project data imported successfully', 'success');
        } catch (error) {
            showNotification('Error importing data', 'error');
        }
    };
    reader.readAsText(file);
}
