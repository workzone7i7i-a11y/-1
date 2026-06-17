// Returns Page - Updated for HTML pages
let returnsSearchQuery = '';
let returnCounter = 1;

function loadReturns() {
    return DataStorage.getReturns();
}

let returnsData = loadReturns();

function saveReturns() {
    DataStorage.saveReturns(returnsData);
}

function generateReturnId() {
    const maxId = returnsData.reduce((max, ret) => {
        const num = parseInt(ret.id?.replace('RET-', '') || '0');
        return num > max ? num : max;
    }, 0);
    return 'RET-' + String(maxId + 1).padStart(4, '0');
}

function renderReturnsTable() {
    const filteredReturns = returnsData.filter(
        ret => (ret.id || '').includes(returnsSearchQuery) || 
               (ret.invoiceId || '').includes(returnsSearchQuery) || 
               (ret.customer || '').includes(returnsSearchQuery) ||
               (ret.product || '').includes(returnsSearchQuery)
    );
    
    const totalReturnsCount = returnsData.length;
    const totalReturnsValue = returnsData.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
    const sales = DataStorage.getSales();
    const totalSalesCount = sales.length;
    const returnRate = totalSalesCount > 0 ? ((totalReturnsCount / totalSalesCount) * 100).toFixed(1) : 0;
    
    // Update stats
    const totalReturnsEl = document.getElementById('total-returns');
    const returnsValueEl = document.getElementById('returns-value');
    const returnRateEl = document.getElementById('return-rate');
    const returnsCountEl = document.getElementById('returns-count');
    
    if (totalReturnsEl) totalReturnsEl.textContent = totalReturnsCount;
    if (returnsValueEl) returnsValueEl.textContent = totalReturnsValue.toFixed(2) + ' EGP';
    if (returnRateEl) returnRateEl.textContent = returnRate + '%';
    if (returnsCountEl) returnsCountEl.textContent = filteredReturns.length;
    
    const container = document.getElementById('returns-table-container');
    if (!container) return;
    
    if (filteredReturns.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="rotate-ccw" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد مرتجعات</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-right p-3 text-sm font-medium">رقم المرتجع</th>
                            <th class="text-right p-3 text-sm font-medium">رقم الفاتورة</th>
                            <th class="text-right p-3 text-sm font-medium">التاريخ</th>
                            <th class="text-right p-3 text-sm font-medium">العميل</th>
                            <th class="text-right p-3 text-sm font-medium">المنتج</th>
                            <th class="text-right p-3 text-sm font-medium">الكمية</th>
                            <th class="text-right p-3 text-sm font-medium">المبلغ</th>
                            <th class="text-right p-3 text-sm font-medium">السبب</th>
                            <th class="text-right p-3 text-sm font-medium">الحالة</th>
                            <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredReturns.map(ret => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-mono font-bold">${ret.id}</td>
                                <td class="p-3 font-mono">#${ret.invoiceId}</td>
                                <td class="p-3 text-muted-foreground">${ret.date}</td>
                                <td class="p-3 font-medium">${ret.customer || ''}</td>
                                <td class="p-3">${ret.product || ''}</td>
                                <td class="p-3">${ret.quantity || 0}</td>
                                <td class="p-3 font-bold text-destructive">${parseFloat(ret.amount || 0).toFixed(2)} EGP</td>
                                <td class="p-3 text-muted-foreground text-sm">${ret.reason || ''}</td>
                                <td class="p-3">
                                    <span class="px-2 py-1 rounded text-xs ${ret.status === "مكتمل" ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}">${ret.status || 'قيد المعالجة'}</span>
                                </td>
                                <td class="p-3">
                                    <div class="flex items-center justify-center gap-2">
                                        <button onclick="printReturnInvoice('${ret.id}')" class="p-2 hover:bg-secondary rounded" title="طباعة فاتورة المرتجع">
                                            <i data-lucide="printer" class="w-4 h-4"></i>
                                        </button>
                                        <button onclick="deleteReturn('${ret.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded" title="حذف المرتجع">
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

function filterReturns() {
    returnsSearchQuery = document.getElementById('returns-search').value;
    renderReturnsTable();
}

function openAddReturnModal() {
    document.getElementById('return-form').reset();
    document.getElementById('return-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function closeReturnModal() {
    document.getElementById('return-modal').classList.add('hidden');
}

function loadInvoiceItems(invoiceId) {
    // No longer needed since product is now a text input
    // This function is kept for backward compatibility but does nothing
}

function saveReturn(event) {
    event.preventDefault();
    
    const invoiceId = document.getElementById('return-invoice-id').value;
    const productName = document.getElementById('return-product').value.trim();
    const quantity = parseInt(document.getElementById('return-quantity').value);
    const amount = parseFloat(document.getElementById('return-amount').value);
    const status = document.getElementById('return-status').value;
    
    if (!invoiceId || !productName || !quantity || !amount) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    const sales = DataStorage.getSales();
    const invoice = sales.find(s => String(s.id || '').trim() === String(invoiceId).trim());
    
    // Try to find product by name in products list to update stock
    const products = DataStorage.getProducts();
    const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
    
    const now = new Date();
    const returnData = {
        id: generateReturnId(),
        invoiceId: invoiceId,
        date: now.toISOString().split('T')[0],
        time: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        customer: invoice?.customer || 'عميل نقدي',
        product: productName,
        productId: product ? product.id : null,
        quantity: quantity,
        amount: amount,
        reason: '', // No longer used
        status: status
    };
    
    // Update product stock - إرجاع الكمية للمخزون تلقائياً
    if (product) {
        product.stock = (product.stock || 0) + quantity;
        product.lastUpdate = now.toISOString().split('T')[0];
        product.lastMovementType = 'إرجاع';
        product.lastMovementQty = quantity;
        DataStorage.saveProducts(products);
    }
    
    returnsData.push(returnData);
    saveReturns();
    
    closeReturnModal();
    renderReturnsTable();
    
    // Print return invoice
    printReturnInvoice(returnData.id);
    
    alert('تم حفظ المرتجع بنجاح' + (product ? ' وتم إرجاع الكمية للمخزون تلقائياً' : ''));
}

function printReturnInvoice(returnId) {
    const returnData = returnsData.find(r => r.id === returnId);
    if (!returnData) return;
    
    const invoiceContent = generateReturnInvoiceHTML(returnData);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceContent);
    printWindow.document.close();
    printWindow.onload = function() {
        printWindow.print();
    };
}

function generateReturnInvoiceHTML(returnData) {
    const now = new Date();
    const returnDate = returnData.date || now.toISOString().split('T')[0];
    const returnTime = returnData.time || now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>فاتورة مرتجع - سنتر الجعلي</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Cairo', 'Arial', sans-serif;
            padding: 20px;
            direction: rtl;
        }
        .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 20px;
        }
        .header h1 {
            font-size: 28px;
            margin-bottom: 10px;
        }
        .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        th, td {
            padding: 10px;
            text-align: right;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #f5f5f5;
            font-weight: bold;
        }
        .total-section {
            margin-top: 20px;
            text-align: left;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #000;
            text-align: center;
        }
        @media print {
            body { padding: 0; }
            .invoice-container { padding: 20px; }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <h1>سنتر الجعلي</h1>
            <p>فاتورة مرتجع</p>
            <p style="margin-top: 10px; font-size: 16px;"><strong>إدارة:</strong> أحمد سامي الجعلي (أبو رحمة)</p>
        </div>
        
        <div class="invoice-info">
            <div>
                <p><strong>رقم المرتجع:</strong> ${returnData.id}</p>
                <p><strong>رقم الفاتورة الأصلية:</strong> ${returnData.invoiceId}</p>
                <p><strong>التاريخ:</strong> ${returnDate}</p>
                <p><strong>الوقت:</strong> ${returnTime}</p>
            </div>
            <div>
                <p><strong>العميل:</strong> ${returnData.customer || 'عميل نقدي'}</p>
                <p><strong>الحالة:</strong> ${returnData.status || 'قيد المعالجة'}</p>
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>المنتج</th>
                    <th>الكمية</th>
                    <th>المبلغ</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${returnData.product || ''}</td>
                    <td>${returnData.quantity || 0}</td>
                    <td>${parseFloat(returnData.amount || 0).toFixed(2)} EGP</td>
                </tr>
            </tbody>
        </table>
        
        <div class="total-section">
            <div class="total-row" style="font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px;">
                <span>المبلغ المرتجع:</span>
                <span>${parseFloat(returnData.amount || 0).toFixed(2)} EGP</span>
            </div>
        </div>
        
        <div class="footer">
            <p><strong>01222992292</strong></p>
            <p><strong>01095993537</strong></p>
            <p style="margin-top: 10px;">المحله الكبرى - العباسي الجديد</p>
        </div>
    </div>
</body>
</html>
    `;
}

function deleteReturn(returnId) {
    if (confirm('هل أنت متأكد من حذف هذا المرتجع؟')) {
        // Find the return to get product info for stock reversal
        const returnItem = returnsData.find(r => r.id === returnId);
        
        if (returnItem && returnItem.productId) {
            // Reverse the stock change - remove the quantity that was added back
            const products = DataStorage.getProducts();
            const product = products.find(p => p.id === returnItem.productId);
            
            if (product) {
                // Subtract the quantity that was previously added
                product.stock = Math.max(0, (product.stock || 0) - (returnItem.quantity || 0));
                product.lastUpdate = new Date().toISOString().split('T')[0];
                product.lastMovementType = 'حذف مرتجع';
                product.lastMovementQty = -(returnItem.quantity || 0);
                DataStorage.saveProducts(products);
            }
        }
        
        // Remove from returns list
        returnsData = returnsData.filter(r => r.id !== returnId);
        saveReturns();
        renderReturnsTable();
        alert('تم حذف المرتجع بنجاح');
    }
}

function exportReturnsToExcel() {
    if (returnsData.length === 0) {
        alert('لا توجد بيانات للتصدير');
        return;
    }
    
    const headers = ['رقم المرتجع', 'رقم الفاتورة', 'التاريخ', 'العميل', 'المنتج', 'الكمية', 'المبلغ', 'السبب', 'الحالة'];
    const data = returnsData.map(r => ({
        'رقم المرتجع': r.id || '',
        'رقم الفاتورة': r.invoiceId || '',
        'التاريخ': r.date || '',
        'العميل': r.customer || '',
        'المنتج': r.product || '',
        'الكمية': r.quantity || 0,
        'المبلغ': r.amount || 0,
        'السبب': r.reason || '',
        'الحالة': r.status || ''
    }));
    
    DataStorage.exportToCSV(data, `المرتجعات_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    returnsData = loadReturns();
    renderReturnsTable();
});

// Make functions globally available
window.openAddReturnModal = openAddReturnModal;
window.closeReturnModal = closeReturnModal;
window.loadInvoiceItems = loadInvoiceItems;
window.saveReturn = saveReturn;
window.printReturnInvoice = printReturnInvoice;
window.deleteReturn = deleteReturn;
window.filterReturns = filterReturns;
window.exportReturnsToExcel = exportReturnsToExcel;
