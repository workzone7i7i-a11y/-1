// Inventory Page - Updated for HTML pages
let inventorySearchQuery = '';
let editingStockProductId = null;

function loadInventory() {
    const products = DataStorage.getProducts();
    return products.map(p => ({
        id: p.id,
        product: p.name,
        sku: p.sku,
        currentStock: p.stock || 0,
        lastUpdate: p.lastUpdate || new Date().toISOString().split('T')[0],
        type: p.lastMovementType || '',
        quantity: p.lastMovementQty || 0
    }));
}

function renderInventoryTable() {
    const inventoryData = loadInventory();
    const filteredInventory = inventoryData.filter(
        item => (item.product || '').includes(inventorySearchQuery) || (item.sku || '').includes(inventorySearchQuery)
    );
    
    const totalProducts = inventoryData.length;
    const totalValue = inventoryData.reduce((sum, item) => {
        const product = DataStorage.getProducts().find(p => p.id === item.id);
        return sum + ((product?.purchasePrice || 0) * (item.currentStock || 0));
    }, 0);
    
    // Update stats
    const totalProductsEl = document.getElementById('total-products');
    const totalValueEl = document.getElementById('total-value');
    const todayMovementsEl = document.getElementById('today-movements');
    
    if (totalProductsEl) totalProductsEl.textContent = totalProducts;
    if (totalValueEl) totalValueEl.textContent = totalValue.toFixed(2) + ' EGP';
    if (todayMovementsEl) todayMovementsEl.textContent = 0; // حركات اليوم دائماً صفر
    
    const container = document.getElementById('inventory-table-container');
    if (!container) return;
    
    if (filteredInventory.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="package" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد منتجات في المخزون</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-border">
                            <th class="text-right p-3 text-sm font-medium">رمز المنتج</th>
                            <th class="text-right p-3 text-sm font-medium">اسم المنتج</th>
                            <th class="text-right p-3 text-sm font-medium">المخزون الحالي</th>
                            <th class="text-right p-3 text-sm font-medium">آخر تحديث</th>
                            <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredInventory.map(item => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-mono">${item.sku || ''}</td>
                                <td class="p-3 font-medium">${item.product || ''}</td>
                                <td class="p-3">
                                    <span class="px-2 py-1 border rounded text-xs">${item.currentStock}</span>
                                </td>
                                <td class="p-3 text-muted-foreground">${item.lastUpdate}</td>
                                <td class="p-3">
                                    <button onclick="editStock('${item.id}')" class="p-2 hover:bg-secondary rounded">
                                        <i data-lucide="edit" class="w-4 h-4"></i>
                                    </button>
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

function filterInventory() {
    inventorySearchQuery = document.getElementById('inventory-search').value;
    renderInventoryTable();
}

function openStockModal() {
    editingStockProductId = null;
    document.getElementById('stock-form').reset();
    document.getElementById('stock-current').value = '';
    document.getElementById('stock-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function loadProductStockByName(productName) {
    if (!productName || productName.trim() === '') {
        document.getElementById('stock-current').value = '';
        return;
    }
    
    const products = DataStorage.getProducts();
    const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
    if (product) {
        document.getElementById('stock-current').value = product.stock || 0;
        editingStockProductId = product.id;
    } else {
        document.getElementById('stock-current').value = '';
        editingStockProductId = null;
    }
}

function closeStockModal() {
    document.getElementById('stock-modal').classList.add('hidden');
    editingStockProductId = null;
}

function editStock(productId) {
    editingStockProductId = productId;
    const products = DataStorage.getProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('stock-product').value = product.name;
        document.getElementById('stock-current').value = product.stock || 0;
    }
    
    document.getElementById('stock-modal').classList.remove('hidden');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function saveStock(event) {
    event.preventDefault();
    
    const productName = document.getElementById('stock-product').value.trim();
    const type = document.getElementById('stock-type').value;
    
    if (!productName) {
        alert('يرجى كتابة اسم المنتج');
        return;
    }
    
    const products = DataStorage.getProducts();
    const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
    
    if (!product) {
        alert('المنتج غير موجود. يرجى التحقق من اسم المنتج');
        return;
    }
    
    const currentStock = product.stock || 0;
    let newStock = currentStock;
    
    // Ask for quantity based on type
    let quantity = 0;
    if (type === 'زيادة') {
        const input = prompt('أدخل الكمية المراد إضافتها:');
        if (input === null) return; // User cancelled
        quantity = parseInt(input) || 0;
        if (quantity <= 0) {
            alert('الكمية يجب أن تكون أكبر من صفر');
            return;
        }
        newStock = currentStock + quantity;
    } else if (type === 'نقص') {
        const input = prompt('أدخل الكمية المراد تقليلها:');
        if (input === null) return; // User cancelled
        quantity = parseInt(input) || 0;
        if (quantity <= 0) {
            alert('الكمية يجب أن تكون أكبر من صفر');
            return;
        }
        newStock = Math.max(0, currentStock - quantity);
    } else {
        const input = prompt('أدخل الكمية المراد إضافتها للتعديل:');
        if (input === null) return; // User cancelled
        quantity = parseInt(input) || 0;
        if (quantity <= 0) {
            alert('الكمية يجب أن تكون أكبر من صفر');
            return;
        }
        newStock = currentStock + quantity;
    }
    
    product.stock = newStock;
    product.lastUpdate = new Date().toISOString().split('T')[0];
    product.lastMovementType = type;
    product.lastMovementQty = type === 'نقص' ? -quantity : quantity;
    
    DataStorage.saveProducts(products);
    
    closeStockModal();
    renderInventoryTable();
    alert('تم تحديث المخزون بنجاح');
}

// Make function globally available
window.loadProductStockByName = loadProductStockByName;

function exportInventoryToExcel() {
    const inventoryData = loadInventory();
    if (inventoryData.length === 0) {
        alert('لا توجد بيانات للتصدير');
        return;
    }
    
    const headers = ['رمز المنتج', 'اسم المنتج', 'المخزون الحالي', 'آخر تحديث'];
    const data = inventoryData.map(item => ({
        'رمز المنتج': item.sku || '',
        'اسم المنتج': item.product || '',
        'المخزون الحالي': item.currentStock || 0,
        'آخر تحديث': item.lastUpdate || ''
    }));
    
    DataStorage.exportToCSV(data, `المخزون_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    renderInventoryTable();
    
    // Load products into select
    const products = DataStorage.getProducts();
    const productSelect = document.getElementById('stock-product');
    if (productSelect) {
        products.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.name} (${p.sku || ''})`;
            productSelect.appendChild(option);
        });
    }
});

// Make functions globally available
window.openStockModal = openStockModal;
window.closeStockModal = closeStockModal;
window.editStock = editStock;
window.saveStock = saveStock;
window.exportInventoryToExcel = exportInventoryToExcel;
window.filterInventory = filterInventory;
