// POS Page - Updated for HTML pages
let cart = [];
let searchQuery = '';
let customer = '';
let discount = 0;

function loadProducts() {
    return DataStorage.getProducts();
}

let availableProducts = loadProducts();

function addToCartById(productId) {
    const product = availableProducts.find(p => p.id === productId);
    if (!product) return;
    addToCart(product);
}

function addToCart(product) {
    if ((product.stock || 0) <= 0) {
        alert('المنتج غير متوفر في المخزون');
        return;
    }
    
    const selectedPrice = saleType === 'جملة'
        ? (product.wholesalePrice || product.retailPrice || product.sellingPrice || product.price || 0)
        : (product.retailPrice || product.sellingPrice || product.wholesalePrice || product.price || 0);

    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        if (existingItem.quantity >= (product.stock || 0)) {
            alert('الكمية المتاحة في المخزون غير كافية');
            return;
        }
        existingItem.quantity += 1;
    } else {
        cart.push({ 
            id: product.id, 
            name: product.name, 
            price: selectedPrice,
            sku: product.sku, 
            stock: product.stock,
            type: product.type || product.category || '',
            quantity: 1 
        });
    }
    updateCartDisplay();
    renderProducts();
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== id);
        }
    }
    updateCartDisplay();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartDisplay();
}

function updateCustomer(value) {
    customer = value;
}

function updateDiscount(value) {
    discount = parseFloat(value) || 0;
    updateCartDisplay();
}

function filterPOSProducts() {
    searchQuery = document.getElementById('pos-search').value;
    renderProducts();
}

