// Sales Page
let salesSearchQuery = '';
let invoiceItems = [];
let invoiceSearchQuery = '';

function loadSales() {
    return DataStorage.getSales();
}

let salesData = loadSales();

function saveSales() {
    DataStorage.saveSales(salesData);
}

function renderSales() {
    const filteredSales = salesData.filter(
        sale => (sale.id || '').includes(salesSearchQuery) || (sale.customer || '').includes(salesSearchQuery)
    );
    
    const today = new Date().toISOString().split('T')[0];
    const todaySales = salesData.filter(s => s.date === today);
    const todayTotal = todaySales.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const monthSales = salesData.filter(s => s.date >= monthStart);
    const monthTotal = monthSales.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);
    const avgInvoice = salesData.length > 0 ? monthTotal / salesData.length : 0;
    
    return `
        <div class="space-y-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold">المبيعات والفواتير</h1>
                    <p class="text-muted-foreground mt-1">عرض وإدارة جميع الفواتير</p>
                </div>
                <div class="flex gap-3">
                    <button onclick="exportSalesToExcel()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors flex items-center gap-2">
                        <i data-lucide="download" class="w-4 h-4"></i>
                        تصدير إلى Excel
                    </button>
                    <button onclick="openAddInvoiceModal()" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                        <i data-lucide="plus" class="w-4 h-4"></i>
                        إضافة فاتورة جديدة
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">مبيعات اليوم</h3>
                        <i data-lucide="dollar-sign" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${todayTotal.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">اليوم</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">عدد الفواتير</h3>
                        <i data-lucide="file-text" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${salesData.length}</div>
                    <p class="text-xs text-muted-foreground mt-1">إجمالي الفواتير</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">متوسط الفاتورة</h3>
                        <i data-lucide="shopping-cart" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${avgInvoice.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">للفاتورة الواحدة</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">إجمالي الشهر</h3>
                        <i data-lucide="trending-up" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${monthTotal.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">هذا الشهر</p>
                </div>
            </div>

            <div class="bg-card border border-border rounded-lg">
                <div class="p-6 border-b border-border">
                    <div class="flex items-center justify-between">
                        <h2 class="text-lg font-semibold">قائمة الفواتير (${filteredSales.length})</h2>
                        <div class="relative w-72">
                            <i data-lucide="search" class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"></i>
                            <input 
                                type="search" 
                                placeholder="ابحث برقم الفاتورة أو العميل..." 
                                class="w-full pr-10 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                oninput="salesSearchQuery = this.value; document.getElementById('page-content').innerHTML = renderSales(); lucide.createIcons();"
                            />
                        </div>
                    </div>
                </div>
                <div class="p-6">
                    ${filteredSales.length === 0 ? `
                        <div class="text-center py-12 text-muted-foreground">
                            <i data-lucide="file-text" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                            <p>لا توجد فواتير</p>
                        </div>
                    ` : `
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead>
                                <tr class="border-b border-border">
                                    <th class="text-right p-3 text-sm font-medium">رقم الفاتورة</th>
                                    <th class="text-right p-3 text-sm font-medium">التاريخ والوقت</th>
                                    <th class="text-right p-3 text-sm font-medium">العميل</th>
                                    <th class="text-right p-3 text-sm font-medium">عدد الأصناف</th>
                                    <th class="text-right p-3 text-sm font-medium">المبلغ</th>
                                    <th class="text-right p-3 text-sm font-medium">طريقة الدفع</th>
                                    <th class="text-right p-3 text-sm font-medium">الحالة</th>
                                    <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filteredSales.map(sale => `
                                    <tr class="border-b border-border hover:bg-secondary/50">
                                        <td class="p-3 font-mono font-bold">#${sale.id}</td>
                                        <td class="p-3 text-muted-foreground">
                                            ${sale.date}
                                            <br />
                                            <span class="text-xs">${sale.time}</span>
                                        </td>
                                        <td class="p-3 font-medium">${sale.customer || 'عميل نقدي'}</td>
                                        <td class="p-3">${sale.items?.length || 0} أصناف</td>
                                        <td class="p-3 font-bold text-primary">${parseFloat(sale.total || 0).toFixed(2)} EGP</td>
                                        <td class="p-3">
                                            <span class="px-2 py-1 border rounded text-xs">${sale.payment || 'نقدي'}</span>
                                        </td>
                                        <td class="p-3">
                                            <span class="px-2 py-1 rounded text-xs ${sale.status === "مكتمل" ? 'bg-green-600 text-white' : 'bg-secondary text-secondary-foreground'}">${sale.status || 'مكتمل'}</span>
                                        </td>
                                        <td class="p-3">
                                            <div class="flex items-center justify-center gap-2">
                                                <button onclick="viewInvoice('${sale.id}')" class="p-2 hover:bg-secondary rounded">
                                                    <i data-lucide="eye" class="w-4 h-4"></i>
                                                </button>
                                                <button onclick="printInvoice('${sale.id}')" class="p-2 hover:bg-secondary rounded">
                                                    <i data-lucide="printer" class="w-4 h-4"></i>
                                                </button>
                                                <button onclick="deleteInvoice('${sale.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded">
                                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    `}
                </div>
            </div>
        </div>
        ${renderInvoiceModal()}
    `;
}

function renderInvoiceModal() {
    const products = DataStorage.getProducts();
    const filteredProducts = products.filter(p => 
        (p.name || '').includes(invoiceSearchQuery) || 
        (p.sku || '').includes(invoiceSearchQuery)
    );
    
    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15;
    const total = subtotal + tax;
    
    return `
        <div id="invoice-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div class="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6 border-b border-border flex items-center justify-between">
                    <h2 class="text-xl font-bold">إضافة فاتورة جديدة</h2>
                    <button onclick="closeInvoiceModal()" class="p-2 hover:bg-secondary rounded">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <div class="p-6 space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">اسم العميل (اختياري)</label>
                            <input type="text" id="invoice-customer" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">طريقة الدفع</label>
                            <select id="invoice-payment" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                <option value="نقدي">نقدي</option>
                                <option value="بطاقة">بطاقة</option>
                                <option value="تحويل">تحويل</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="space-y-2">
                        <label class="text-sm font-medium">البحث عن منتج</label>
                        <div class="relative">
                            <i data-lucide="search" class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"></i>
                            <input 
                                type="search" 
                                placeholder="ابحث عن منتج..."
                                oninput="invoiceSearchQuery = this.value; document.getElementById('page-content').innerHTML = renderSales(); lucide.createIcons();"
                                class="w-full pr-10 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                        </div>
                    </div>
                    
                    <div class="border rounded-lg p-4 max-h-48 overflow-y-auto">
                        <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
                            ${filteredProducts.map(product => `
                                <button 
                                    onclick="addItemToInvoice('${product.id}')"
                                    class="p-3 border rounded-lg hover:border-primary hover:bg-accent transition-colors text-right text-sm"
                                >
                                    <div class="font-medium">${product.name}</div>
                                    <div class="text-xs text-muted-foreground">${product.sku}</div>
                                    <div class="text-primary font-bold mt-1">${product.sellingPrice || 0} EGP</div>
                                    <div class="text-xs">المخزون: ${product.stock || 0}</div>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="border rounded-lg p-4">
                        <h3 class="font-semibold mb-3">عناصر الفاتورة</h3>
                        <div id="invoice-items-list" class="space-y-2">
                            ${invoiceItems.length === 0 ? '<p class="text-muted-foreground text-sm text-center py-4">لا توجد عناصر</p>' : invoiceItems.map((item, index) => `
                                <div class="flex items-center justify-between p-2 border rounded">
                                    <div class="flex-1">
                                        <div class="font-medium">${item.name}</div>
                                        <div class="text-sm text-muted-foreground">${item.price} EGP × ${item.quantity}</div>
                                    </div>
                                    <div class="font-bold">${(item.price * item.quantity).toFixed(2)} EGP</div>
                                    <button onclick="removeItemFromInvoice(${index})" class="p-1 text-destructive hover:bg-destructive/10 rounded">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                        <div class="mt-4 pt-4 border-t space-y-2">
                            <div class="flex justify-between">
                                <span>المجموع الفرعي:</span>
                                <span>${subtotal.toFixed(2)} EGP</span>
                            </div>
                            <div class="flex justify-between">
                                <span>ضريبة القيمة المضافة (15%):</span>
                                <span>${tax.toFixed(2)} EGP</span>
                            </div>
                            <div class="flex justify-between font-bold text-lg pt-2 border-t">
                                <span>الإجمالي:</span>
                                <span>${total.toFixed(2)} EGP</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex gap-3 pt-4">
                        <button onclick="saveInvoice()" class="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity">
                            حفظ الفاتورة
                        </button>
                        <button onclick="closeInvoiceModal()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors">
                            إلغاء
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function openAddInvoiceModal() {
    invoiceItems = [];
    invoiceSearchQuery = '';
    const modal = document.getElementById('invoice-modal');
    if (modal) modal.classList.remove('hidden');
    renderInvoiceProductsList();
    renderInvoiceItemsList();
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeInvoiceModal() {
    const modal = document.getElementById('invoice-modal');
    if (modal) modal.classList.add('hidden');
    invoiceItems = [];
    invoiceSearchQuery = '';
}

function addItemToInvoice(productId) {
    const products = DataStorage.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if ((product.stock || 0) <= 0) {
        alert('المنتج غير متوفر في المخزون');
        return;
    }
    
    const existing = invoiceItems.find(item => item.productId === productId);
    if (existing) {
        if (existing.quantity >= (product.stock || 0)) {
            alert('الكمية المتاحة في المخزون غير كافية');
            return;
        }
        existing.quantity += 1;
    } else {
        invoiceItems.push({
            productId: product.id,
            name: product.name,
            price: product.sellingPrice || 0,
            quantity: 1,
            sku: product.sku
        });
    }
    
    renderInvoiceItemsList();
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function removeItemFromInvoice(index) {
    invoiceItems.splice(index, 1);
    renderInvoiceItemsList();
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function saveInvoice() {
    if (invoiceItems.length === 0) {
        alert('يرجى إضافة منتجات إلى الفاتورة');
        return;
    }
    
    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15;
    const total = subtotal + tax;
    
    const now = new Date();
    const invoice = {
        id: 'INV-' + Date.now(),
        date: now.toISOString().split('T')[0],
        time: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        customer: document.getElementById('invoice-customer').value || 'عميل نقدي',
        payment: document.getElementById('invoice-payment').value || 'نقدي',
        status: 'مكتمل',
        items: invoiceItems,
        subtotal: subtotal,
        tax: tax,
        total: total
    };
    
    // Update product stock
    const products = DataStorage.getProducts();
    invoiceItems.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            product.stock = (product.stock || 0) - item.quantity;
        }
    });
    DataStorage.saveProducts(products);
    
    salesData.push(invoice);
    saveSales();

    // Add linked purchases records to purchases management
    const purchases = DataStorage.getPurchases();
    invoiceItems.forEach(item => {
        purchases.push({
            id: 'PUR-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            date: now.toISOString().split('T')[0],
            supplier: 'عملية شراء جديدة',
            items: [{
                productId: item.productId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                sku: item.sku
            }],
            total: item.price * item.quantity,
            status: 'مستلم',
            type: 'بيع'
        });
    });
    DataStorage.savePurchases(purchases);
    
    closeInvoiceModal();
    renderSalesTable();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    alert('تم حفظ الفاتورة بنجاح');
}

function filterInvoiceProducts() {
    invoiceSearchQuery = document.getElementById('invoice-product-search')?.value || '';
    renderInvoiceProductsList();
}

function renderInvoiceProductsList() {
    const container = document.getElementById('invoice-products-list');
    if (!container) return;
    const products = DataStorage.getProducts();
    const filteredProducts = products.filter(
        p => (p.name || '').includes(invoiceSearchQuery) || (p.sku || '').includes(invoiceSearchQuery)
    );
    container.innerHTML = filteredProducts.map(product => `
        <button 
            onclick="addItemToInvoice('${product.id}')"
            class="p-3 border rounded-lg hover:border-primary hover:bg-accent transition-colors text-right text-sm"
        >
            <div class="font-medium">${product.name}</div>
            <div class="text-xs text-muted-foreground">${product.sku || ''}</div>
            <div class="text-primary font-bold mt-1">${product.sellingPrice || 0} EGP</div>
            <div class="text-xs">المخزون: ${product.stock || 0}</div>
        </button>
    `).join('');
}

function renderInvoiceItemsList() {
    const listContainer = document.getElementById('invoice-items-list');
    const summaryContainer = document.getElementById('invoice-summary');
    if (!listContainer || !summaryContainer) return;

    if (invoiceItems.length === 0) {
        listContainer.innerHTML = '<p class="text-muted-foreground text-sm text-center py-4">لا توجد عناصر</p>';
    } else {
        listContainer.innerHTML = invoiceItems.map((item, index) => `
            <div class="flex items-center justify-between p-2 border rounded">
                <div class="flex-1">
                    <div class="font-medium">${item.name}</div>
                    <div class="text-sm text-muted-foreground">${item.price} EGP × ${item.quantity}</div>
                </div>
                <div class="font-bold">${(item.price * item.quantity).toFixed(2)} EGP</div>
                <button onclick="removeItemFromInvoice(${index})" class="p-1 text-destructive hover:bg-destructive/10 rounded">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        `).join('');
    }

    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15;
    const total = subtotal + tax;
    summaryContainer.innerHTML = `
        <div class="flex justify-between">
            <span>المجموع الفرعي:</span>
            <span>${subtotal.toFixed(2)} EGP</span>
        </div>
        <div class="flex justify-between">
            <span>ضريبة القيمة المضافة (15%):</span>
            <span>${tax.toFixed(2)} EGP</span>
        </div>
        <div class="flex justify-between font-bold text-lg pt-2 border-t">
            <span>الإجمالي:</span>
            <span>${total.toFixed(2)} EGP</span>
        </div>
    `;
}

function viewInvoice(id) {
    const invoice = salesData.find(s => s.id === id);
    if (!invoice) return;
    
    printInvoice(id, false);
}

function printInvoice(id, doPrint = true) {
    const invoice = salesData.find(s => s.id === id);
    if (!invoice) return;
    
    const invoiceContent = generateInvoiceHTML(invoice);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceContent);
    printWindow.document.close();
    if (doPrint) {
        printWindow.onload = function() {
            printWindow.print();
        };
    }
}

function deleteInvoice(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) return;

    const invoice = salesData.find(s => s.id === id);
    if (!invoice) return;

    const products = DataStorage.getProducts();
    (invoice.items || []).forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            product.stock = (product.stock || 0) + (parseInt(item.quantity, 10) || 0);
        }
    });
    DataStorage.saveProducts(products);

    salesData = salesData.filter(s => s.id !== id);
    saveSales();
    renderSalesTable();
}

