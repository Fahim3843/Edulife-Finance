# EduLife Finance - Enterprise Edition

A professional-grade, browser-based financial reporting system designed for educational institutions.

## Features

- **Smart Transaction Entry**: Predictive categorization and simple "Money In/Out" interface.
- **Professional Reports**:
  - **Income Statement**: Detailed revenue and expense breakdown.
  - **Balance Sheet**: Classified assets (Current/Non-Current) and liabilities.
  - **Cash Flow Statement**: Operating, Investing, and Financing activities.
- **Enterprise Tools**:
  - **Data Safety**: Backup (JSON) and Restore functionality.
  - **Excel Export**: Download all transactions as CSV.
  - **Smart Budgeting**: Monthly expense limits with visual alerts.
- **Visual Dashboard**: Real-time charts for income trends and expense analysis.
- **PDF Generation**: Download professional, multi-page PDF reports.

## Tech Stack

- **HTML5 / CSS3**: Modern glassmorphism design, fully responsive.
- **JavaScript (ES6+)**: Core financial logic and state management.
- **Local Storage**: Data persistence without a backend server.
- **Libraries**:
  - `Chart.js`: For data visualization.
  - `jspdf` & `jspdf-autotable`: For PDF report generation.

## How to Run

1.  **Local**: Simply open `index.html` in any modern web browser.
2.  **Deployment**:
    - This is a static web application.
    - You can deploy it to **GitHub Pages**, **Vercel**, or **Netlify** by simply uploading the files.
    - **Vercel**: Connect your GitHub repo and deploy. No build command needed.

## Project Structure

- `index.html`: Main application UI.
- `styles.css`: Styling and design system.
- `app.js`: UI logic, event handling, and report rendering.
- `finance_core.js`: Core accounting logic (COA, Report Generators).

## License

Private / Proprietary - EduLife Finance