function renderProducts() {
    availableProducts = loadProducts();
    const filteredProducts = availableProducts.filter(
        product => (product.name || '').includes(searchQuery) || (product.sku || '').includes(searchQuery)
    );
    
    const container = document.getElementById('pos-products-container');
    if (!container) return;
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <i data-lucide="package" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>لا توجد منتجات متاحة</p>
                <p class="text-sm mt-1">يرجى إضافة منتجات من صفحة المنتجات</p>
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                ${filteredProducts.map(product => `
                    <button
                        onclick="addToCartById('${product.id}')"
                        class="p-4 border rounded-lg hover:border-primary hover:bg-accent transition-colors text-right"
                    >
                        <div class="flex items-start justify-between mb-2">
                            <span class="px-2 py-1 bg-secondary text-xs rounded">${product.sku}</span>
                            <span class="px-2 py-1 border text-xs rounded">${product.stock || 0}</span>
                        </div>
                        <h3 class="font-medium text-sm mb-2">${product.name}</h3>
                        ${product.type ? `<p class="text-xs text-muted-foreground mb-1">النوع: ${product.type}</p>` : ''}
                        <p class="text-xl font-bold text-primary">${
                            saleType === 'جملة'
                                ? (product.wholesalePrice || product.retailPrice || product.sellingPrice || product.price || 0)
                                : (product.retailPrice || product.sellingPrice || product.wholesalePrice || product.price || 0)
                        } EGP</p>
                    </button>
                `).join('')}
            </div>
        `;
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function updateCartDisplay() {
    const cartContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const cartCount = document.getElementById('cart-count');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="text-center py-12 text-muted-foreground">
                <p>السلة فارغة</p>
                <p class="text-sm mt-1">اضغط على المنتجات لإضافتها</p>
            </div>
        `;
        if (cartCount) cartCount.textContent = '0';
    } else {
        cartContainer.innerHTML = cart.map(item => `
            <div class="p-3 border rounded-lg">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex-1">
                        <h4 class="font-medium text-sm">${item.name}</h4>
                        ${item.type ? `<p class="text-xs text-muted-foreground">النوع: ${item.type}</p>` : ''}
                    </div>
                    <button onclick="removeFromCart('${item.id}')" class="p-1 text-destructive hover:bg-destructive/10 rounded">
                        <i data-lucide="trash-2" class="w-3 h-3"></i>
                    </button>
                </div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2 bg-secondary rounded-md">
                        <button onclick="updateQuantity('${item.id}', -1)" class="p-2 hover:bg-secondary/80 rounded">
                            <i data-lucide="minus" class="w-4 h-4"></i>
                        </button>
                        <span class="font-medium min-w-8 text-center">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', 1)" class="p-2 hover:bg-secondary/80 rounded">
                            <i data-lucide="plus" class="w-4 h-4"></i>
                        </button>
                    </div>
                    <p class="font-bold text-primary">${(item.price * item.quantity).toFixed(2)} EGP</p>
                </div>
            </div>
        `).join('');
        
        if (cartCount) cartCount.textContent = cart.length;
    }
    
    // Update summary
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = (subtotal * discount) / 100;
    // Removed tax - no 15% tax
    const total = subtotal - discountAmount;
    
    if (cartSummary) {
        cartSummary.innerHTML = `
            <div class="space-y-2">
                <div class="flex justify-between text-sm">
                    <span class="text-muted-foreground">عدد الأصناف:</span>
                    <span class="font-medium">${cart.length} صنف</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-muted-foreground">إجمالي الكمية:</span>
                    <span class="font-medium">${cart.reduce((sum, item) => sum + item.quantity, 0)} وحدة</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-muted-foreground">المجموع الفرعي:</span>
                    <span class="font-medium">${subtotal.toFixed(2)} EGP</span>
                </div>
                ${discount > 0 ? `
                <div class="flex justify-between text-sm">
                    <span class="text-muted-foreground">الخصم (${discount}%):</span>
                    <span class="font-medium text-green-600">-${discountAmount.toFixed(2)} EGP</span>
                </div>
                ` : ''}
                <div class="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>الإجمالي:</span>
                    <span class="text-primary">${total.toFixed(2)} EGP</span>
                </div>
                <div class="flex justify-between text-sm mt-2">
                    <span class="text-muted-foreground">نوع البيع:</span>
                    <span class="font-medium">${saleType || 'قطاعي'}</span>
                </div>
            </div>
        `;
    }
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function handleCheckout() {
    if (cart.length === 0) {
        alert('السلة فارغة. يرجى إضافة منتجات أولاً');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal - discountAmount;
    
    // Update product stock
    const products = DataStorage.getProducts();
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            product.stock = (product.stock || 0) - item.quantity;
        }
    });
    DataStorage.saveProducts(products);
    availableProducts = loadProducts();
    
    // Save to sales
    const now = new Date();
    const invoice = {
        id: 'INV-' + Date.now(),
        date: now.toISOString().split('T')[0],
        time: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        customer: customer || 'عميل نقدي',
        payment: 'نقدي',
        status: 'مكتمل',
        items: cart.map(item => ({
            productId: item.id,
            name: item.name,
            type: item.type,
            price: item.price,
            quantity: item.quantity,
            sku: item.sku
        })),
        subtotal: subtotal,
        discount: discountAmount,
        tax: 0, // No tax
        total: total,
        saleType: saleType || 'قطاعي'
    };
    
    const sales = DataStorage.getSales();
    sales.push(invoice);
    DataStorage.saveSales(sales);
    
    // Register corresponding entry in purchases management for each sold item
    const purchases = DataStorage.getPurchases();
    cart.forEach(item => {
        const purchaseRecord = {
            id: 'PUR-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            date: now.toISOString().split('T')[0],
            supplier: 'عملية شراء جديدة',
            items: [{
                productId: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                sku: item.sku
            }],
            total: item.price * item.quantity,
            status: 'مستلم',
            type: 'بيع' // Mark as sale-related purchase
        };
        purchases.push(purchaseRecord);
    });
    DataStorage.savePurchases(purchases);
    
    // Generate invoice and print
    printInvoice(total);
    
    // Reset
    cart = [];
    customer = '';
    discount = 0;
    if (document.getElementById('customer-input')) document.getElementById('customer-input').value = '';
    if (document.getElementById('discount-input')) document.getElementById('discount-input').value = '0';
    updateCartDisplay();
    renderProducts();
}

function printInvoice(total) {
    const invoiceContent = generateInvoiceHTML(cart, customer, discount, total);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceContent);
    printWindow.document.close();
    printWindow.onload = function() {
        printWindow.print();
    };
}

