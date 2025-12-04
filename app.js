/**
 * EduLife Finance - Enterprise Edition Logic (Ultimate)
 */

// State
let allTransactions = JSON.parse(localStorage.getItem('edulife_transactions')) || [];
let recurringRules = JSON.parse(localStorage.getItem('edulife_recurring')) || [];
let currentFilter = 'ALL'; // ALL, THIS_MONTH, LAST_MONTH
let budgetLimit = parseFloat(localStorage.getItem('edulife_budget')) || 50000;
let trendChartInstance = null;
let expenseChartInstance = null;

// DOM Elements
const transactionForm = document.getElementById('transactionForm');
const smartCategorySelect = document.getElementById('smartCategory');

// Initialize
function init() {
    checkRecurringTransactions(); // Auto-generate due transactions
    updateSmartCategories();
    renderCategoryLists();
    document.getElementById('budgetLimit').value = budgetLimit;
    applyFilter(); // Renders reports based on default filter
    transactionForm.addEventListener('submit', handleTransactionSubmit);
}

// --- Ultimate Features: Recurring Engine ---

function checkRecurringTransactions() {
    const today = new Date();
    let added = false;

    recurringRules.forEach(rule => {
        let nextDue = new Date(rule.nextDueDate);

        // While nextDue is today or in the past
        while (nextDue <= today) {
            // Create Transaction
            const transaction = {
                id: Date.now() + Math.random(), // Ensure unique ID
                date: nextDue.toISOString().split('T')[0],
                type: rule.type,
                accountCode: rule.accountCode,
                amount: rule.amount,
                description: rule.description + " (Auto-Recurring)",
                payee: rule.payee,
                flow: rule.flow,
                receipt: null // No receipt for auto-generated
            };

            allTransactions.push(transaction);
            added = true;

            // Advance Date by 1 Month
            nextDue.setMonth(nextDue.getMonth() + 1);
        }
        rule.nextDueDate = nextDue.toISOString().split('T')[0];
    });

    if (added) {
        saveData();
        alert("Recurring transactions have been auto-generated!");
    }
}

// --- Ultimate Features: Image Compression ---

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const maxWidth = 800;
                const scaleSize = maxWidth / img.width;
                canvas.width = maxWidth;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                // Compress to JPEG 0.7 quality
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        };
        reader.onerror = (error) => reject(error);
    });
}

// --- UI Logic: Tabs & Filters ---

window.switchTab = function (tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    const tabs = document.querySelectorAll('.nav-tab');
    if (tabId === 'dashboard') tabs[0].classList.add('active');
    if (tabId === 'entry') tabs[1].classList.add('active');
    if (tabId === 'reports') tabs[2].classList.add('active');
    if (tabId === 'settings') tabs[3].classList.add('active');

    if (tabId === 'dashboard') renderCharts(getFilteredTransactions());
};

window.setFilter = function (filterType) {
    currentFilter = filterType;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    applyFilter();
};

function getFilteredTransactions() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return allTransactions.filter(t => {
        const tDate = new Date(t.date);
        if (currentFilter === 'ALL') return true;
        if (currentFilter === 'THIS_MONTH') {
            return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        }
        if (currentFilter === 'LAST_MONTH') {
            const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
            const year = currentMonth === 0 ? currentYear - 1 : currentYear;
            return tDate.getMonth() === lastMonth && tDate.getFullYear() === year;
        }
        return true;
    });
}

function applyFilter() {
    const filtered = getFilteredTransactions();
    renderReports(filtered);
    renderCharts(filtered);
    updateBudgetTracker();
}

