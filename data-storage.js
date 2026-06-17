// Data Storage Utility - Using localStorage
const DataStorage = {
    // Products
    getProducts() {
        const data = localStorage.getItem('products');
        return data ? JSON.parse(data) : [];
    },
    saveProducts(products) {
        localStorage.setItem('products', JSON.stringify(products));
    },
    
    // Sales/Invoices
    getSales() {
        const data = localStorage.getItem('sales');
        return data ? JSON.parse(data) : [];
    },
    saveSales(sales) {
        localStorage.setItem('sales', JSON.stringify(sales));
    },
    
    // Returns
    getReturns() {
        const data = localStorage.getItem('returns');
        return data ? JSON.parse(data) : [];
    },
    saveReturns(returns) {
        localStorage.setItem('returns', JSON.stringify(returns));
    },
    
    // Appointments
    getAppointments() {
        const data = localStorage.getItem('appointments');
        return data ? JSON.parse(data) : [];
    },
    saveAppointments(appointments) {
        localStorage.setItem('appointments', JSON.stringify(appointments));
    },
    
    // Purchases
    getPurchases() {
        const data = localStorage.getItem('purchases');
        return data ? JSON.parse(data) : [];
    },
    savePurchases(purchases) {
        localStorage.setItem('purchases', JSON.stringify(purchases));
    },
    
    // Employees
    getEmployees() {
        const data = localStorage.getItem('employees');
        return data ? JSON.parse(data) : [];
    },
    saveEmployees(employees) {
        localStorage.setItem('employees', JSON.stringify(employees));
    },
    
    // Generate IDs
    generateId(prefix = 'ID') {
        return prefix + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    },
    
    // Export to CSV
    exportToCSV(data, filename, headers) {
        if (!data || data.length === 0) {
            alert('لا توجد بيانات للتصدير');
            return;
        }
        
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => {
                const value = row[header] || '';
                return `"${String(value).replace(/"/g, '""')}"`;
            }).join(','))
        ].join('\n');
        
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};