function generateInvoiceHTML(invoice) {
    const facebookQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://www.facebook.com/profile.php?id=100064274194394')}`;
    const telegramQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://t.me/+rhqLMzp7KvRkY2Jk')}`;
    
    return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>فاتورة - سنتر الجعلي</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Cairo', 'Arial', sans-serif; padding: 20px; direction: rtl; }
        .invoice-container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 20px; }
        .header h1 { font-size: 28px; margin-bottom: 10px; }
        .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { padding: 10px; text-align: right; border-bottom: 1px solid #ddd; }
        th { background-color: #f5f5f5; font-weight: bold; }
        .total-section { margin-top: 20px; text-align: left; }
        .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #000; text-align: center; }
        .qr-codes { display: flex; justify-content: center; gap: 30px; margin: 20px 0; }
        .qr-code-item { text-align: center; }
        .qr-code-item img { width: 150px; height: 150px; border: 1px solid #ddd; }
        @media print { body { padding: 0; } .invoice-container { padding: 20px; } }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <h1>سنتر الجعلي</h1>
            <p>فاتورة مبيعات</p>
        </div>
        <div class="invoice-info">
            <div>
                <p><strong>رقم الفاتورة:</strong> ${invoice.id}</p>
                <p><strong>التاريخ:</strong> ${invoice.date}</p>
                <p><strong>الوقت:</strong> ${invoice.time}</p>
            </div>
            <div>
                <p><strong>العميل:</strong> ${invoice.customer}</p>
            </div>
        </div>
        <table>
            <thead>
                <tr>
                    <th>المنتج</th>
                    <th>الكمية</th>
                    <th>السعر</th>
                    <th>المجموع</th>
                </tr>
            </thead>
            <tbody>
                ${invoice.items.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${item.price.toFixed(2)} EGP</td>
                        <td>${(item.price * item.quantity).toFixed(2)} EGP</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div class="total-section">
            <div class="total-row">
                <span>المجموع الفرعي:</span>
                <span>${invoice.subtotal.toFixed(2)} EGP</span>
            </div>
            <div class="total-row">
                <span>ضريبة القيمة المضافة (15%):</span>
                <span>${invoice.tax.toFixed(2)} EGP</span>
            </div>
            <div class="total-row" style="font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px;">
                <span>الإجمالي:</span>
                <span>${invoice.total.toFixed(2)} EGP</span>
            </div>
        </div>
        <div class="footer">
            <div style="margin-bottom: 15px;">
                <h3 style="margin-bottom: 15px; font-size: 18px;">عنواننا هو:</h3>
                <p>المحله الكبرى</p>
                <p>العباسي الجديد</p>
                <p>أمام سوق الجمله للخضار مباشرة</p>
                <p>أمام سنتر ابو احمد مباشرة</p>
                <p style="font-weight: bold; margin-top: 10px;">سنتر الجعلي</p>
            </div>
            <div style="margin-bottom: 15px;">
                <p><strong>01222992292</strong></p>
                <p><strong>01095993537</strong></p>
            </div>
            <div class="qr-codes">
                <div class="qr-code-item">
                    <p style="margin-bottom: 10px; font-weight: bold;">صفحة الفيسبوك:</p>
                    <img src="${facebookQR}" alt="Facebook QR Code" />
                </div>
                <div class="qr-code-item">
                    <p style="margin-bottom: 10px; font-weight: bold;">صفحة التليجرام:</p>
                    <img src="${telegramQR}" alt="Telegram QR Code" />
                </div>
            </div>
        </div>
    </div>
</body>
</html>
    `;
}

function exportSalesToExcel() {
    if (salesData.length === 0) {
        alert('لا توجد فواتير للتصدير');
        return;
    }
    
    const headers = ['رقم الفاتورة', 'التاريخ', 'الوقت', 'العميل', 'عدد الأصناف', 'المجموع الفرعي', 'الضريبة', 'الإجمالي', 'طريقة الدفع', 'الحالة'];
    const data = salesData.map(s => ({
        'رقم الفاتورة': s.id,
        'التاريخ': s.date,
        'الوقت': s.time,
        'العميل': s.customer || 'عميل نقدي',
        'عدد الأصناف': s.items?.length || 0,
        'المجموع الفرعي': s.subtotal || 0,
        'الضريبة': s.tax || 0,
        'الإجمالي': s.total || 0,
        'طريقة الدفع': s.payment || 'نقدي',
        'الحالة': s.status || 'مكتمل'
    }));
    
    DataStorage.exportToCSV(data, `الفواتير_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

function filterSales() {
    salesSearchQuery = document.getElementById('sales-search')?.value || '';
    renderSalesTable();
}

function renderSalesTable() {
    salesData = loadSales();
    const orderedSales = [...salesData].sort((a, b) => {
        const aDateTime = `${a.date || ''} ${a.time || ''}`.trim();
        const bDateTime = `${b.date || ''} ${b.time || ''}`.trim();
        return bDateTime.localeCompare(aDateTime);
    });
    const filteredSales = orderedSales.filter(
        sale => (sale.id || '').includes(salesSearchQuery) || (sale.customer || '').includes(salesSearchQuery)
    );

    const today = new Date().toISOString().split('T')[0];
    const todaySales = salesData.filter(s => s.date === today);
    const todayTotal = todaySales.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const monthSales = salesData.filter(s => s.date >= monthStart);
    const monthTotal = monthSales.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);
    const avgInvoice = salesData.length > 0 ? monthTotal / salesData.length : 0;

    const todayEl = document.getElementById('today-sales');
    const totalInvoicesEl = document.getElementById('total-invoices');
    const avgEl = document.getElementById('avg-invoice');
    const monthEl = document.getElementById('month-total');
    const countEl = document.getElementById('sales-count');
    const container = document.getElementById('sales-table-container');

    if (todayEl) todayEl.textContent = `${todayTotal.toFixed(2)} EGP`;
    if (totalInvoicesEl) totalInvoicesEl.textContent = String(salesData.length);
    if (avgEl) avgEl.textContent = `${avgInvoice.toFixed(2)} EGP`;
    if (monthEl) monthEl.textContent = `${monthTotal.toFixed(2)} EGP`;
    if (countEl) countEl.textContent = String(filteredSales.length);
    if (!container) return;

    if (filteredSales.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="file-text" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد فواتير</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-right p-3 text-sm font-medium">رقم الفاتورة</th>
                            <th class="text-right p-3 text-sm font-medium">التاريخ والوقت</th>
                            <th class="text-right p-3 text-sm font-medium">العميل</th>
                            <th class="text-right p-3 text-sm font-medium">عدد الأصناف</th>
                            <th class="text-right p-3 text-sm font-medium">المبلغ</th>
                            <th class="text-right p-3 text-sm font-medium">طريقة الدفع</th>
                            <th class="text-right p-3 text-sm font-medium">الحالة</th>
                            <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredSales.map((sale, index) => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-mono font-bold">${index + 1}</td>
                                <td class="p-3 text-muted-foreground">${sale.date}<br /><span class="text-xs">${sale.time || ''}</span></td>
                                <td class="p-3 font-medium">${sale.customer || 'عميل نقدي'}</td>
                                <td class="p-3">${sale.items?.length || 0} أصناف</td>
                                <td class="p-3 font-bold text-primary">${parseFloat(sale.total || 0).toFixed(2)} EGP</td>
                                <td class="p-3"><span class="px-2 py-1 border rounded text-xs">${sale.payment || 'نقدي'}</span></td>
                                <td class="p-3"><span class="px-2 py-1 rounded text-xs ${sale.status === 'مكتمل' ? 'bg-green-600 text-white' : 'bg-secondary text-secondary-foreground'}">${sale.status || 'مكتمل'}</span></td>
                                <td class="p-3">
                                    <div class="flex items-center justify-center gap-2">
                                        <button onclick="viewInvoice('${sale.id}')" class="p-2 hover:bg-secondary rounded">
                                            <i data-lucide="eye" class="w-4 h-4"></i>
                                        </button>
                                        <button onclick="printInvoice('${sale.id}')" class="p-2 hover:bg-secondary rounded">
                                            <i data-lucide="printer" class="w-4 h-4"></i>
                                        </button>
                                        <button onclick="deleteInvoice('${sale.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded">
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

// Make functions globally available
window.openAddInvoiceModal = openAddInvoiceModal;
window.closeInvoiceModal = closeInvoiceModal;
window.addItemToInvoice = addItemToInvoice;
window.removeItemFromInvoice = removeItemFromInvoice;
window.saveInvoice = saveInvoice;
window.viewInvoice = viewInvoice;
window.printInvoice = printInvoice;
window.deleteInvoice = deleteInvoice;
window.exportSalesToExcel = exportSalesToExcel;
window.filterSales = filterSales;
window.filterInvoiceProducts = filterInvoiceProducts;

document.addEventListener('DOMContentLoaded', () => {
    renderSalesTable();
});