// --- Smart Automation: Predictive Entry ---
const PREDICTION_RULES = [
    { keywords: ['fee', 'tuition', 'admission', 'student'], flow: 'IN', cat: 'fee' },
    { keywords: ['salary', 'bonus', 'wage', 'staff'], flow: 'OUT', cat: 'salary' },
    { keywords: ['rent', 'office'], flow: 'OUT', cat: 'rent' },
    { keywords: ['bill', 'electric', 'water', 'internet', 'wifi'], flow: 'OUT', cat: 'utility' },
    { keywords: ['ad', 'marketing', 'promo', 'facebook'], flow: 'OUT', cat: 'marketing' },
    { keywords: ['tea', 'snack', 'food', 'lunch'], flow: 'OUT', cat: 'snacks' },
    { keywords: ['pc', 'computer', 'laptop', 'chair', 'table', 'furniture'], flow: 'OUT', cat: 'asset' },
    { keywords: ['loan', 'borrow'], flow: 'IN', cat: 'loan_in' },
    { keywords: ['repay', 'installment'], flow: 'OUT', cat: 'loan_repay' }
];

window.predictCategory = function () {
    const desc = document.getElementById('description').value.toLowerCase();
    const match = PREDICTION_RULES.find(rule => rule.keywords.some(k => desc.includes(k)));

    if (match) {
        const flowRadio = document.querySelector(`input[name="flow"][value="${match.flow}"]`);
        if (!flowRadio.checked) {
            flowRadio.checked = true;
            updateSmartCategories();
        }
        smartCategorySelect.value = match.cat;
    }
};

window.updateSmartCategories = function () {
    const flow = document.querySelector('input[name="flow"]:checked').value;
    const categories = flow === 'IN' ? window.FinanceCore.SMART_CATEGORIES.IN : window.FinanceCore.SMART_CATEGORIES.OUT;

    smartCategorySelect.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.label;
        smartCategorySelect.appendChild(option);
    });
};

async function handleTransactionSubmit(e) {
    e.preventDefault();

    const date = document.getElementById('date').value;
    const flow = document.querySelector('input[name="flow"]:checked').value;
    const categoryId = smartCategorySelect.value;
    const amount = parseFloat(document.getElementById('amount').value);
    const description = document.getElementById('description').value;
    const payee = document.getElementById('payee').value;
    const isRecurring = document.getElementById('isRecurring').checked;
    const fileInput = document.getElementById('receiptFile');

    if (!date || !categoryId || isNaN(amount)) {
        alert("Please fill all fields correctly.");
        return;
    }

    const resolved = window.FinanceCore.resolveSmartTransaction(flow, categoryId);
    if (!resolved) {
        alert("Error resolving transaction type.");
        return;
    }

    // Handle Image Upload
    let receiptData = null;
    if (fileInput.files.length > 0) {
        try {
            receiptData = await compressImage(fileInput.files[0]);
        } catch (err) {
            alert("Error processing image.");
            return;
        }
    }

    const transaction = {
        id: Date.now(),
        date,
        type: resolved.type,
        accountCode: resolved.code,
        amount,
        description,
        payee,
        flow,
        receipt: receiptData
    };

    allTransactions.push(transaction);

    // Handle Recurring Rule
    if (isRecurring) {
        const nextDate = new Date(date);
        nextDate.setMonth(nextDate.getMonth() + 1); // Next due date is next month

        const rule = {
            id: Date.now(),
            description,
            payee,
            amount,
            flow,
            accountCode: resolved.code,
            type: resolved.type,
            nextDueDate: nextDate.toISOString().split('T')[0]
        };
        recurringRules.push(rule);
        alert("Recurring rule set! This transaction will be auto-added monthly.");
    }

    saveData();
    applyFilter();

    const currentDate = document.getElementById('date').value;
    transactionForm.reset();
    document.getElementById('date').value = currentDate;
    document.querySelector('input[name="flow"][value="IN"]').checked = true;
    updateSmartCategories();
    alert("Transaction Recorded!");
}

function saveData() {
    localStorage.setItem('edulife_transactions', JSON.stringify(allTransactions));
    localStorage.setItem('edulife_recurring', JSON.stringify(recurringRules));
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT' }).format(num);
}

// --- Enterprise Features: Budgeting & Data ---

window.updateBudgetLimit = function () {
    budgetLimit = parseFloat(document.getElementById('budgetLimit').value) || 0;
    localStorage.setItem('edulife_budget', budgetLimit);
    updateBudgetTracker();
};

