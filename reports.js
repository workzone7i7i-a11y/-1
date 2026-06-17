// Reports Page
let reportsDateFilter = 'month';
let barChart = null;
let lineChart = null;

function round2(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function loadReportsData() {
    const sales = DataStorage.getSales();
    const returns = DataStorage.getReturns();
    const purchases = DataStorage.getPurchases();
    const products = DataStorage.getProducts();
    
    return { sales, returns, purchases, products };
}

function calculateReports(filter = 'month') {
    const { sales, returns, purchases, products } = loadReportsData();
    
    let startDate, endDate;
    const now = new Date();
    
    switch(filter) {
        case 'today':
            startDate = now.toISOString().split('T')[0];
            endDate = startDate;
            break;
        case 'week':
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            startDate = weekStart.toISOString().split('T')[0];
            endDate = now.toISOString().split('T')[0];
            break;
        case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
            endDate = now.toISOString().split('T')[0];
            break;
        case 'year':
            startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
            endDate = now.toISOString().split('T')[0];
            break;
        default:
            startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
            endDate = now.toISOString().split('T')[0];
    }
    
    const filteredSales = sales.filter(s => s.date >= startDate && s.date <= endDate);
    const filteredReturns = returns.filter(r => r.date >= startDate && r.date <= endDate);
    const filteredPurchases = purchases.filter(p => p.date >= startDate && p.date <= endDate);
    
    const totalSales = round2(filteredSales.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0));
    const totalReturns = round2(filteredReturns.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0));
    const totalPurchases = round2(filteredPurchases.reduce((sum, p) => sum + (parseFloat(p.total) || 0), 0));
    
    // Calculate profit/loss
    // Profit = (Sales - Returns) - (Purchase Cost of Sold Items)
    let purchaseCostOfSales = 0;
    filteredSales.forEach(sale => {
        if (sale.items) {
            sale.items.forEach(item => {
                const product = products.find(p => p.id === item.productId);
                const unitCost = parseFloat(item.purchasePrice || product?.purchasePrice || 0);
                purchaseCostOfSales += unitCost * (parseFloat(item.quantity) || 0);
            });
        }
    });
    purchaseCostOfSales = round2(purchaseCostOfSales);
    
    const netSales = round2(totalSales - totalReturns);
    const profit = round2(netSales - purchaseCostOfSales);
    const loss = round2(profit < 0 ? Math.abs(profit) : 0);
    const netProfit = round2(profit > 0 ? profit : 0);
    
    // Stock value
    const stockValue = round2(products.reduce((sum, p) => sum + ((p.purchasePrice || 0) * (p.stock || 0)), 0));
    
    // Daily breakdown
    const dailyData = {};
    filteredSales.forEach(sale => {
        if (!dailyData[sale.date]) {
            dailyData[sale.date] = { sales: 0, returns: 0, purchases: 0, profit: 0 };
        }
        dailyData[sale.date].sales = round2(dailyData[sale.date].sales + (parseFloat(sale.total) || 0));
    });
    filteredReturns.forEach(ret => {
        if (!dailyData[ret.date]) {
            dailyData[ret.date] = { sales: 0, returns: 0, purchases: 0, profit: 0 };
        }
        dailyData[ret.date].returns = round2(dailyData[ret.date].returns + (parseFloat(ret.amount) || 0));
    });
    filteredPurchases.forEach(pur => {
        if (!dailyData[pur.date]) {
            dailyData[pur.date] = { sales: 0, returns: 0, purchases: 0, profit: 0 };
        }
        dailyData[pur.date].purchases = round2(dailyData[pur.date].purchases + (parseFloat(pur.total) || 0));
    });
    
    // Calculate daily profit
    Object.keys(dailyData).forEach(date => {
        const daySales = filteredSales.filter(s => s.date === date);
        let dayPurchaseCost = 0;
        daySales.forEach(sale => {
            if (sale.items) {
                sale.items.forEach(item => {
                    const product = products.find(p => p.id === item.productId);
                    const unitCost = parseFloat(item.purchasePrice || product?.purchasePrice || 0);
                    dayPurchaseCost += unitCost * (parseFloat(item.quantity) || 0);
                });
            }
        });
        dayPurchaseCost = round2(dayPurchaseCost);
        dailyData[date].profit = round2((dailyData[date].sales - dailyData[date].returns) - dayPurchaseCost);
    });
    
    return {
        totalSales,
        totalReturns,
        totalPurchases,
        netSales,
        profit,
        loss,
        netProfit,
        stockValue,
        dailyData: Object.keys(dailyData).sort().map(date => ({
            date,
            ...dailyData[date]
        })),
        filteredSales,
        filteredReturns,
        filteredPurchases
    };
}

