# EduLife Finance - Enterprise Edition 🚀

**EduLife Finance** is a professional, local-first accounting system designed for simplicity and power. It runs entirely in your browser, ensuring your financial data stays private and secure on your device.

## 🌟 Key Features

### 🧠 Smart & Automated
*   **Predictive Entry**: Type "Electricity" and the system auto-selects "Utilities" and "Money Out".
*   **Recurring Transactions**: Set it and forget it. Rent and salaries are recorded automatically every month.
*   **Dynamic Categories**: Create your own Income and Expense categories to fit your business.

### 📊 Professional Reporting
*   **Real-Time Dashboard**: Visual charts for Income vs. Expense, Budget Tracking, and Net Profit.
*   **Financial Statements**: Auto-generates professional **Income Statements**, **Balance Sheets**, and **Cash Flow Statements**.
*   **PDF Exports**: Download detailed, audit-ready PDF reports.
*   **Excel Export**: Export all data to CSV for custom analysis.

### 🛡️ Secure & Private
*   **Local-First**: No data is sent to the cloud. Everything lives in your browser's secure storage.
*   **Backup & Restore**: Download a full `.json` backup of your data anytime. Restore it on any device.
*   **Receipt Storage**: Attach photos of bills/receipts to transactions (compressed automatically).

---

## 🚀 How to Use

### 1. Installation
Since this is a web application, there is no complex installation:
1.  Keep the project folder (`EDulife finance`) in a safe place on your computer.
2.  Double-click `index.html` to open the app in Chrome, Edge, or Firefox.
3.  **Pro Tip**: Bookmark the page for quick access!

### 2. Daily Workflow
1.  **Record Transactions**: Go to the **Transactions** tab. Enter the Date, Description, and Amount. The system handles the accounting codes.
2.  **Check Budget**: Look at the Dashboard to see if you are within your monthly spending limit.
3.  **View Reports**: Go to **Financial Reports** to see your real-time financial health.

### 3. Data Safety (Crucial!) ⚠️
Because this app runs locally:
*   **Your data is stored in your browser.**
*   **Clear Cache = Lose Data.**
*   **Best Practice**: Go to **Settings & Data** and click **"Download Backup (JSON)"** once a week. Save this file to your Google Drive or a USB stick.

---

## 🛠️ Advanced Features

### Managing Categories
Go to **Settings & Data**. You can add new "Income Sources" (e.g., *Grants*) or "Expense Types" (e.g., *Travel*). These will immediately appear in your dropdowns.

### Recurring Transactions
When adding a transaction (like Rent), check the **"Repeat Monthly"** box. The system will automatically add this transaction on the same day next month when you open the app.

### Receipt Images
Click "Choose File" to upload a receipt image. The system compresses it to ensure it doesn't take up too much space. You can view these receipts later in the Transaction History.

---

## 👨‍💻 Technical Details
*   **Architecture**: Single-Page Application (SPA)
*   **Storage**: `localStorage` (Client-Side)
*   **Tech Stack**: HTML5, Vanilla JavaScript, CSS3 (Glassmorphism), Chart.js, jsPDF.

---

*Built for EduLife by Google DeepMind Agent.*
