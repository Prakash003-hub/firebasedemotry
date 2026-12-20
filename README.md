# Firebase CRUD Project (`welcomebackjd`)

A **Create, Read, Update, Delete (CRUD)** web app connected to **Cloud Firestore** (`welcomebackjd`) and ready for **Firebase Hosting** on the free **Spark** plan.

## Project Structure

```
├── frontend/
│   ├── index.html                   # UI form and items list
│   ├── style.css                    # Styling
│   ├── firebase-config.js           # Your welcomebackjd Firebase config
│   └── app.js                       # Real-time Firestore CRUD operations
├── backend/                         # Optional Express + Firebase Admin API (for local/Blaze)
├── firebase.json                    # Firebase Hosting config (serves frontend/)
├── .firebaserc                      # Default project set to welcomebackjd
└── README.md
```

---

## How to Run Locally

Serve the `frontend/` folder over HTTP (do not open `index.html` via `file://`):

```powershell
python -m http.server 5500 --directory frontend
```

Or with Node.js:
```powershell
npx serve frontend -p 5500
```

Then open **`http://localhost:5500`** in your browser.

> **Important:** Make sure **Firestore Database** is created in your `welcomebackjd` Firebase Console (**Databases and storage > Firestore > Create database > Start in test mode**).

---

## Deploy to Firebase Hosting (Free on Spark Plan)

1. **Install Firebase CLI** (if not installed):
   ```powershell
   npm install -g firebase-tools
   ```
2. **Log in to Firebase:**
   ```powershell
   firebase login
   ```
3. **Deploy:**
   ```powershell
   firebase deploy
   ```
4. Open your live site at **`https://welcomebackjd.web.app`** (or the Hosting URL printed by the CLI).

---

## Push to GitHub Guide

1. Create a new empty repository on GitHub.
2. Push your local `main` branch:
   ```powershell
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
