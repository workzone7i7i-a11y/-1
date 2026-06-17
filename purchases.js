// Purchases Page
let purchasesSearchQuery = '';
window.purchasesActiveTab = 'purchases';

function loadPurchases() {
    return DataStorage.getPurchases();
}

let purchases = loadPurchases();

function savePurchases() {
    DataStorage.savePurchases(purchases);
}

function renderPurchases() {
    const filteredPurchases = purchases.filter(
        purchase => (purchase.id || '').includes(purchasesSearchQuery) || (purchase.supplier || '').includes(purchasesSearchQuery)
    );
    
    const currentTab = window.purchasesActiveTab || 'purchases';
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const monthPurchases = purchases.filter(p => p.date >= monthStart);
    const monthTotal = monthPurchases.reduce((sum, p) => sum + (parseFloat(p.total) || 0), 0);
    const totalItems = monthPurchases.reduce(
        (sum, p) => sum + (p.items || []).reduce((itemSum, item) => itemSum + (parseInt(item.quantity, 10) || 0), 0),
        0
    );
    const suppliers = DataStorage.getSuppliers ? DataStorage.getSuppliers() : [];
    const activeSuppliers = [...new Set(monthPurchases.map(p => p.supplier))].length;
    
    return `
        <div class="space-y-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold">إدارة المشتريات</h1>
                    <p class="text-muted-foreground mt-1">طلبات الشراء والموردين</p>
                </div>
                <div class="flex gap-3">
                    <button onclick="exportPurchasesToExcel()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors flex items-center gap-2">
                        <i data-lucide="download" class="w-4 h-4"></i>
                        تصدير إلى Excel
                    </button>
                    <button onclick="openAddPurchaseModal()" class="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity flex items-center gap-2">
                        <i data-lucide="plus" class="w-4 h-4"></i>
                        إضافة مشتريات
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">مشتريات الشهر</h3>
                        <i data-lucide="shopping-bag" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${monthTotal.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">هذا الشهر</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">عدد الطلبات</h3>
                        <i data-lucide="package" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${purchases.length}</div>
                    <p class="text-xs text-muted-foreground mt-1">إجمالي الطلبات</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">عدد الأصناف المشتراة</h3>
                        <i data-lucide="shopping-bag" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${totalItems}</div>
                    <p class="text-xs text-muted-foreground mt-1">هذا الشهر</p>
                </div>
            </div>

            <div class="space-y-4">
                <div class="flex gap-2 border-b border-border">
                    <button 
                        onclick="window.purchasesActiveTab='purchases'; document.getElementById('page-content').innerHTML = renderPurchases(); lucide.createIcons();"
                        class="px-4 py-2 border-b-2 ${currentTab === 'purchases' ? 'border-primary' : 'border-transparent'} hover:border-primary/50 transition-colors"
                    >
                        طلبات الشراء
                    </button>
                </div>

                ${currentTab === 'purchases' ? `
                <div class="bg-card border border-border rounded-lg">
                    <div class="p-6 border-b border-border">
                        <div class="flex items-center justify-between">
                            <h2 class="text-lg font-semibold">سجل المشتريات (${filteredPurchases.length})</h2>
                            <div class="flex items-center gap-3">
                                <div class="relative w-72">
                                    <i data-lucide="search" class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"></i>
                                    <input 
                                        type="search" 
                                        placeholder="ابحث..." 
                                        class="w-full pr-10 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                        oninput="purchasesSearchQuery = this.value; document.getElementById('page-content').innerHTML = renderPurchases(); lucide.createIcons();"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="p-6">
                        ${filteredPurchases.length === 0 ? `
                            <div class="text-center py-12 text-muted-foreground">
                                <i data-lucide="shopping-bag" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                                <p>لا توجد مشتريات</p>
                            </div>
                        ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="border-b border-border">
                                        <th class="text-right p-3 text-sm font-medium">رقم الطلب</th>
                                        <th class="text-right p-3 text-sm font-medium">التاريخ</th>
                                        <th class="text-right p-3 text-sm font-medium">المورد</th>
                                    <th class="text-right p-3 text-sm font-medium">المنتجات</th>
                                    <th class="text-right p-3 text-sm font-medium">عدد الأصناف</th>
                                        <th class="text-right p-3 text-sm font-medium">المبلغ الإجمالي</th>
                                        <th class="text-right p-3 text-sm font-medium">الحالة</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${filteredPurchases.map(purchase => `
                                        <tr class="border-b border-border hover:bg-secondary/50">
                                            <td class="p-3 font-mono font-bold">${purchase.id}</td>
                                            <td class="p-3 text-muted-foreground">${purchase.date}</td>
                                            <td class="p-3 font-medium">${purchase.supplier || ''}</td>
                                            <td class="p-3">${getPurchaseProductsSummary(purchase.items)}</td>
                                            <td class="p-3">${purchase.items?.length || 0} صنف</td>
                                            <td class="p-3 font-bold text-primary">${parseFloat(purchase.total || 0).toFixed(2)} EGP</td>
                                            <td class="p-3">
                                                <span class="px-2 py-1 rounded text-xs ${purchase.status === "مستلم" ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}">${purchase.status || 'مستلم'}</span>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        `}
                    </div>
                </div>
                ` : ''}
            </div>
        </div>
        ${renderPurchaseModal()}
    `;
}

function renderPurchaseModal() {
    const products = DataStorage.getProducts();
    let purchaseItems = [];
    
    return `
        <div id="purchase-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div class="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6 border-b border-border flex items-center justify-between">
                    <h2 class="text-xl font-bold">إضافة مشتريات جديدة</h2>
                    <button onclick="closePurchaseModal()" class="p-2 hover:bg-secondary rounded">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form id="purchase-form" onsubmit="savePurchase(event)" class="p-6 space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">المورد *</label>
                            <input type="text" id="purchase-supplier" required class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">التاريخ *</label>
                            <input type="date" id="purchase-date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                        </div>
                    </div>
                    
                    <div class="border rounded-lg p-4">
                        <h3 class="font-semibold mb-3">المنتجات المشتراة</h3>
                        <div class="space-y-2 mb-3">
                            <select id="purchase-product-select" class="w-full px-3 py-2 border border-input rounded-md bg-background text-sm">
                                <option value="">اختر منتج</option>
                                ${products.map(p => `<option value="${p.id}" data-name="${p.name}" data-price="${p.purchasePrice || 0}">${p.name} - ${p.purchasePrice || 0} EGP</option>`).join('')}
                            </select>
                            <button type="button" onclick="addPurchaseItem()" class="px-4 py-2 bg-secondary rounded-md text-sm">إضافة</button>
                        </div>
                        <div id="purchase-items-list" class="space-y-2">
                            <p class="text-muted-foreground text-sm text-center py-4">لا توجد منتجات</p>
                        </div>
                        <div class="mt-4 pt-4 border-t">
                            <div class="flex justify-between font-bold">
                                <span>الإجمالي:</span>
                                <span id="purchase-total">٠ EGP</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex gap-3 pt-4">
                        <button type="submit" class="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity">
                            حفظ
                        </button>
                        <button type="button" onclick="closePurchaseModal()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors">
                            إلغاء
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

let purchaseItems = [];

function openAddPurchaseModal() {
    purchaseItems = [];
    document.getElementById('page-content').innerHTML = renderPurchases();
    document.getElementById('purchase-modal').classList.remove('hidden');
    updatePurchaseItemsList();
    lucide.createIcons();
}

function closePurchaseModal() {
    document.getElementById('purchase-modal').classList.add('hidden');
    purchaseItems = [];
}

function addPurchaseItem() {
    const select = document.getElementById('purchase-product-select');
    const productId = select.value;
    if (!productId) return;
    
    const option = select.options[select.selectedIndex];
    const name = option.dataset.name;
    const price = parseFloat(option.dataset.price) || 0;
    
    const quantity = prompt('الكمية:', '1');
    if (!quantity || parseInt(quantity) <= 0) return;
    
    purchaseItems.push({
        productId: productId,
        name: name,
        price: price,
        quantity: parseInt(quantity)
    });
    
    updatePurchaseItemsList();
    select.value = '';
}

function removePurchaseItem(index) {
    purchaseItems.splice(index, 1);
    updatePurchaseItemsList();
}

function updatePurchaseItemsList() {
    const listDiv = document.getElementById('purchase-items-list');
    const totalDiv = document.getElementById('purchase-total');
    
    if (purchaseItems.length === 0) {
        listDiv.innerHTML = '<p class="text-muted-foreground text-sm text-center py-4">لا توجد منتجات</p>';
        totalDiv.textContent = '٠ EGP';
    } else {
        listDiv.innerHTML = purchaseItems.map((item, index) => `
            <div class="flex items-center justify-between p-2 border rounded">
                <div class="flex-1">
                    <div class="font-medium">${item.name}</div>
                    <div class="text-sm text-muted-foreground">${item.price} EGP × ${item.quantity}</div>
                </div>
                <div class="font-bold">${(item.price * item.quantity).toFixed(2)} EGP</div>
                <button type="button" onclick="removePurchaseItem(${index})" class="p-1 text-destructive hover:bg-destructive/10 rounded">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        `).join('');
        
        const total = purchaseItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalDiv.textContent = total.toFixed(2) + ' EGP';
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function savePurchase(event) {
    event.preventDefault();
    
    if (purchaseItems.length === 0) {
        alert('يرجى إضافة منتجات');
        return;
    }
    
    const purchase = {
        id: 'PUR-' + Date.now(),
        date: document.getElementById('purchase-date').value,
        supplier: document.getElementById('purchase-supplier').value,
        items: purchaseItems,
        total: purchaseItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'مستلم'
    };
    
    // Update product stock
    const products = DataStorage.getProducts();
    purchaseItems.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            product.stock = (product.stock || 0) + item.quantity;
            product.purchasePrice = item.price; // Update purchase price
        }
    });
    DataStorage.saveProducts(products);
    
    purchases.push(purchase);
    savePurchases();
    
    closePurchaseModal();
    document.getElementById('page-content').innerHTML = renderPurchases();
    lucide.createIcons();
    alert('تم حفظ المشتريات بنجاح');
}