function updateBudgetTracker() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyExpenses = allTransactions.reduce((sum, t) => {
        const tDate = new Date(t.date);
        if (t.type === 'Expense' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
            return sum + t.amount;
        }
        return sum;
    }, 0);

    const percent = budgetLimit > 0 ? (monthlyExpenses / budgetLimit) * 100 : 0;
    const progressBar = document.getElementById('budgetProgress');
    const label = document.getElementById('budgetLabel');
    const alert = document.getElementById('budgetAlert');

    progressBar.style.width = `${Math.min(percent, 100)}%`;
    label.textContent = `${formatCurrency(monthlyExpenses)} / ${formatCurrency(budgetLimit)}`;

    progressBar.className = 'progress-fill';
    alert.textContent = "";

    if (percent >= 100) {
        progressBar.classList.add('danger');
        alert.textContent = "⚠️ Budget Exceeded!";
        alert.style.color = "var(--danger)";
    } else if (percent >= 80) {
        progressBar.classList.add('warning');
        alert.textContent = "⚠️ Approaching Limit";
        alert.style.color = "#fbbf24";
    }
}

window.backupData = function () {
    const backup = {
        transactions: allTransactions,
        recurring: recurringRules,
        coa: window.FinanceCore.COA,
        smartCats: window.FinanceCore.SMART_CATEGORIES
    };
    const dataStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduLife_FullBackup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
};

window.restoreData = function (input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result);
            // Handle legacy backup (array only) vs new backup (object)
            if (Array.isArray(data)) {
                allTransactions = data;
            } else if (data.transactions) {
                allTransactions = data.transactions;
                recurringRules = data.recurring || [];
                // Restore dynamic COA if present
                if (data.coa) localStorage.setItem('edulife_coa', JSON.stringify(data.coa));
                if (data.smartCats) localStorage.setItem('edulife_smart_cats', JSON.stringify(data.smartCats));
                location.reload(); // Reload to apply COA changes
                return;
            }

            saveData();
            applyFilter();
            alert("Data Restored Successfully!");
        } catch (err) {
            alert("Error reading file.");
        }
    };
    reader.readAsText(file);
};

