// Settings Page - Updated for HTML pages
let settingsActiveTab = 'store';

function loadSettings() {
    const saved = localStorage.getItem('storeSettings');
    if (saved) {
        return JSON.parse(saved);
    }
    return {
        storeName: 'سنتر الجعلي',
        ownerName: 'أحمد سامي الجعلي (أبو رحمة)',
        currency: 'EGP',
        phone: '01222992292',
        phone2: '01095993537',
        email: 'info@store.com',
        taxId: '',
        address: 'المحله الكبرى - العباسي الجديد - أمام سوق الجمله للخضار مباشرة - أمام سنتر ابو احمد مباشرة',
        enableTax: false,
        taxRate: 0,
        lowStockNotification: true,
        dailySalesNotification: true,
        returnsNotification: false,
        appointmentsNotification: true,
        autoBackup: true,
        lastBackup: null
    };
}

function saveSettings(settings) {
    localStorage.setItem('storeSettings', JSON.stringify(settings));
}

let settings = loadSettings();

function renderSettingsContent() {
    const container = document.getElementById('settings-content');
    if (!container) return;
    
    if (settingsActiveTab === 'store') {
        container.innerHTML = `
            <div class="space-y-4">
                <div class="bg-card border border-border rounded-lg">
                    <div class="p-6 border-b border-border">
                        <h2 class="text-lg font-semibold flex items-center gap-2">
                            <i data-lucide="store" class="w-5 h-5"></i>
                            معلومات المتجر
                        </h2>
                        <p class="text-sm text-muted-foreground mt-1">تحديث معلومات المتجر الأساسية</p>
                    </div>
                    <form id="store-settings-form" onsubmit="saveStoreSettings(event)" class="p-6 space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="space-y-2">
                                <label class="text-sm font-medium">اسم المتجر *</label>
                                <input type="text" id="store-name" required value="${settings.storeName || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">اسم المالك *</label>
                                <input type="text" id="owner-name" required value="${settings.ownerName || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">العملة</label>
                                <input type="text" id="currency" value="${settings.currency || 'EGP'}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">رقم الهاتف الأول</label>
                                <input type="text" id="phone" value="${settings.phone || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">رقم الهاتف الثاني</label>
                                <input type="text" id="phone2" value="${settings.phone2 || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">البريد الإلكتروني</label>
                                <input type="email" id="email" value="${settings.email || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-medium">الرقم الضريبي</label>
                                <input type="text" id="tax-id" value="${settings.taxId || ''}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">العنوان</label>
                            <textarea id="address" rows="3" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">${settings.address || ''}</textarea>
                        </div>
                        <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                            <i data-lucide="save" class="w-4 h-4"></i>
                            حفظ التغييرات
                        </button>
                    </form>
                </div>

                <div class="bg-card border border-border rounded-lg">
                    <div class="p-6 border-b border-border">
                        <h2 class="text-lg font-semibold">إعدادات الضريبة</h2>
                        <p class="text-sm text-muted-foreground mt-1">تكوين ضريبة القيمة المضافة</p>
                    </div>
                    <form id="tax-settings-form" onsubmit="saveTaxSettings(event)" class="p-6 space-y-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <label class="text-sm font-medium">تفعيل ضريبة القيمة المضافة</label>
                                <p class="text-sm text-muted-foreground">إضافة ضريبة على المبيعات</p>
                            </div>
                            <input type="checkbox" id="enable-tax" ${settings.enableTax ? 'checked' : ''} class="w-4 h-4" />
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">نسبة الضريبة (%)</label>
                            <input type="number" id="tax-rate" min="0" max="100" value="${settings.taxRate || 0}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                            <i data-lucide="save" class="w-4 h-4"></i>
                            حفظ الإعدادات
                        </button>
                    </form>
                </div>
            </div>
        `;
    } else if (settingsActiveTab === 'notifications') {
        container.innerHTML = `
            <div class="bg-card border border-border rounded-lg">
                <div class="p-6 border-b border-border">
                    <h2 class="text-lg font-semibold flex items-center gap-2">
                        <i data-lucide="bell" class="w-5 h-5"></i>
                        إعدادات الإشعارات
                    </h2>
                    <p class="text-sm text-muted-foreground mt-1">اختر الإشعارات التي تريد تلقيها</p>
                </div>
                <form id="notifications-form" onsubmit="saveNotificationsSettings(event)" class="p-6 space-y-4">
                    <div class="flex items-center justify-between py-3 border-b">
                        <div>
                            <label class="text-sm font-medium">إشعارات المخزون المنخفض</label>
                            <p class="text-sm text-muted-foreground">تنبيه عند انخفاض المخزون</p>
                        </div>
                        <input type="checkbox" id="low-stock-notification" ${settings.lowStockNotification ? 'checked' : ''} class="w-4 h-4" />
                    </div>
                    <div class="flex items-center justify-between py-3 border-b">
                        <div>
                            <label class="text-sm font-medium">إشعارات المبيعات اليومية</label>
                            <p class="text-sm text-muted-foreground">تقرير يومي بالمبيعات</p>
                        </div>
                        <input type="checkbox" id="daily-sales-notification" ${settings.dailySalesNotification ? 'checked' : ''} class="w-4 h-4" />
                    </div>
                    <div class="flex items-center justify-between py-3 border-b">
                        <div>
                            <label class="text-sm font-medium">إشعارات المرتجعات</label>
                            <p class="text-sm text-muted-foreground">تنبيه عند حدوث عملية إرجاع</p>
                        </div>
                        <input type="checkbox" id="returns-notification" ${settings.returnsNotification ? 'checked' : ''} class="w-4 h-4" />
                    </div>
                    <div class="flex items-center justify-between py-3">
                        <div>
                            <label class="text-sm font-medium">إشعارات المواعيد</label>
                            <p class="text-sm text-muted-foreground">تذكير بالمواعيد القادمة</p>
                        </div>
                        <input type="checkbox" id="appointments-notification" ${settings.appointmentsNotification ? 'checked' : ''} class="w-4 h-4" />
                    </div>
                    <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                        <i data-lucide="save" class="w-4 h-4"></i>
                        حفظ الإعدادات
                    </button>
                </form>
            </div>
        `;
    } else if (settingsActiveTab === 'security') {
        container.innerHTML = `
            <div class="space-y-4">
                <div class="bg-card border border-border rounded-lg">
                    <div class="p-6 border-b border-border">
                        <h2 class="text-lg font-semibold flex items-center gap-2">
                            <i data-lucide="shield" class="w-5 h-5"></i>
                            الأمان وكلمة المرور
                        </h2>
                        <p class="text-sm text-muted-foreground mt-1">تحديث معلومات الأمان</p>
                    </div>
                    <form id="security-form" onsubmit="changePassword(event)" class="p-6 space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">كلمة المرور الحالية</label>
                            <input type="password" id="current-password" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">كلمة المرور الجديدة</label>
                            <input type="password" id="new-password" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">تأكيد كلمة المرور</label>
                            <input type="password" id="confirm-password" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                            <i data-lucide="save" class="w-4 h-4"></i>
                            تغيير كلمة المرور
                        </button>
                    </form>
                </div>

                <div class="bg-card border border-border rounded-lg">
                    <div class="p-6 border-b border-border">
                        <h2 class="text-lg font-semibold">الصلاحيات</h2>
                        <p class="text-sm text-muted-foreground mt-1">إدارة صلاحيات المستخدمين</p>
                    </div>
                    <div class="p-6 space-y-4">
                        <div class="flex items-center justify-between py-3 border-b">
                            <div>
                                <label class="text-sm font-medium">السماح بحذف الفواتير</label>
                                <p class="text-sm text-muted-foreground">للمديرين فقط</p>
                            </div>
                            <input type="checkbox" class="w-4 h-4" />
                        </div>
                        <div class="flex items-center justify-between py-3">
                            <div>
                                <label class="text-sm font-medium">السماح بتعديل الأسعار</label>
                                <p class="text-sm text-muted-foreground">للمديرين والمشرفين</p>
                            </div>
                            <input type="checkbox" checked class="w-4 h-4" />
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else if (settingsActiveTab === 'backup') {
        const lastBackupText = settings.lastBackup 
            ? new Date(settings.lastBackup).toLocaleString('ar-EG')
            : 'لم يتم إنشاء نسخة احتياطية بعد';
            
        container.innerHTML = `
            <div class="bg-card border border-border rounded-lg">
                <div class="p-6 border-b border-border">
                    <h2 class="text-lg font-semibold flex items-center gap-2">
                        <i data-lucide="database" class="w-5 h-5"></i>
                        النسخ الاحتياطي
                    </h2>
                    <p class="text-sm text-muted-foreground mt-1">حماية بياناتك بنسخ احتياطية منتظمة</p>
                </div>
                <div class="p-6 space-y-4">
                    <div class="flex items-center justify-between py-3 border-b">
                        <div>
                            <label class="text-sm font-medium">النسخ الاحتياطي التلقائي</label>
                            <p class="text-sm text-muted-foreground">نسخ احتياطي يومي في 12 منتصف الليل</p>
                        </div>
                        <input type="checkbox" id="auto-backup" ${settings.autoBackup ? 'checked' : ''} onchange="toggleAutoBackup(this.checked)" class="w-4 h-4" />
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium">آخر نسخة احتياطية</label>
                        <p class="text-sm text-muted-foreground">${lastBackupText}</p>
                    </div>
                    <div class="flex gap-3">
                        <button onclick="createBackup()" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                            <i data-lucide="download" class="w-4 h-4"></i>
                            إنشاء نسخة احتياطية الآن
                        </button>
                        <button onclick="restoreBackup()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors flex items-center gap-2">
                            <i data-lucide="upload" class="w-4 h-4"></i>
                            استعادة من نسخة احتياطية
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function setSettingsTab(tab) {
    settingsActiveTab = tab;
    renderSettingsContent();
}

function saveStoreSettings(event) {
    event.preventDefault();
    settings.storeName = document.getElementById('store-name').value;
    settings.ownerName = document.getElementById('owner-name').value;
    settings.currency = document.getElementById('currency').value;
    settings.phone = document.getElementById('phone').value;
    settings.phone2 = document.getElementById('phone2').value;
    settings.email = document.getElementById('email').value;
    settings.taxId = document.getElementById('tax-id').value;
    settings.address = document.getElementById('address').value;
    saveSettings(settings);
    alert('تم حفظ معلومات المتجر بنجاح!');
}

function saveTaxSettings(event) {
    event.preventDefault();
    settings.enableTax = document.getElementById('enable-tax').checked;
    settings.taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
    saveSettings(settings);
    alert('تم حفظ إعدادات الضريبة بنجاح!');
}

function saveNotificationsSettings(event) {
    event.preventDefault();
    settings.lowStockNotification = document.getElementById('low-stock-notification').checked;
    settings.dailySalesNotification = document.getElementById('daily-sales-notification').checked;
    settings.returnsNotification = document.getElementById('returns-notification').checked;
    settings.appointmentsNotification = document.getElementById('appointments-notification').checked;
    saveSettings(settings);
    alert('تم حفظ إعدادات الإشعارات بنجاح!');
}

function changePassword(event) {
    event.preventDefault();
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('يرجى ملء جميع الحقول');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('كلمة المرور الجديدة وتأكيدها غير متطابقين');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }
    
    // Save password (in real app, this would be encrypted)
    localStorage.setItem('userPassword', newPassword);
    alert('تم تغيير كلمة المرور بنجاح!');
    document.getElementById('security-form').reset();
}

function toggleAutoBackup(enabled) {
    settings.autoBackup = enabled;
    saveSettings(settings);
}

function createBackup() {
    const backup = {
        date: new Date().toISOString(),
        products: DataStorage.getProducts(),
        sales: DataStorage.getSales(),
        returns: DataStorage.getReturns(),
        appointments: DataStorage.getAppointments(),
        employees: DataStorage.getEmployees(),
        purchases: DataStorage.getPurchases(),
        settings: settings
    };
    
    const backupJson = JSON.stringify(backup, null, 2);
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    settings.lastBackup = new Date().toISOString();
    saveSettings(settings);
    alert('تم إنشاء النسخة الاحتياطية بنجاح!');
    renderSettingsContent();
}

function restoreBackup() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const backup = JSON.parse(event.target.result);
                
                if (confirm('هل أنت متأكد من استعادة النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية.')) {
                    if (backup.products) DataStorage.saveProducts(backup.products);
                    if (backup.sales) DataStorage.saveSales(backup.sales);
                    if (backup.returns) DataStorage.saveReturns(backup.returns);
                    if (backup.appointments) DataStorage.saveAppointments(backup.appointments);
                    if (backup.employees) DataStorage.saveEmployees(backup.employees);
                    if (backup.purchases) DataStorage.savePurchases(backup.purchases);
                    if (backup.settings) {
                        settings = { ...settings, ...backup.settings };
                        saveSettings(settings);
                    }
                    
                    alert('تم استعادة النسخة الاحتياطية بنجاح! يرجى إعادة تحميل الصفحة.');
                    window.location.reload();
                }
            } catch (error) {
                alert('خطأ في قراءة ملف النسخة الاحتياطية');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    settings = loadSettings();
    renderSettingsContent();
});

// Make functions globally available
window.setSettingsTab = setSettingsTab;
window.saveStoreSettings = saveStoreSettings;
window.saveTaxSettings = saveTaxSettings;
window.saveNotificationsSettings = saveNotificationsSettings;
window.changePassword = changePassword;
window.toggleAutoBackup = toggleAutoBackup;
window.createBackup = createBackup;
window.restoreBackup = restoreBackup;
