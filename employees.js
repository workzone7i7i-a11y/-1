// Employees Page - Updated for HTML pages
let employeesSearchQuery = '';
let editingEmployeeId = null;

function loadEmployees() {
    return DataStorage.getEmployees();
}

let employees = loadEmployees();

function saveEmployees() {
    DataStorage.saveEmployees(employees);
}

function renderEmployeesTable() {
    const filteredEmployees = employees.filter(
        emp => (emp.name || '').includes(employeesSearchQuery) || 
               (emp.role || '').includes(employeesSearchQuery) || 
               (emp.phone || '').includes(employeesSearchQuery)
    );
    
    const activeEmployees = employees.filter(e => e.status === "نشط").length;
    
    // Update stats
    const totalEl = document.getElementById('total-employees');
    const activeEl = document.getElementById('active-employees');
    const salaryEl = document.getElementById('total-salary');
    const countEl = document.getElementById('employees-count');
    
    if (totalEl) totalEl.textContent = employees.length;
    if (activeEl) activeEl.textContent = activeEmployees;
    if (salaryEl) salaryEl.textContent = employees.reduce((sum, e) => sum + (parseFloat(e.salary) || 0), 0).toFixed(2) + ' EGP';
    if (countEl) countEl.textContent = filteredEmployees.length;
    
    const container = document.getElementById('employees-table-container');
    if (!container) return;
    
    if (filteredEmployees.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="users" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد موظفين</p>
                <p class="text-sm mt-1">اضغط على "إضافة موظف" لإضافة موظف جديد</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-right p-3 text-sm font-medium">الاسم</th>
                            <th class="text-right p-3 text-sm font-medium">الوظيفة</th>
                            <th class="text-right p-3 text-sm font-medium">السن</th>
                            <th class="text-right p-3 text-sm font-medium">الهاتف</th>
                            <th class="text-right p-3 text-sm font-medium">المواعيد</th>
                            <th class="text-right p-3 text-sm font-medium">الحالة</th>
                            <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredEmployees.map(emp => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-medium">${emp.name || ''}</td>
                                <td class="p-3">${emp.role || ''}</td>
                                <td class="p-3">${emp.age || '-'}</td>
                                <td class="p-3">${emp.phone || '-'}</td>
                                <td class="p-3 text-sm text-muted-foreground">${emp.schedule || '-'}</td>
                                <td class="p-3">
                                    <span class="px-2 py-1 rounded text-xs ${emp.status === 'نشط' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}">
                                        ${emp.status || 'غير نشط'}
                                    </span>
                                </td>
                                <td class="p-3">
                                    <div class="flex items-center justify-center gap-2">
                                        <button onclick="editEmployee('${emp.id}')" class="p-2 hover:bg-secondary rounded">
                                            <i data-lucide="edit" class="w-4 h-4"></i>
                                        </button>
                                        <button onclick="deleteEmployee('${emp.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded">
                                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function filterEmployees() {
    employeesSearchQuery = document.getElementById('employees-search').value;
    renderEmployeesTable();
}

function openAddEmployeeModal() {
    editingEmployeeId = null;
    document.getElementById('employee-modal-title').textContent = 'إضافة موظف جديد';
    document.getElementById('employee-form').reset();
    document.getElementById('employee-status').value = 'نشط';
    document.getElementById('employee-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Focus on first input
    setTimeout(() => {
        const nameInput = document.getElementById('employee-name');
        if (nameInput) nameInput.focus();
    }, 100);
}

function closeEmployeeModal() {
    document.getElementById('employee-modal').classList.add('hidden');
    editingEmployeeId = null;
}

function editEmployee(id) {
    editingEmployeeId = id;
    const employee = employees.find(e => e.id === id);
    if (!employee) return;
    
    document.getElementById('employee-modal-title').textContent = 'تعديل موظف';
    document.getElementById('employee-name').value = employee.name || '';
    document.getElementById('employee-role').value = employee.role || '';
    document.getElementById('employee-phone').value = employee.phone || '';
    document.getElementById('employee-email').value = employee.email || '';
    document.getElementById('employee-age').value = employee.age || '';
    document.getElementById('employee-schedule').value = employee.schedule || '';
    document.getElementById('employee-salary').value = employee.salary || '';
    document.getElementById('employee-status').value = employee.status || 'نشط';
    document.getElementById('employee-permissions').value = employee.permissions || '';
    
    document.getElementById('employee-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function deleteEmployee(id) {
    if (confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
        employees = employees.filter(e => e.id !== id);
        saveEmployees();
        renderEmployeesTable();
    }
}

function saveEmployee(event) {
    event.preventDefault();
    
    const employeeData = {
        id: editingEmployeeId || DataStorage.generateId('EMP'),
        name: document.getElementById('employee-name').value,
        role: document.getElementById('employee-role').value,
        phone: document.getElementById('employee-phone').value,
        email: document.getElementById('employee-email').value,
        age: parseInt(document.getElementById('employee-age').value) || null,
        schedule: document.getElementById('employee-schedule').value,
        salary: parseFloat(document.getElementById('employee-salary').value) || 0,
        status: document.getElementById('employee-status').value,
        permissions: document.getElementById('employee-permissions').value,
        joinDate: editingEmployeeId ? employees.find(e => e.id === editingEmployeeId)?.joinDate : new Date().toISOString().split('T')[0]
    };
    
    if (editingEmployeeId) {
        const index = employees.findIndex(e => e.id === editingEmployeeId);
        if (index !== -1) {
            employees[index] = { ...employees[index], ...employeeData };
        }
        alert('تم تحديث الموظف بنجاح!');
    } else {
        employees.push(employeeData);
        alert('تم إضافة الموظف بنجاح!');
    }
    
    saveEmployees();
    closeEmployeeModal();
    renderEmployeesTable();
}

function exportEmployeesToExcel() {
    if (employees.length === 0) {
        alert('لا توجد موظفين للتصدير');
        return;
    }
    
    const headers = ['الاسم', 'الوظيفة', 'السن', 'الهاتف', 'البريد الإلكتروني', 'المواعيد', 'الراتب', 'الحالة', 'الصلاحيات'];
    const data = employees.map(e => ({
        'الاسم': e.name || '',
        'الوظيفة': e.role || '',
        'السن': e.age || '',
        'الهاتف': e.phone || '',
        'البريد الإلكتروني': e.email || '',
        'المواعيد': e.schedule || '',
        'الراتب': e.salary || 0,
        'الحالة': e.status || '',
        'الصلاحيات': e.permissions || ''
    }));
    
    DataStorage.exportToCSV(data, `الموظفين_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    employees = loadEmployees();
    renderEmployeesTable();
});

// Make functions globally available
window.openAddEmployeeModal = openAddEmployeeModal;
window.closeEmployeeModal = closeEmployeeModal;
window.editEmployee = editEmployee;
window.deleteEmployee = deleteEmployee;
window.saveEmployee = saveEmployee;
window.filterEmployees = filterEmployees;
window.exportEmployeesToExcel = exportEmployeesToExcel;
