// Navigation functionality
let currentPage = 'dashboard';

function navigateToPage(page) {
    currentPage = page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active', 'bg-primary', 'text-primary-foreground');
        item.classList.add('text-foreground');
    });
    
    const activeNav = document.querySelector(`[data-page="${page}"]`);
    if (activeNav) {
        activeNav.classList.add('active', 'bg-primary', 'text-primary-foreground');
        activeNav.classList.remove('text-foreground');
    }
    
    // Load page content
    loadPageContent(page);
}

function loadPageContent(page) {
    const contentDiv = document.getElementById('page-content');
    
    // Load the appropriate page module
    switch(page) {
        case 'dashboard':
            if (typeof renderDashboard === 'function') {
                contentDiv.innerHTML = renderDashboard();
            }
            break;
        case 'pos':
            if (typeof renderPOS === 'function') {
                contentDiv.innerHTML = renderPOS();
            }
            break;
        case 'products':
            if (typeof renderProducts === 'function') {
                contentDiv.innerHTML = renderProducts();
            }
            break;
        case 'sales':
            if (typeof renderSales === 'function') {
                contentDiv.innerHTML = renderSales();
            }
            break;
        case 'returns':
            if (typeof renderReturns === 'function') {
                contentDiv.innerHTML = renderReturns();
            }
            break;
        case 'appointments':
            if (typeof renderAppointments === 'function') {
                contentDiv.innerHTML = renderAppointments();
            }
            break;
        case 'inventory':
            if (typeof renderInventory === 'function') {
                contentDiv.innerHTML = renderInventory();
            }
            break;
        case 'purchases':
            if (typeof renderPurchases === 'function') {
                contentDiv.innerHTML = renderPurchases();
            }
            break;
        case 'employees':
            if (typeof renderEmployees === 'function') {
                contentDiv.innerHTML = renderEmployees();
            }
            break;
        case 'reports':
            if (typeof renderReports === 'function') {
                contentDiv.innerHTML = renderReports();
                // Initialize charts for reports page
                if (typeof initReportsCharts === 'function') {
                    initReportsCharts();
                }
            }
            break;
        case 'settings':
            if (typeof renderSettings === 'function') {
                contentDiv.innerHTML = renderSettings();
            }
            break;
        default:
            contentDiv.innerHTML = '<p>الصفحة غير موجودة</p>';
    }
    
    // Reinitialize icons after content change
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Initialize navigation
document.addEventListener('DOMContentLoaded', () => {
    // Add click handlers to nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.getAttribute('data-page');
            if (page) {
                navigateToPage(page);
            }
        });
    });
    
    // Load initial page
    navigateToPage('dashboard');
});
