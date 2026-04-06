# Resource & Support Management System (MERN Stack)

## 🛠️ Tech Stack
*   **MongoDB:** NoSQL Database for ticket and asset storage.
*   **Express.js:** Web Server logic.
*   **React:** Frontend Dashboard.
*   **Node.js:** Platform.
*   **Mongoose:** ODM for MongoDB.

## 🚀 Unified Setup (One Terminal)
1.  Open your terminal in the root `SGCA Project` folder.
2.  Install all dependencies: `npm install`
3.  Start the entire stack: **`npm start`**
    *   This launches both the MongoDB backend (port 3000) and React UI (port 5173).


## 🧠 Business Logic Implementation
1. **Cost Calculation:** Handled via Mongoose `pre-save` hooks. Service fee is dynamically set to ₹1000 for critical categories ('Server Down', 'Security') or ₹500 otherwise.
2. **Lifecycle Locking:** Backend checks `status === 'Billed'` before any update. If true, modification is rejected.
3. **Edge Cases:** Validation prevents `status = 'Billed'` if `parts_cost` is 0.
4. **Maintenance Warnings:** Calculated on the fly via MongoDB Aggregation Pipelines in the `/api/analytics` route.

## 📁 Submission Files
- Complete Source Code in this directory.
- For MongoDB Export: Run `mongoexport --db support_mgmt --collection tickets --out tickets_export.json` and `mongoexport --db support_mgmt --collection assets --out assets_export.json`.