function generateInvoiceHTML(cartItems, customerName, discountPercent, totalAmount) {
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = (subtotal * discountPercent) / 100;
    // Removed tax calculation - no 15% tax
    const now = new Date();
    const invoiceDate = now.toLocaleDateString('ar-EG');
    const invoiceTime = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const invoiceNumber = 'INV-' + Date.now();
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    
    // Generate QR codes using a QR code API
    const facebookQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://www.facebook.com/profile.php?id=100064274194394')}`;
    const telegramQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://t.me/+rhqLMzp7KvRkY2Jk')}`;
    const whatsappQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://chat.whatsapp.com/JM84BrSI6eEAUSyxVjLVRO?mode=hqrt3')}`;
    
    return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>فاتورة - سنتر الجعلي</title>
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
        .invoice-details {
            margin-bottom: 20px;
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
        .footer-section {
            margin-bottom: 20px;
        }
        .qr-codes {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin: 20px 0;
        }
        .qr-code-item {
            text-align: center;
        }
        .qr-code-item img {
            width: 150px;
            height: 150px;
            border: 1px solid #ddd;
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
            <p>فاتورة مبيعات</p>
            <p style="margin-top: 10px; font-size: 16px;"><strong>إدارة:</strong> أحمد سامي الجعلي (أبو رحمة)</p>
        </div>
        
        <div class="invoice-info">
            <div>
                <p><strong>رقم الفاتورة:</strong> ${invoiceNumber}</p>
                <p><strong>التاريخ:</strong> ${invoiceDate}</p>
                <p><strong>الوقت:</strong> ${invoiceTime}</p>
            </div>
            <div>
                <p><strong>العميل:</strong> ${customerName || 'عميل نقدي'}</p>
                <p><strong>عدد الأصناف:</strong> ${cartItems.length} صنف</p>
                <p><strong>إجمالي الكمية:</strong> ${totalQuantity} وحدة</p>
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>المنتج / النوع</th>
                    <th>الكمية</th>
                    <th>السعر</th>
                    <th>المجموع</th>
                </tr>
            </thead>
            <tbody>
                ${cartItems.map(item => {
                    const productType = item.type || '-';
                    return `
                    <tr>
                        <td>
                            <div>${item.name}</div>
                            <div style="font-size: 12px; color: #666;">النوع: ${productType}</div>
                        </td>
                        <td>${item.quantity}</td>
                        <td>${item.price.toFixed(2)} EGP</td>
                        <td>${(item.price * item.quantity).toFixed(2)} EGP</td>
                    </tr>
                `;
                }).join('')}
            </tbody>
        </table>
        
        <div class="total-section">
            <div class="total-row">
                <span>المجموع الفرعي:</span>
                <span>${subtotal.toFixed(2)} EGP</span>
            </div>
            ${discountPercent > 0 ? `
            <div class="total-row">
                <span>الخصم (${discountPercent}%):</span>
                <span>-${discountAmount.toFixed(2)} EGP</span>
            </div>
            ` : ''}
            <div class="total-row" style="font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px;">
                <span>الإجمالي:</span>
                <span>${totalAmount.toFixed(2)} EGP</span>
            </div>
            <div class="total-row" style="margin-top: 10px;">
                <span><strong>نوع البيع:</strong> ${saleType || 'قطاعي'}</span>
            </div>
        </div>
        
        <div class="footer">
            <div class="footer-section">
                <h3 style="margin-bottom: 15px; font-size: 18px;">عنواننا هو:</h3>
                <p>المحله الكبرى</p>
                <p>العباسي الجديد</p>
                <p>أمام سوق الجمله للخضار مباشرة</p>
                <p>أمام سنتر ابو احمد مباشرة</p>
                <p style="font-weight: bold; margin-top: 10px;">سنتر الجعلي</p>
            </div>
            
            <div class="footer-section">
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
                <div class="qr-code-item">
                    <p style="margin-bottom: 10px; font-weight: bold;">جروب الواتس:</p>
                    <img src="${whatsappQR}" alt="WhatsApp QR Code" />
                </div>
            </div>
        </div>
    </div>
</body>
</html>
    `;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const pendingSaleType = sessionStorage.getItem('pendingSaleType');
    if (pendingSaleType === 'قطاعي' || pendingSaleType === 'جملة') {
        saleType = pendingSaleType;
        sessionStorage.removeItem('pendingSaleType');
    }
    availableProducts = loadProducts();
    renderProducts();
    updateCartDisplay();
});

let saleType = 'قطاعي'; // 'قطاعي' or 'جملة'

function startNewSale() {
    if (cart.length > 0) {
        if (!confirm('هناك منتجات في السلة. هل تريد مسح السلة وبدء عملية بيع جديدة؟')) {
            return;
        }
    }
    
    // Ask for sale type
    const saleTypeChoice = prompt('اختر نوع البيع:\n1 - قطاعي\n2 - جملة\n\nأدخل الرقم (1 أو 2):');
    if (saleTypeChoice === '1' || saleTypeChoice === 'قطاعي') {
        saleType = 'قطاعي';
    } else if (saleTypeChoice === '2' || saleTypeChoice === 'جملة') {
        saleType = 'جملة';
    } else if (saleTypeChoice === null) {
        return; // User cancelled
    } else {
        alert('اختيار غير صحيح. سيتم اعتبار البيع قطاعي');
        saleType = 'قطاعي';
    }
    
    cart = [];
    customer = '';
    discount = 0;
    if (document.getElementById('customer-input')) document.getElementById('customer-input').value = '';
    if (document.getElementById('discount-input')) document.getElementById('discount-input').value = '0';
    updateCartDisplay();
    renderProducts();
    alert(`تم بدء عملية بيع جديدة (${saleType}). يمكنك الآن إضافة المنتجات للسلة.`);
}

// Make functions globally available
window.addToCartById = addToCartById;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.updateCustomer = updateCustomer;
window.updateDiscount = updateDiscount;
window.filterPOSProducts = filterPOSProducts;
window.handleCheckout = handleCheckout;
window.startNewSale = startNewSale;
