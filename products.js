// Products Page - Updated for HTML pages
let productsSearchQuery = '';
let editingProductId = null;

function loadProducts() {
    return DataStorage.getProducts();
}

let products = loadProducts();

function saveProducts() {
    DataStorage.saveProducts(products);
}

function renderProductsTable() {
    const filteredProducts = products.filter(
        product => (product.name || '').includes(productsSearchQuery) || 
                   (product.sku || '').includes(productsSearchQuery) || 
                   (product.type || '').includes(productsSearchQuery) ||
                   (product.color || '').includes(productsSearchQuery)
    );
    
    const container = document.getElementById('products-table-container');
    const countElement = document.getElementById('products-count');
    
    if (countElement) countElement.textContent = filteredProducts.length;
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="package" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد منتجات</p>
                <p class="text-sm mt-1">اضغط على "إضافة منتج" لإضافة منتج</p>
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
                            <th class="text-right p-3 text-sm font-medium">اللون</th>
                            <th class="text-right p-3 text-sm font-medium">المقاس</th>
                            <th class="text-right p-3 text-sm font-medium">النوع</th>
                            <th class="text-right p-3 text-sm font-medium">سعر الشراء</th>
                            <th class="text-right p-3 text-sm font-medium">سعر القطاعي</th>
                            <th class="text-right p-3 text-sm font-medium">سعر الجملة</th>
                            <th class="text-right p-3 text-sm font-medium">سعر البيع</th>
                            <th class="text-right p-3 text-sm font-medium">المخزون</th>
                            <th class="text-center p-3 text-sm font-medium">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredProducts.map(product => `
                            <tr class="border-b border-border hover:bg-secondary/50">
                                <td class="p-3 font-mono text-sm">${product.sku || ''}</td>
                                <td class="p-3 font-medium">${product.name || ''}</td>
                                <td class="p-3">${product.color || '-'}</td>
                                <td class="p-3">${product.size || '-'}</td>
                                <td class="p-3">${product.type || '-'}</td>
                                <td class="p-3">${product.purchasePrice || 0} EGP</td>
                                <td class="p-3">${product.retailPrice || product.sellingPrice || 0} EGP</td>
                                <td class="p-3">${product.wholesalePrice || product.sellingPrice || 0} EGP</td>
                                <td class="p-3">${product.sellingPrice || product.retailPrice || 0} EGP</td>
                                <td class="p-3">${product.stock || 0} وحدة</td>
                                <td class="p-3">
                                    <div class="flex items-center justify-center gap-2">
                                        <button onclick="editProduct('${product.id}')" class="p-2 hover:bg-secondary rounded">
                                            <i data-lucide="edit" class="w-4 h-4"></i>
                                        </button>
                                        <button onclick="deleteProduct('${product.id}')" class="p-2 hover:bg-destructive/10 text-destructive rounded">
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

function filterProducts() {
    productsSearchQuery = document.getElementById('products-search').value;
    renderProductsTable();
}

function openAddProductModal() {
    editingProductId = null;
    document.getElementById('modal-title').textContent = 'إضافة منتج جديد';
    document.getElementById('product-form').reset();
    document.getElementById('product-modal').classList.remove('hidden');
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Focus on first input
    setTimeout(() => {
        const nameInput = document.getElementById('product-name');
        if (nameInput) nameInput.focus();
    }, 100);
}

function closeProductModal() {
    document.getElementById('product-modal').classList.add('hidden');
    editingProductId = null;
}

function editProduct(id) {
    editingProductId = id;
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('modal-title').textContent = 'تعديل منتج';
    document.getElementById('product-name').value = product.name || '';
    document.getElementById('product-type').value = product.type || '';
    document.getElementById('product-color').value = product.color || '';
    document.getElementById('product-size').value = product.size || '';
    document.getElementById('product-purchase-price').value = product.purchasePrice || '';
    document.getElementById('product-retail-price').value = product.retailPrice || product.sellingPrice || '';
    document.getElementById('product-wholesale-price').value = product.wholesalePrice || product.sellingPrice || '';
    document.getElementById('product-selling-price').value = product.sellingPrice || product.retailPrice || '';
    document.getElementById('product-stock').value = product.stock || 0;
    
    document.getElementById('product-modal').classList.remove('hidden');
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function deleteProduct(id) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderProductsTable();
    }
}

function generateNextSKU() {
    // Get all existing products
    const allProducts = DataStorage.getProducts();
    
    // Extract all SKU numbers
    const skuNumbers = allProducts
        .map(p => {
            if (!p.sku) return 0;
            // Try to extract number from SKU (could be just a number or have prefix)
            const match = p.sku.toString().match(/\d+/);
            return match ? parseInt(match[0]) : 0;
        })
        .filter(num => num > 0);
    
    // Find the maximum SKU number
    const maxSKU = skuNumbers.length > 0 ? Math.max(...skuNumbers) : 0;
    
    // Return next sequential SKU
    return String(maxSKU + 1);
}

function saveProduct(event) {
    event.preventDefault();
    const formData = {
        id: editingProductId || DataStorage.generateId('PROD'),
        name: document.getElementById('product-name').value,
        type: document.getElementById('product-type').value,
        color: document.getElementById('product-color').value,
        size: document.getElementById('product-size').value,
        purchasePrice: parseFloat(document.getElementById('product-purchase-price').value) || 0,
        retailPrice: parseFloat(document.getElementById('product-retail-price').value) || 0,
        wholesalePrice: parseFloat(document.getElementById('product-wholesale-price').value) || 0,
        sellingPrice: parseFloat(document.getElementById('product-selling-price').value) || 0,
        stock: parseInt(document.getElementById('product-stock').value) || 0,
        sku: editingProductId ? products.find(p => p.id === editingProductId)?.sku : generateNextSKU(),
        lastUpdate: new Date().toISOString().split('T')[0]
    };
    finishSaveProduct(formData);
}

function finishSaveProduct(formData) {
    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = { ...products[index], ...formData };
        }
        alert('تم تحديث المنتج بنجاح!');
    } else {
        products.push(formData);
        alert('تم إضافة المنتج بنجاح! سيظهر في قائمة المنتجات تلقائياً.');
    }
    saveProducts();
    closeProductModal();
    renderProductsTable();
}

function exportProductsToExcel() {
    if (products.length === 0) {
        alert('لا توجد منتجات للتصدير');
        return;
    }
    
    const headers = ['رمز المنتج', 'اسم المنتج', 'النوع', 'اللون', 'المقاس', 'سعر الشراء', 'سعر القطاعي', 'سعر الجملة', 'سعر البيع', 'المخزون'];
    const data = products.map(p => ({
        'رمز المنتج': p.sku || '',
        'اسم المنتج': p.name || '',
        'النوع': p.type || '',
        'اللون': p.color || '',
        'المقاس': p.size || '',
        'سعر الشراء': p.purchasePrice || 0,
        'سعر القطاعي': p.retailPrice || p.sellingPrice || 0,
        'سعر الجملة': p.wholesalePrice || p.sellingPrice || 0,
        'سعر البيع': p.sellingPrice || p.retailPrice || 0,
        'المخزون': p.stock || 0,
    }));
    
    DataStorage.exportToCSV(data, `المنتجات_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    products = loadProducts();
    renderProductsTable();
});

// Make functions globally available
window.openAddProductModal = openAddProductModal;
window.closeProductModal = closeProductModal;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.saveProduct = saveProduct;
window.exportProductsToExcel = exportProductsToExcel;
window.filterProducts = filterProducts;