function getFilterLabel(filter) {
    const labels = {
        today: 'اليوم',
        week: 'هذا الأسبوع',
        month: 'هذا الشهر',
        year: 'هذا العام'
    };
    return labels[filter] || 'هذا الشهر';
}

function renderReportsPage() {
    const reports = calculateReports(reportsDateFilter);
    const filterLabel = getFilterLabel(reportsDateFilter);

    const totalSalesEl = document.getElementById('total-sales');
    const totalReturnsEl = document.getElementById('total-returns-amount');
    const totalPurchasesEl = document.getElementById('total-purchases');
    const stockValueEl = document.getElementById('stock-value');
    const monthlyProfitEl = document.getElementById('monthly-profit');
    const monthlyLossEl = document.getElementById('monthly-loss');
    const dailyContainer = document.getElementById('daily-reports-container');

    if (totalSalesEl) totalSalesEl.textContent = `${reports.totalSales.toFixed(2)} EGP`;
    if (totalReturnsEl) totalReturnsEl.textContent = `${reports.totalReturns.toFixed(2)} EGP`;
    if (totalPurchasesEl) totalPurchasesEl.textContent = `${reports.totalPurchases.toFixed(2)} EGP`;
    if (stockValueEl) stockValueEl.textContent = `${reports.stockValue.toFixed(2)} EGP`;
    if (monthlyProfitEl) monthlyProfitEl.textContent = `${reports.netProfit.toFixed(2)} EGP`;
    if (monthlyLossEl) monthlyLossEl.textContent = `${reports.loss.toFixed(2)} EGP`;

    if (monthlyProfitEl) monthlyProfitEl.classList.toggle('text-red-600', reports.netProfit === 0 && reports.loss > 0);

    if (dailyContainer) {
        if (reports.dailyData.length === 0) {
            dailyContainer.innerHTML = `
                <div class="text-center py-12 text-muted-foreground">
                    <p>لا توجد بيانات لفترة: ${filterLabel}</p>
                </div>
            `;
        } else {
            dailyContainer.innerHTML = `
                <div class="mb-3 text-sm text-muted-foreground">عرض البيانات لفترة: ${filterLabel}</div>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead>
                            <tr class="border-b border-border">
                                <th class="text-right p-3 text-sm font-medium">التاريخ</th>
                                <th class="text-right p-3 text-sm font-medium">إجمالي المبيعات</th>
                                <th class="text-right p-3 text-sm font-medium">إجمالي المرتجعات</th>
                                <th class="text-right p-3 text-sm font-medium">إجمالي المشتريات</th>
                                <th class="text-right p-3 text-sm font-medium">الربح/الخسارة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reports.dailyData.map(day => `
                                <tr class="border-b border-border hover:bg-secondary/50">
                                    <td class="p-3 font-medium">${day.date}</td>
                                    <td class="p-3">${day.sales.toFixed(2)} EGP</td>
                                    <td class="p-3 text-red-600">${day.returns.toFixed(2)} EGP</td>
                                    <td class="p-3">${day.purchases.toFixed(2)} EGP</td>
                                    <td class="p-3 font-bold ${day.profit >= 0 ? 'text-green-600' : 'text-red-600'}">
                                        ${day.profit >= 0 ? '+' : ''}${day.profit.toFixed(2)} EGP
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function setDateFilter(filter) {
    reportsDateFilter = filter;
    renderReportsPage();
}

function renderReports() {
    const reports = calculateReports(reportsDateFilter);
    
    return `
        <div class="space-y-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold">التقارير والإحصائيات</h1>
                    <p class="text-muted-foreground mt-1">تحليل شامل لأداء المتجر</p>
                </div>
                <div class="flex gap-3">
                    <select id="reports-date-filter" onchange="reportsDateFilter = this.value; document.getElementById('page-content').innerHTML = renderReports(); initReportsCharts();" class="w-40 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="today" ${reportsDateFilter === 'today' ? 'selected' : ''}>اليوم</option>
                        <option value="week" ${reportsDateFilter === 'week' ? 'selected' : ''}>هذا الأسبوع</option>
                        <option value="month" ${reportsDateFilter === 'month' ? 'selected' : ''}>هذا الشهر</option>
                        <option value="year" ${reportsDateFilter === 'year' ? 'selected' : ''}>هذا العام</option>
                    </select>
                    <button onclick="exportReportsToExcel()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors flex items-center gap-2">
                        <i data-lucide="download" class="w-4 h-4"></i>
                        تصدير إلى Excel
                    </button>
                    <button onclick="printReport()" class="px-4 py-2 border border-border rounded-md hover:bg-secondary transition-colors flex items-center gap-2">
                        <i data-lucide="printer" class="w-4 h-4"></i>
                        طباعة التقرير
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">إجمالي المبيعات</h3>
                        <i data-lucide="dollar-sign" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${reports.totalSales.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">${reports.filteredSales.length} فاتورة</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">صافي الربح</h3>
                        <i data-lucide="trending-up" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold ${reports.netProfit > 0 ? 'text-green-600' : 'text-red-600'}">${reports.netProfit.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">${reports.profit > 0 ? 'ربح' : 'خسارة'}</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">إجمالي المرتجعات</h3>
                        <i data-lucide="rotate-ccw" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold text-red-600">${reports.totalReturns.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">${reports.filteredReturns.length} مرتجع</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-muted-foreground">قيمة المخزون</h3>
                        <i data-lucide="package" class="w-5 h-5 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${reports.stockValue.toFixed(2)} EGP</div>
                    <p class="text-xs text-muted-foreground mt-1">القيمة الحالية</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-card border border-border rounded-lg p-6">
                    <h3 class="text-lg font-semibold mb-4">الربح الشهري</h3>
                    <div class="text-3xl font-bold ${reports.netProfit > 0 ? 'text-green-600' : 'text-red-600'}">
                        ${reports.netProfit > 0 ? '+' : ''}${reports.netProfit.toFixed(2)} EGP
                    </div>
                    <p class="text-sm text-muted-foreground mt-2">صافي الربح بعد خصم التكاليف</p>
                </div>

                <div class="bg-card border border-border rounded-lg p-6">
                    <h3 class="text-lg font-semibold mb-4">الخسارة الشهرية</h3>
                    <div class="text-3xl font-bold text-red-600">
                        ${reports.loss.toFixed(2)} EGP
                    </div>
                    <p class="text-sm text-muted-foreground mt-2">${reports.loss > 0 ? 'خسارة محققة' : 'لا توجد خسائر'}</p>
                </div>
            </div>

            <div class="bg-card border border-border rounded-lg">
                <div class="p-6 border-b border-border">
                    <h2 class="text-lg font-semibold">التفصيل اليومي</h2>
                </div>
                <div class="p-6">
                    ${reports.dailyData.length === 0 ? `
                        <div class="text-center py-12 text-muted-foreground">
                            <p>لا توجد بيانات للفترة المحددة</p>
                        </div>
                    ` : `
                    <div class="overflow-x-auto">
                        <table class="w-full">
                            <thead>
                                <tr class="border-b border-border">
                                    <th class="text-right p-3 text-sm font-medium">التاريخ</th>
                                    <th class="text-right p-3 text-sm font-medium">المبيعات</th>
                                    <th class="text-right p-3 text-sm font-medium">المرتجعات</th>
                                    <th class="text-right p-3 text-sm font-medium">المشتريات</th>
                                    <th class="text-right p-3 text-sm font-medium">الربح/الخسارة</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${reports.dailyData.map(day => `
                                    <tr class="border-b border-border hover:bg-secondary/50">
                                        <td class="p-3 font-medium">${day.date}</td>
                                        <td class="p-3">${day.sales.toFixed(2)} EGP</td>
                                        <td class="p-3 text-red-600">${day.returns.toFixed(2)} EGP</td>
                                        <td class="p-3">${day.purchases.toFixed(2)} EGP</td>
                                        <td class="p-3 font-bold ${day.profit > 0 ? 'text-green-600' : 'text-red-600'}">
                                            ${day.profit > 0 ? '+' : ''}${day.profit.toFixed(2)} EGP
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
    `;
}

function initReportsCharts() {
    // Charts can be added here if needed
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function exportReportsToExcel() {
    const reports = calculateReports(reportsDateFilter);
    
    if (reports.dailyData.length === 0) {
        alert('لا توجد بيانات للتصدير');
        return;
    }
    
    const headers = ['التاريخ', 'المبيعات', 'المرتجعات', 'المشتريات', 'الربح/الخسارة'];
    const data = reports.dailyData.map(day => ({
        'التاريخ': day.date,
        'المبيعات': day.sales.toFixed(2),
        'المرتجعات': day.returns.toFixed(2),
        'المشتريات': day.purchases.toFixed(2),
        'الربح/الخسارة': day.profit.toFixed(2)
    }));
    
    DataStorage.exportToCSV(data, `التقارير_${new Date().toISOString().split('T')[0]}.csv`, headers);
}

function printReport() {
    const reports = calculateReports(reportsDateFilter);
    const filterText = {
        'today': 'اليوم',
        'week': 'هذا الأسبوع',
        'month': 'هذا الشهر',
        'year': 'هذا العام'
    }[reportsDateFilter] || 'هذا الشهر';
    
    const reportHTML = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>تقرير - سنتر الجعلي</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Cairo', 'Arial', sans-serif; padding: 20px; direction: rtl; }
        .report-container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 20px; }
        .header h1 { font-size: 28px; margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; }
        .summary-item { padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
        .summary-item h3 { font-size: 14px; color: #666; margin-bottom: 10px; }
        .summary-item .value { font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px; text-align: right; border-bottom: 1px solid #ddd; }
        th { background-color: #f5f5f5; font-weight: bold; }
        @media print { body { padding: 0; } .report-container { padding: 20px; } }
    </style>
</head>
<body>
    <div class="report-container">
        <div class="header">
            <h1>سنتر الجعلي</h1>
            <p>تقرير الأداء المالي</p>
            <p>الفترة: ${filterText}</p>
            <p>التاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
        </div>
        
        <div class="summary">
            <div class="summary-item">
                <h3>إجمالي المبيعات</h3>
                <div class="value">${reports.totalSales.toFixed(2)} EGP</div>
            </div>
            <div class="summary-item">
                <h3>صافي الربح</h3>
                <div class="value" style="color: ${reports.netProfit > 0 ? 'green' : 'red'}">${reports.netProfit.toFixed(2)} EGP</div>
            </div>
            <div class="summary-item">
                <h3>إجمالي المرتجعات</h3>
                <div class="value" style="color: red">${reports.totalReturns.toFixed(2)} EGP</div>
            </div>
            <div class="summary-item">
                <h3>إجمالي المشتريات</h3>
                <div class="value">${reports.totalPurchases.toFixed(2)} EGP</div>
            </div>
            <div class="summary-item">
                <h3>قيمة المخزون</h3>
                <div class="value">${reports.stockValue.toFixed(2)} EGP</div>
            </div>
            <div class="summary-item">
                <h3>الخسارة</h3>
                <div class="value" style="color: red">${reports.loss.toFixed(2)} EGP</div>
            </div>
        </div>
        
        <h2 style="margin-top: 30px; margin-bottom: 15px;">التفصيل اليومي</h2>
        <table>
            <thead>
                <tr>
                    <th>التاريخ</th>
                    <th>المبيعات</th>
                    <th>المرتجعات</th>
                    <th>المشتريات</th>
                    <th>الربح/الخسارة</th>
                </tr>
            </thead>
            <tbody>
                ${reports.dailyData.map(day => `
                    <tr>
                        <td>${day.date}</td>
                        <td>${day.sales.toFixed(2)} EGP</td>
                        <td style="color: red">${day.returns.toFixed(2)} EGP</td>
                        <td>${day.purchases.toFixed(2)} EGP</td>
                        <td style="color: ${day.profit > 0 ? 'green' : 'red'}; font-weight: bold">
                            ${day.profit > 0 ? '+' : ''}${day.profit.toFixed(2)} EGP
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
</body>
</html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(reportHTML);
    printWindow.document.close();
    printWindow.onload = function() {
        printWindow.print();
    };
}

// Make functions globally available
window.exportReportsToExcel = exportReportsToExcel;
window.printReport = printReport;
window.initReportsCharts = initReportsCharts;
window.setDateFilter = setDateFilter;

document.addEventListener('DOMContentLoaded', () => {
    renderReportsPage();
});
