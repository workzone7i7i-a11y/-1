// Appointments Page - Updated for HTML pages
let appointmentsSearchQuery = '';
let editingAppointmentId = null;

function loadAppointments() {
    return DataStorage.getAppointments();
}

let appointments = loadAppointments();

function saveAppointments() {
    DataStorage.saveAppointments(appointments);
}

function renderAppointmentsTable() {
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(a => a.date === today);
    const upcomingAppointments = appointments.filter(a => a.date > today || (a.date === today && a.status === 'قادم'));
    const completedAppointments = appointments.filter(a => a.status === 'مكتمل');
    
    const filteredAppointments = appointments.filter(a =>
        (a.customer || '').includes(appointmentsSearchQuery) ||
        (a.note || '').includes(appointmentsSearchQuery)
    );
    
    // Update stats
    const todayEl = document.getElementById('today-appointments');
    const upcomingEl = document.getElementById('upcoming-appointments');
    const completedEl = document.getElementById('completed-appointments');
    const countEl = document.getElementById('appointments-count');
    
    if (todayEl) todayEl.textContent = todayAppointments.length;
    if (upcomingEl) upcomingEl.textContent = upcomingAppointments.length;
    if (completedEl) completedEl.textContent = completedAppointments.length;
    if (countEl) countEl.textContent = filteredAppointments.length;
    
    const container = document.getElementById('appointments-list-container');
    if (!container) return;
    
    if (filteredAppointments.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="calendar" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد مواعيد</p>
                <p class="text-sm mt-1">اضغط على "إضافة موعد جديد" لإضافة موعد</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="space-y-4">
                ${filteredAppointments.map(appointment => `
                    <div class="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors">
                        <div class="flex items-center gap-4">
                            <div class="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <i data-lucide="calendar" class="w-6 h-6 text-primary"></i>
                            </div>
                            <div>
                                <p class="font-medium">${appointment.customer || ''}</p>
                                <div class="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                    <span class="flex items-center gap-1">
                                        <i data-lucide="calendar" class="w-3 h-3"></i>
                                        ${appointment.date || ''}
                                    </span>
                                    <span class="flex items-center gap-1">
                                        <i data-lucide="clock" class="w-3 h-3"></i>
                                        ${appointment.time || ''}
                                    </span>
                                    <span class="px-2 py-1 rounded text-xs ${appointment.status === 'مكتمل' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}">
                                        ${appointment.status || 'قادم'}
                                    </span>
                                </div>
                                ${appointment.note ? `<p class="text-sm text-muted-foreground mt-1">${appointment.note}</p>` : ''}
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button onclick="editAppointment('${appointment.id}')" class="p-2 hover:bg-secondary rounded">
                                <i data-lucide="edit" class="w-4 h-4"></i>
                            </button>
                            <button onclick="deleteAppointment('${appointment.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function filterAppointments() {
    appointmentsSearchQuery = document.getElementById('appointments-search').value;
    renderAppointmentsTable();
}

function openAddAppointmentModal() {
    editingAppointmentId = null;
    document.getElementById('appointment-modal-title').textContent = 'إضافة موعد جديد';
    document.getElementById('appointment-form').reset();
    document.getElementById('appointment-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('appointment-status').value = 'قادم';
    document.getElementById('appointment-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Focus on first input
    setTimeout(() => {
        const customerInput = document.getElementById('appointment-customer');
        if (customerInput) customerInput.focus();
    }, 100);
}

function closeAppointmentModal() {
    document.getElementById('appointment-modal').classList.add('hidden');
    editingAppointmentId = null;
}

function editAppointment(id) {
    editingAppointmentId = id;
    const appointment = appointments.find(a => a.id === id);
    if (!appointment) return;
    
    document.getElementById('appointment-modal-title').textContent = 'تعديل موعد';
    document.getElementById('appointment-customer').value = appointment.customer || '';
    document.getElementById('appointment-date').value = appointment.date || '';
    document.getElementById('appointment-time').value = appointment.time || '';
    document.getElementById('appointment-status').value = appointment.status || 'قادم';
    document.getElementById('appointment-note').value = appointment.note || '';
    
    document.getElementById('appointment-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function deleteAppointment(id) {
    if (confirm('هل أنت متأكد من حذف هذا الموعد؟')) {
        appointments = appointments.filter(a => a.id !== id);
        saveAppointments();
        renderAppointmentsTable();
    }
}

function saveAppointment(event) {
    event.preventDefault();
    
    const appointmentData = {
        id: editingAppointmentId || DataStorage.generateId('APT'),
        customer: document.getElementById('appointment-customer').value,
        date: document.getElementById('appointment-date').value,
        time: document.getElementById('appointment-time').value,
        status: document.getElementById('appointment-status').value,
        note: document.getElementById('appointment-note').value
    };
    
    if (editingAppointmentId) {
        const index = appointments.findIndex(a => a.id === editingAppointmentId);
        if (index !== -1) {
            appointments[index] = { ...appointments[index], ...appointmentData };
        }
        alert('تم تحديث الموعد بنجاح!');
    } else {
        appointments.push(appointmentData);
        alert('تم إضافة الموعد بنجاح!');
    }
    
    saveAppointments();
    closeAppointmentModal();
    renderAppointmentsTable();
}

function exportAppointmentsToExcel() {
    if (appointments.length === 0) {
        alert('لا توجد مواعيد للتصدير');
        return;
    }
    
    const headers = ['اسم العميل', 'التاريخ', 'الوقت', 'الحالة', 'ملاحظة'];
    const data = appointments.map(a => ({
        'اسم العميل': a.customer || '',
        'التاريخ': a.date || '',
        'الوقت': a.time || '',
        'الحالة': a.status || '',
        'ملاحظة': a.note || ''
    }));
    
    DataStorage.exportToCSV(data, `المواعيد_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    appointments = loadAppointments();
    renderAppointmentsTable();
});

// Make functions globally available
window.openAddAppointmentModal = openAddAppointmentModal;
window.closeAppointmentModal = closeAppointmentModal;
window.editAppointment = editAppointment;
window.deleteAppointment = deleteAppointment;
window.saveAppointment = saveAppointment;
window.filterAppointments = filterAppointments;
window.exportAppointmentsToExcel = exportAppointmentsToExcel;
