/**
 * EduLife Finance - Core Accounting Logic (Dynamic Edition)
 */

// --- Part 1: Default Data (Fallback) ---
const DEFAULT_COA = {
    ASSETS: {
        category: "Assets",
        range: [1000, 1999],
        accounts: [
            { code: 1001, name: "Cash on Hand", type: "Current Asset" },
            { code: 1002, name: "Bank Account", type: "Current Asset" },
            { code: 1100, name: "Office Equipment (PC/Furniture)", type: "Non-Current Asset" },
            { code: 1101, name: "Vehicles", type: "Non-Current Asset" }
        ]
    },
    LIABILITIES: {
        category: "Liabilities",
        range: [2000, 2999],
        accounts: [
            { code: 2001, name: "Loan from Bank/CEO", type: "Current Liability" },
            { code: 2002, name: "Accounts Payable", type: "Current Liability" }
        ]
    },
    EQUITY: {
        category: "Equity",
        range: [3000, 3999],
        accounts: [
            { code: 3001, name: "Owner's Capital", type: "Equity" },
            { code: 3002, name: "Retained Earnings", type: "Equity" }
        ]
    },
    REVENUE: {
        category: "Revenue",
        range: [4000, 4999],
        accounts: [
            { code: 4001, name: "General Income", type: "Revenue" },
            { code: 4002, name: "Student Fees / Tuition", type: "Revenue" },
            { code: 4003, name: "Service Charges", type: "Revenue" }
        ]
    },
    EXPENSES: {
        category: "Expenses",
        range: [5000, 5999],
        accounts: [
            { code: 5001, name: "Staff Salary", type: "Expense" },
            { code: 5002, name: "Office Rent", type: "Expense" },
            { code: 5003, name: "Utilities (Bill Payment)", type: "Expense" },
            { code: 5004, name: "Marketing / Ads", type: "Expense" },
            { code: 5005, name: "Office Snacks / Tea", type: "Expense" }
        ]
    }
};

const TRANSACTION_TYPES = {
    INCOME: "Income",
    EXPENSE: "Expense",
    ASSET_BUY: "Asset_Buy",
    LIABILITY_TAKE: "Liability_Take",
    LIABILITY_REPAY: "Liability_Repay"
};

const DEFAULT_SMART_CATEGORIES = {
    IN: [
        { id: 'fee', label: 'Student Fees / Tuition', code: 4002, type: TRANSACTION_TYPES.INCOME },
        { id: 'loan_in', label: 'Loan Received (from Bank/CEO)', code: 2001, type: TRANSACTION_TYPES.LIABILITY_TAKE },
        { id: 'service', label: 'Service Charges / Other Income', code: 4003, type: TRANSACTION_TYPES.INCOME }
    ],
    OUT: [
        { id: 'salary', label: 'Staff Salary & Bonus', code: 5001, type: TRANSACTION_TYPES.EXPENSE },
        { id: 'rent', label: 'Office Rent', code: 5002, type: TRANSACTION_TYPES.EXPENSE },
        { id: 'utility', label: 'Utilities (Bill Payment)', code: 5003, type: TRANSACTION_TYPES.EXPENSE },
        { id: 'marketing', label: 'Marketing / Ads', code: 5004, type: TRANSACTION_TYPES.EXPENSE },
        { id: 'snacks', label: 'Office Snacks / Tea', code: 5005, type: TRANSACTION_TYPES.EXPENSE },
        { id: 'asset', label: 'Buy Equipment (PC/Furniture)', code: 1100, type: TRANSACTION_TYPES.ASSET_BUY },
        { id: 'loan_repay', label: 'Repay Loan Installment', code: 2001, type: TRANSACTION_TYPES.LIABILITY_REPAY }
    ]
};

// --- Part 2: Dynamic State ---
let COA = JSON.parse(localStorage.getItem('edulife_coa')) || DEFAULT_COA;
let SMART_CATEGORIES = JSON.parse(localStorage.getItem('edulife_smart_cats')) || DEFAULT_SMART_CATEGORIES;

function saveState() {
    localStorage.setItem('edulife_coa', JSON.stringify(COA));
    localStorage.setItem('edulife_smart_cats', JSON.stringify(SMART_CATEGORIES));
}

// --- Part 3: Dynamic Management Functions ---

function addCategory(name, flow) {
    const id = name.toLowerCase().replace(/\s+/g, '_');

    // 1. Create new Account Code
    let group, type, codeStart;
    if (flow === 'IN') {
        group = COA.REVENUE;
        type = "Revenue";
        codeStart = 4000;
    } else {
        group = COA.EXPENSES;
        type = "Expense";
        codeStart = 5000;
    }

    // Generate unique code
    let newCode = codeStart + 1;
    const existingCodes = group.accounts.map(a => a.code);
    while (existingCodes.includes(newCode)) {
        newCode++;
    }

    // Add to COA
    group.accounts.push({ code: newCode, name: name, type: type });

    // 2. Add to Smart Categories
    const smartEntry = {
        id: id,
        label: name,
        code: newCode,
        type: flow === 'IN' ? TRANSACTION_TYPES.INCOME : TRANSACTION_TYPES.EXPENSE
    };

    if (flow === 'IN') SMART_CATEGORIES.IN.push(smartEntry);
    else SMART_CATEGORIES.OUT.push(smartEntry);

    saveState();
    return true;
}