function exportPurchasesToExcel() {
    if (purchases.length === 0) {
        alert('لا توجد مشتريات للتصدير');
        return;
    }
    
    const headers = ['رقم الطلب', 'التاريخ', 'المورد', 'عدد الأصناف', 'المبلغ الإجمالي', 'الحالة'];
    const data = purchases.map(p => ({
        'رقم الطلب': p.id,
        'التاريخ': p.date,
        'المورد': p.supplier || '',
        'عدد الأصناف': p.items?.length || 0,
        'المبلغ الإجمالي': p.total || 0,
        'الحالة': p.status || 'مستلم'
    }));
    
    DataStorage.exportToCSV(data, `المشتريات_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

function openAddNewPurchaseModal() {
    document.getElementById('new-purchase-modal').classList.remove('hidden');
    document.getElementById('new-purchase-form').reset();
    document.getElementById('new-purchase-date').value = new Date().toISOString().split('T')[0];
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function closeNewPurchaseModal() {
    document.getElementById('new-purchase-modal').classList.add('hidden');
}

function saveNewPurchase(event) {
    event.preventDefault();
    
    const productName = document.getElementById('new-purchase-product-name').value.trim();
    const wholesalePrice = parseFloat(document.getElementById('new-purchase-wholesale-price').value);
    const quantity = parseInt(document.getElementById('new-purchase-quantity').value);
    const date = document.getElementById('new-purchase-date').value;
    
    if (!productName || !wholesalePrice || !quantity || quantity <= 0) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    // Generate SKU for new product
    const products = DataStorage.getProducts();
    const skuNumbers = products
        .map(p => {
            if (!p.sku) return 0;
            const match = p.sku.toString().match(/\d+/);
            return match ? parseInt(match[0]) : 0;
        })
        .filter(num => num > 0);
    const maxSKU = skuNumbers.length > 0 ? Math.max(...skuNumbers) : 0;
    const newSKU = String(maxSKU + 1);
    
    // Create new product with wholesale price
    const newProduct = {
        id: DataStorage.generateId('PROD'),
        name: productName,
        type: '',
        color: '',
        size: '',
        purchasePrice: wholesalePrice,
        sellingPrice: wholesalePrice, // For wholesale, selling price equals purchase price
        stock: quantity,
        description: 'منتج للبيع بسعر الجملة',
        sku: newSKU,
        images: [],
        lastUpdate: new Date().toISOString().split('T')[0],
        isWholesale: true // Mark as wholesale product
    };
    
    products.push(newProduct);
    DataStorage.saveProducts(products);
    
    // Create purchase record
    const purchase = {
        id: 'PUR-' + Date.now(),
        date: date,
        supplier: 'عملية شراء جديدة',
        items: [{
            productId: newProduct.id,
            name: productName,
            price: wholesalePrice,
            quantity: quantity,
            sku: newSKU
        }],
        total: wholesalePrice * quantity,
        status: 'مستلم',
        type: 'شراء جديد'
    };
    
    purchases.push(purchase);
    savePurchases();
    
    closeNewPurchaseModal();
    renderPurchasesTable();
    alert('تم إضافة عملية الشراء الجديدة بنجاح! المنتج متاح الآن للبيع بسعر الجملة.');
}

function getPurchaseProductsSummary(items = []) {
    if (!Array.isArray(items) || items.length === 0) return '-';
    return items
        .map(item => `${item.name || 'منتج غير معروف'}${item.quantity ? ` (${item.quantity})` : ''}`)
        .join('، ');
}

function filterPurchases() {
    purchasesSearchQuery = document.getElementById('purchases-search')?.value || '';
    renderPurchasesTable();
}

function renderPurchasesTable() {
    purchases = loadPurchases();
    const filteredPurchases = purchases.filter(
        purchase =>
            (purchase.id || '').includes(purchasesSearchQuery) ||
            (purchase.supplier || '').includes(purchasesSearchQuery) ||
            getPurchaseProductsSummary(purchase.items).includes(purchasesSearchQuery)
    );

    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const monthPurchases = purchases.filter(p => p.date >= monthStart);
    const monthTotal = monthPurchases.reduce((sum, p) => sum + (parseFloat(p.total) || 0), 0);
    const totalItems = monthPurchases.reduce(
        (sum, p) => sum + (p.items || []).reduce((itemSum, item) => itemSum + (parseInt(item.quantity, 10) || 0), 0),
        0
    );

    const monthPurchasesEl = document.getElementById('month-purchases');
    const totalOrdersEl = document.getElementById('total-orders');
    const totalItemsEl = document.getElementById('total-items');
    const countEl = document.getElementById('purchases-count');
    const container = document.getElementById('purchases-table-container');

    if (monthPurchasesEl) monthPurchasesEl.textContent = `${monthTotal.toFixed(2)} EGP`;
    if (totalOrdersEl) totalOrdersEl.textContent = String(purchases.length);
    if (totalItemsEl) totalItemsEl.textContent = String(totalItems);
    if (countEl) countEl.textContent = String(filteredPurchases.length);
    if (!container) return;

    if (filteredPurchases.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="shopping-bag" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد مشتريات</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-right p-3 text-sm font-medium">رقم الطلب</th>
                            <th class="text-right p-3 text-sm font-medium">التاريخ</th>
                            <th class="text-right p-3 text-sm font-medium">نوع العملية</th>
                            <th class="text-right p-3 text-sm font-medium">المنتجات</th>
                            <th class="text-right p-3 text-sm font-medium">عدد الأصناف</th>
                            <th class="text-right p-3 text-sm font-medium">المبلغ الإجمالي</th>
                            <th class="text-right p-3 text-sm font-medium">الحالة</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredPurchases.map(purchase => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-mono font-bold">${purchase.id}</td>
                                <td class="p-3 text-muted-foreground">${purchase.date || '-'}</td>
                                <td class="p-3 font-medium">${purchase.supplier || 'عملية شراء جديدة'}</td>
                                <td class="p-3">${getPurchaseProductsSummary(purchase.items)}</td>
                                <td class="p-3">${purchase.items?.length || 0} صنف</td>
                                <td class="p-3 font-bold text-primary">${parseFloat(purchase.total || 0).toFixed(2)} EGP</td>
                                <td class="p-3">
                                    <span class="px-2 py-1 rounded text-xs ${purchase.status === 'مستلم' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}">${purchase.status || 'مستلم'}</span>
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
window.openAddPurchaseModal = openAddPurchaseModal;
window.closePurchaseModal = closePurchaseModal;
window.addPurchaseItem = addPurchaseItem;
window.removePurchaseItem = removePurchaseItem;
window.savePurchase = savePurchase;
window.exportPurchasesToExcel = exportPurchasesToExcel;
window.openAddNewPurchaseModal = openAddNewPurchaseModal;
window.closeNewPurchaseModal = closeNewPurchaseModal;
window.saveNewPurchase = saveNewPurchase;
window.filterPurchases = filterPurchases;

document.addEventListener('DOMContentLoaded', () => {
    renderPurchasesTable();
});