window.exportToExcel = function () {
    let csv = "Date,Description,Payee,Category,Type,Flow,Amount\n";
    allTransactions.forEach(t => {
        const acc = window.FinanceCore.getAccountDetails(t.accountCode);
        const category = acc ? acc.name : t.accountCode;
        const payee = t.payee ? t.payee.replace(/,/g, ' ') : ''; // Escape commas
        csv += `${t.date},"${t.description}",${payee},${category},${t.type},${t.flow},${t.amount}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduLife_Transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
};

// --- Dynamic Category Management ---

window.renderCategoryLists = function () {
    const listIn = document.getElementById('catListIn');
    const listOut = document.getElementById('catListOut');

    listIn.innerHTML = '';
    listOut.innerHTML = '';

    window.FinanceCore.SMART_CATEGORIES.IN.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'cat-item';
        div.innerHTML = `<span>${cat.label}</span> <button class="btn-delete" onclick="removeCategory('${cat.id}', 'IN')">Delete</button>`;
        listIn.appendChild(div);
    });

    window.FinanceCore.SMART_CATEGORIES.OUT.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'cat-item';
        div.innerHTML = `<span>${cat.label}</span> <button class="btn-delete" onclick="removeCategory('${cat.id}', 'OUT')">Delete</button>`;
        listOut.appendChild(div);
    });
};

window.addNewCategory = function () {
    const name = document.getElementById('newCatName').value.trim();
    const type = document.getElementById('newCatType').value;

    if (!name) { alert("Please enter a name."); return; }

    window.FinanceCore.addCategory(name, type);
    document.getElementById('newCatName').value = '';
    renderCategoryLists();
    updateSmartCategories();
    alert("Category Added!");
};

window.removeCategory = function (id, flow) {
    if (!confirm("Are you sure? This will hide this category from future entries.")) return;

    const success = window.FinanceCore.deleteCategory(id, flow);
    if (success) {
        renderCategoryLists();
        updateSmartCategories();
    } else {
        alert("Error deleting category.");
    }
};

window.viewReceipt = function (id) {
    const t = allTransactions.find(t => t.id == id);
    if (t && t.receipt) {
        document.getElementById('modalImage').src = t.receipt;
        document.getElementById('imageModal').style.display = 'flex';
    } else {
        alert("No receipt attached.");
    }
};


// --- Rendering (Professional) ---

function renderReports(transactions) {
    const incomeStmt = window.FinanceCore.generateIncomeStatement(transactions);
    const balanceSheet = window.FinanceCore.generateBalanceSheet(transactions);
    const cashFlow = window.FinanceCore.generateCashFlow(transactions);

    // Dashboard Stats
    document.getElementById('dashNetProfit').textContent = formatCurrency(incomeStmt.netProfit);
    document.getElementById('dashNetProfit').className = incomeStmt.netProfit >= 0 ? 'text-success' : 'text-danger';
    document.getElementById('dashCashBalance').textContent = formatCurrency(balanceSheet.assets.current.items["Cash / Bank"] || 0);

    // --- Income Statement (Detailed) ---
    document.getElementById('totalRevenue').textContent = formatCurrency(incomeStmt.revenue.total);
    document.getElementById('totalExpenses').textContent = formatCurrency(incomeStmt.expenses.total);

    const netProfitEl = document.getElementById('netProfit');
    netProfitEl.textContent = formatCurrency(incomeStmt.netProfit);
    netProfitEl.className = incomeStmt.netProfit >= 0 ? 'text-success' : 'text-danger';

    // --- Balance Sheet (Classified) ---
    const assetList = document.getElementById('assetList');
    assetList.innerHTML = '';

    // Current Assets
    if (Object.keys(balanceSheet.assets.current.items).length > 0) {
        assetList.innerHTML += `<div style="font-weight:600; font-size:0.9rem; margin-top:5px;">Current Assets</div>`;
        for (const [name, amount] of Object.entries(balanceSheet.assets.current.items)) {
            if (amount !== 0) assetList.innerHTML += `<div class="report-row small"><span>${name}</span><span>${formatCurrency(amount)}</span></div>`;
        }
    }
    // Non-Current Assets
    if (Object.keys(balanceSheet.assets.nonCurrent.items).length > 0) {
        assetList.innerHTML += `<div style="font-weight:600; font-size:0.9rem; margin-top:5px;">Non-Current Assets</div>`;
        for (const [name, amount] of Object.entries(balanceSheet.assets.nonCurrent.items)) {
            if (amount !== 0) assetList.innerHTML += `<div class="report-row small"><span>${name}</span><span>${formatCurrency(amount)}</span></div>`;
        }
    }
    document.getElementById('totalAssets').textContent = formatCurrency(balanceSheet.assets.current.total + balanceSheet.assets.nonCurrent.total);

    const liabilityList = document.getElementById('liabilityList');
    liabilityList.innerHTML = '';

    // Liabilities
    if (Object.keys(balanceSheet.liabilities.current.items).length > 0) {
        liabilityList.innerHTML += `<div style="font-weight:600; font-size:0.9rem; margin-top:5px;">Current Liabilities</div>`;
        for (const [name, amount] of Object.entries(balanceSheet.liabilities.current.items)) {
            if (amount !== 0) liabilityList.innerHTML += `<div class="report-row small"><span>${name}</span><span>${formatCurrency(amount)}</span></div>`;
        }
    }

    // Equity
    liabilityList.innerHTML += `<div style="font-weight:600; font-size:0.9rem; margin-top:5px;">Equity</div>`;
    if (balanceSheet.retainedEarnings !== 0) {
        liabilityList.innerHTML += `<div class="report-row small"><span>Retained Earnings</span><span>${formatCurrency(balanceSheet.retainedEarnings)}</span></div>`;
    }

    document.getElementById('totalLiabEquity').textContent = formatCurrency(
        balanceSheet.liabilities.current.total + balanceSheet.liabilities.longTerm.total + balanceSheet.equity.total + balanceSheet.retainedEarnings
    );


    // --- Cash Flow ---
    document.getElementById('cfOperating').textContent = formatCurrency(cashFlow.operating.inflow - cashFlow.operating.outflow);
    document.getElementById('cfInvesting').textContent = formatCurrency(cashFlow.investing.inflow - cashFlow.investing.outflow);
    document.getElementById('cfFinancing').textContent = formatCurrency(cashFlow.financing.inflow - cashFlow.financing.outflow);
    document.getElementById('netCashFlow').textContent = formatCurrency(cashFlow.netCashFlow);

    // History
    const historyList = document.getElementById('transactionHistory');
    historyList.innerHTML = '';
    transactions.slice().reverse().slice(0, 10).forEach(t => {
        const acc = window.FinanceCore.getAccountDetails(t.accountCode);
        const payee = t.payee ? `<br><small style="color:var(--text-muted)">${t.payee}</small>` : '';
        const receiptBtn = t.receipt ? `<button onclick="viewReceipt('${t.id}')" style="padding:2px 5px; font-size:0.7rem;">View Receipt</button>` : '';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${t.date}</td>
            <td>${t.description} ${payee}</td>
            <td>${acc ? acc.name : t.accountCode}</td>
            <td class="text-right">${formatCurrency(t.amount)}</td>
            <td>${receiptBtn}</td>
        `;
        historyList.appendChild(row);
    });
}