function deleteCategory(id, flow) {
    const list = flow === 'IN' ? SMART_CATEGORIES.IN : SMART_CATEGORIES.OUT;
    const index = list.findIndex(i => i.id === id);

    if (index === -1) return false;

    const item = list[index];

    // Remove from Smart Categories
    list.splice(index, 1);

    // Remove from COA (Optional: strictly speaking we should check if used, but for simplicity we remove)
    // We find the account by code and remove it
    const group = flow === 'IN' ? COA.REVENUE : COA.EXPENSES;
    const coaIndex = group.accounts.findIndex(a => a.code === item.code);
    if (coaIndex !== -1) group.accounts.splice(coaIndex, 1);

    saveState();
    return true;
}

function resetDefaults() {
    localStorage.removeItem('edulife_coa');
    localStorage.removeItem('edulife_smart_cats');
    location.reload();
}

// --- Part 4: Reporting Engine (Unchanged logic, uses dynamic COA) ---

function getAccountDetails(code) {
    code = parseInt(code);
    for (const group of Object.values(COA)) {
        const acc = group.accounts.find(a => a.code === code);
        if (acc) return acc;
    }
    return null; // Handle deleted accounts gracefully
}

function generateIncomeStatement(transactions) {
    let revenue = { total: 0, items: {} };
    let expenses = { total: 0, items: {} };

    transactions.forEach(t => {
        const acc = getAccountDetails(t.accountCode);
        const name = acc ? acc.name : `Unknown (${t.accountCode})`; // Handle deleted

        if (t.type === TRANSACTION_TYPES.INCOME) {
            revenue.total += t.amount;
            revenue.items[name] = (revenue.items[name] || 0) + t.amount;
        } else if (t.type === TRANSACTION_TYPES.EXPENSE) {
            expenses.total += t.amount;
            expenses.items[name] = (expenses.items[name] || 0) + t.amount;
        }
    });

    return { revenue, expenses, netProfit: revenue.total - expenses.total };
}

function generateBalanceSheet(transactions) {
    let assets = { current: { total: 0, items: {} }, nonCurrent: { total: 0, items: {} } };
    let liabilities = { current: { total: 0, items: {} }, longTerm: { total: 0, items: {} } };
    let equity = { total: 0, items: {} };

    const incomeStmt = generateIncomeStatement(transactions);
    const retainedEarnings = incomeStmt.netProfit;

    let cashBalance = 0;

    transactions.forEach(t => {
        const acc = getAccountDetails(t.accountCode);
        const name = acc ? acc.name : `Unknown (${t.accountCode})`;

        if (t.flow === 'IN') cashBalance += t.amount;
        else if (t.flow === 'OUT') cashBalance -= t.amount;

        if (t.type === TRANSACTION_TYPES.ASSET_BUY) {
            if (acc && acc.type === "Non-Current Asset") {
                assets.nonCurrent.total += t.amount;
                assets.nonCurrent.items[name] = (assets.nonCurrent.items[name] || 0) + t.amount;
            } else {
                assets.current.total += t.amount;
                assets.current.items[name] = (assets.current.items[name] || 0) + t.amount;
            }
        } else if (t.type === TRANSACTION_TYPES.LIABILITY_TAKE) {
            liabilities.current.total += t.amount;
            liabilities.current.items[name] = (liabilities.current.items[name] || 0) + t.amount;
        } else if (t.type === TRANSACTION_TYPES.LIABILITY_REPAY) {
            liabilities.current.total -= t.amount;
            liabilities.current.items[name] = (liabilities.current.items[name] || 0) - t.amount;
        }
    });

    assets.current.total += cashBalance;
    assets.current.items["Cash / Bank"] = cashBalance;

    return { assets, liabilities, equity, retainedEarnings };
}

function generateCashFlow(transactions) {
    let operating = { inflow: 0, outflow: 0, items: [] };
    let investing = { inflow: 0, outflow: 0, items: [] };
    let financing = { inflow: 0, outflow: 0, items: [] };

    transactions.forEach(t => {
        const acc = getAccountDetails(t.accountCode);
        const name = acc ? acc.name : t.description;

        if (t.type === TRANSACTION_TYPES.INCOME) {
            operating.inflow += t.amount;
            operating.items.push({ name: `Received from ${name}`, amount: t.amount });
        } else if (t.type === TRANSACTION_TYPES.EXPENSE) {
            operating.outflow += t.amount;
            operating.items.push({ name: `Paid for ${name}`, amount: -t.amount });
        } else if (t.type === TRANSACTION_TYPES.ASSET_BUY) {
            investing.outflow += t.amount;
            investing.items.push({ name: `Purchase of ${name}`, amount: -t.amount });
        } else if (t.type === TRANSACTION_TYPES.LIABILITY_TAKE) {
            financing.inflow += t.amount;
            financing.items.push({ name: `Loan: ${name}`, amount: t.amount });
        } else if (t.type === TRANSACTION_TYPES.LIABILITY_REPAY) {
            financing.outflow += t.amount;
            financing.items.push({ name: `Repayment: ${name}`, amount: -t.amount });
        }
    });

    return {
        operating,
        investing,
        financing,
        netCashFlow: (operating.inflow - operating.outflow) + (investing.inflow - investing.outflow) + (financing.inflow - financing.outflow)
    };
}

function resolveSmartTransaction(flow, categoryId) {
    const list = flow === 'IN' ? SMART_CATEGORIES.IN : SMART_CATEGORIES.OUT;
    const item = list.find(i => i.id === categoryId);
    return item ? { code: item.code, type: item.type } : null;
}

// Export
window.FinanceCore = {
    COA,
    TRANSACTION_TYPES,
    SMART_CATEGORIES,
    resolveSmartTransaction,
    generateIncomeStatement,
    generateBalanceSheet,
    generateCashFlow,
    getAccountDetails,
    addCategory,
    deleteCategory,
    resetDefaults
};
