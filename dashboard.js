// Dashboard page
function renderDashboardStats() {
    const products = DataStorage.getProducts();
    const sales = DataStorage.getSales();
    const today = new Date().toISOString().split('T')[0];

    const totalSales = sales.reduce((sum, sale) => sum + (parseFloat(sale.total) || 0), 0);
    const todayOrders = sales.filter(sale => sale.date === today).length;
    const productsCount = products.length;
    const uniqueCustomers = new Set(
        sales
            .map(sale => (sale.customer || '').trim())
            .filter(name => name && name !== 'عميل نقدي')
    ).size;

    const totalSalesEl = document.getElementById('dashboard-total-sales');
    const todayOrdersEl = document.getElementById('dashboard-today-orders');
    const productsCountEl = document.getElementById('dashboard-products-count');
    const customersCountEl = document.getElementById('dashboard-customers-count');
    const recentSalesEl = document.getElementById('dashboard-recent-sales');

    if (totalSalesEl) totalSalesEl.textContent = `${totalSales.toFixed(2)} EGP`;
    if (todayOrdersEl) todayOrdersEl.textContent = String(todayOrders);
    if (productsCountEl) productsCountEl.textContent = String(productsCount);
    if (customersCountEl) customersCountEl.textContent = String(uniqueCustomers);

    if (recentSalesEl) {
        const latestSales = [...sales]
            .sort((a, b) => `${b.date || ''}${b.time || ''}`.localeCompare(`${a.date || ''}${a.time || ''}`))
            .slice(0, 5);

        if (latestSales.length === 0) {
            recentSalesEl.innerHTML = `
                <div class="text-center py-12 text-muted-foreground">
                    <p>لا توجد مبيعات حديثة</p>
                </div>
            `;
        } else {
            recentSalesEl.innerHTML = latestSales.map(sale => `
                <div class="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                    <div>
                        <p class="font-medium">${sale.customer || 'عميل نقدي'}</p>
                        <p class="text-xs text-muted-foreground">${sale.date || ''} ${sale.time || ''}</p>
                    </div>
                    <p class="font-bold text-primary">${(parseFloat(sale.total) || 0).toFixed(2)} EGP</p>
                </div>
            `).join('');
        }
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderDashboardStats();
});
