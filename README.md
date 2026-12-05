# Monthly Sales Tax Return & FBR Credentials Tracker

A lightweight, static web application for managing client FBR IRIS login credentials and tracking monthly Sales Tax Return statuses (`Unsubmitted`, `PSID Sent`, `PSID Submitted`, `Annex C`, `Annex F&J Completed`, `Submitted`).

## Folder Structure
```text
sales-tax-tracker-app/
├── index.html      # Main HTML page
├── css/
│   └── style.css   # Styling & status color themes
├── js/
│   └── app.js      # Interactive logic, add/remove months, auto-save, & Excel export
└── README.md       # Setup instructions
```

## How to Run Locally
1. Extract this ZIP folder anywhere on your computer.
2. Double-click `index.html` to open it in Chrome, Edge, or any modern browser.
3. All edits are saved automatically in your browser's `localStorage`.

## How to Host on GitHub Pages
1. Create a new repository on GitHub (set it to **Private** or **Public**).
2. Upload `index.html`, `README.md`, and the `css/` and `js/` folders into the root of your repository.
3. Go to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment → Branch**, select `main` (or `master`) and `/ (root)`, then click **Save**.
5. Within 1–2 minutes, GitHub will provide your live URL (`https://<your-username>.github.io/<repo-name>/`).