function renderCharts(transactions) {
    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    const ctxExpense = document.getElementById('expenseChart').getContext('2d');

    const incomeStmt = window.FinanceCore.generateIncomeStatement(transactions);

    // Expense Breakdown
    const expenseData = incomeStmt.expenses.items;

    if (trendChartInstance) trendChartInstance.destroy();
    if (expenseChartInstance) expenseChartInstance.destroy();

    trendChartInstance = new Chart(ctxTrend, {
        type: 'bar',
        data: {
            labels: ['Revenue', 'Expenses', 'Net Profit'],
            datasets: [{
                label: 'Amount (BDT)',
                data: [incomeStmt.revenue.total, incomeStmt.expenses.total, incomeStmt.netProfit],
                backgroundColor: ['#10b981', '#ef4444', '#4f46e5']
            }]
        },
        options: { responsive: true }
    });

    expenseChartInstance = new Chart(ctxExpense, {
        type: 'doughnut',
        data: {
            labels: Object.keys(expenseData),
            datasets: [{
                data: Object.values(expenseData),
                backgroundColor: ['#f472b6', '#fbbf24', '#60a5fa', '#a78bfa', '#34d399']
            }]
        },
        options: { responsive: true }
    });
}

// PDF Generation (Professional Detailed)
window.downloadPDF = function (reportType) {
    if (!window.jspdf) { alert("PDF library not loaded."); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const filtered = getFilteredTransactions();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229);
    doc.text("EduLife Finance", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Professional Financial Report", 14, 26);
    doc.text(`Generated: ${new Date().toLocaleString()} | Filter: ${currentFilter}`, 14, 32);
    doc.line(14, 35, 196, 35);

    let head = [], bodyData = [];
    let title = "";

    if (reportType === 'journal') {
        title = "Detailed Transaction Journal";
        head = [['Date', 'Description', 'Payee', 'Category', 'Flow', 'Amount']];
        filtered.slice().reverse().forEach(t => {
            const acc = window.FinanceCore.getAccountDetails(t.accountCode);
            bodyData.push([t.date, t.description, t.payee || '-', acc ? acc.name : t.accountCode, t.flow, formatCurrency(t.amount)]);
        });
    } else if (reportType === 'income') {
        title = "Detailed Income Statement";
        const data = window.FinanceCore.generateIncomeStatement(filtered);
        head = [['Particulars', 'Amount']];

        // Revenue Section
        bodyData.push([{ content: 'REVENUE', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        for (const [name, amount] of Object.entries(data.revenue.items)) {
            bodyData.push([name, formatCurrency(amount)]);
        }
        bodyData.push([{ content: `Total Revenue: ${formatCurrency(data.revenue.total)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Expense Section
        bodyData.push([{ content: 'OPERATING EXPENSES', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        for (const [name, amount] of Object.entries(data.expenses.items)) {
            bodyData.push([name, formatCurrency(amount)]);
        }
        bodyData.push([{ content: `Total Expenses: ${formatCurrency(data.expenses.total)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Net Profit
        bodyData.push([{ content: `NET PROFIT / (LOSS): ${formatCurrency(data.netProfit)}`, colSpan: 2, styles: { fillColor: [220, 255, 220], fontStyle: 'bold', halign: 'center', fontSize: 12 } }]);

    } else if (reportType === 'balance') {
        title = "Classified Balance Sheet";
        const data = window.FinanceCore.generateBalanceSheet(filtered);
        head = [['Particulars', 'Amount']];

        // Assets
        bodyData.push([{ content: 'ASSETS', colSpan: 2, styles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' } }]);

        bodyData.push([{ content: 'Current Assets', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        for (const [name, amount] of Object.entries(data.assets.current.items)) {
            bodyData.push([name, formatCurrency(amount)]);
        }

        bodyData.push([{ content: 'Non-Current Assets', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        for (const [name, amount] of Object.entries(data.assets.nonCurrent.items)) {
            bodyData.push([name, formatCurrency(amount)]);
        }
        bodyData.push([{ content: `TOTAL ASSETS: ${formatCurrency(data.assets.current.total + data.assets.nonCurrent.total)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Liabilities
        bodyData.push([{ content: 'LIABILITIES', colSpan: 2, styles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' } }]);

        bodyData.push([{ content: 'Current Liabilities', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        for (const [name, amount] of Object.entries(data.liabilities.current.items)) {
            bodyData.push([name, formatCurrency(amount)]);
        }
        bodyData.push([{ content: `TOTAL LIABILITIES: ${formatCurrency(data.liabilities.current.total)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Equity
        bodyData.push([{ content: 'EQUITY', colSpan: 2, styles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' } }]);
        if (data.retainedEarnings !== 0) {
            bodyData.push(['Retained Earnings', formatCurrency(data.retainedEarnings)]);
        }
        bodyData.push([{ content: `TOTAL EQUITY: ${formatCurrency(data.retainedEarnings)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

    } else if (reportType === 'cashflow') {
        title = "Detailed Cash Flow Statement";
        const data = window.FinanceCore.generateCashFlow(filtered);
        head = [['Particulars', 'Amount']];

        // Operating
        bodyData.push([{ content: 'Cash Flow from Operating Activities', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        data.operating.items.forEach(item => bodyData.push([item.name, formatCurrency(item.amount)]));
        bodyData.push([{ content: `Net Cash from Operating: ${formatCurrency(data.operating.inflow - data.operating.outflow)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Investing
        bodyData.push([{ content: 'Cash Flow from Investing Activities', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        data.investing.items.forEach(item => bodyData.push([item.name, formatCurrency(item.amount)]));
        bodyData.push([{ content: `Net Cash from Investing: ${formatCurrency(data.investing.inflow - data.investing.outflow)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Financing
        bodyData.push([{ content: 'Cash Flow from Financing Activities', colSpan: 2, styles: { fillColor: [240, 240, 240], fontStyle: 'bold' } }]);
        data.financing.items.forEach(item => bodyData.push([item.name, formatCurrency(item.amount)]));
        bodyData.push([{ content: `Net Cash from Financing: ${formatCurrency(data.financing.inflow - data.financing.outflow)}`, colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } }]);

        // Net
        bodyData.push([{ content: `NET INCREASE / (DECREASE) IN CASH: ${formatCurrency(data.netCashFlow)}`, colSpan: 2, styles: { fillColor: [220, 255, 220], fontStyle: 'bold', halign: 'center', fontSize: 12 } }]);
    }

    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text(title, 14, 45);

    doc.autoTable({
        startY: 50,
        head: head,
        body: bodyData,
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 3 },
    });

    doc.save(`EduLife_${title.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
};

// Run
window.addEventListener('DOMContentLoaded', init);
