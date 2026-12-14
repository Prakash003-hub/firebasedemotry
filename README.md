# Simple Firebase CRUD (Frontend + Backend)

A **Create, Read, Update, Delete (CRUD)** project with a separate **Frontend** (HTML/CSS/JS) and **Backend** (Node.js + Express + Firebase Admin SDK) connected to **Cloud Firestore**.

## Project Structure

```
├── backend/
│   ├── index.js                     # Cloud Functions v2 entry point (exports `api`)
│   ├── package.json
│   ├── server.js                    # Express API + local static server
│   └── serviceAccountKey.example.json
├── frontend/
│   ├── index.html                   # UI form and items list
│   ├── style.css                    # Styling
│   └── app.js                       # Calls /api/items endpoints
├── firebase.json                    # Firebase Hosting + /api/** rewrite to Function
├── .firebaserc                      # Firebase project alias
└── README.md
```

### API Endpoints
- `GET /api/health` — Check backend and Firebase Admin connection
- `GET /api/items` — Read all items
- `POST /api/items` — Create an item (`{ title, description }`)
- `PUT /api/items/:id` — Update an item (`{ title, description }`)
- `DELETE /api/items/:id` — Delete an item

---

## How to Use Guide

### 1. Create a Firebase Project & Enable Firestore
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. In the left sidebar, open **Build > Firestore Database** and click **Create database**.
3. Choose a location and click **Create**.

### 2. Download Your Firebase Service Account Key
Because the backend uses the **Firebase Admin SDK**, it authenticates with a Service Account key (never expose this file publicly):
1. In Firebase Console, click the gear icon next to **Project Overview** > **Project settings**.
2. Open the **Service accounts** tab.
3. Click **Generate new private key** > **Generate key** to download the JSON file.
4. Rename the downloaded file to `serviceAccountKey.json` and place it inside the `backend/` folder:
   `backend/serviceAccountKey.json`

### 3. Install Backend Dependencies
Open a terminal in `backend/` and run:

```powershell
cd backend
npm install
```

### 4. Start the Server
```powershell
npm start
```

The Express server starts at `http://localhost:3000` and serves both the API (`/api/...`) and the frontend (`frontend/`).

### 5. Use the App
Open `http://localhost:3000` in your browser:
- **Create:** Enter a Title (and optional Description) and click **Add Item**.
- **Read:** Items load from Firestore via `GET /api/items` (click **Refresh** anytime).
- **Update:** Click **Edit** on an item, update the fields, and click **Update Item**.
- **Delete:** Click **Delete** on an item to remove it from Firestore.

---

## Deploy to Firebase Hosting (Frontend + Backend)

`firebase.json` is configured to host `frontend/` on **Firebase Hosting** and route `/api/**` requests to the `api` **Cloud Function** (`backend/index.js`).

> **Note:** Deploying Cloud Functions (2nd gen) requires the Firebase **Blaze (pay-as-you-go)** plan.

1. **Install Firebase CLI** (if not already installed):
   ```powershell
   npm install -g firebase-tools
   ```
2. **Login to Firebase:**
   ```powershell
   firebase login
   ```
3. **Set your Project ID** in `.firebaserc` (replace `YOUR_PROJECT_ID` with your Firebase project ID).
4. **Deploy Hosting + Backend Function:**
   ```powershell
   firebase deploy
   ```
5. Open the **Hosting URL** printed by the CLI (e.g., `https://your-project-id.web.app`).

---

## Push to GitHub Guide

`.gitignore` is already configured to ignore `node_modules/` and `serviceAccountKey.json` so your private Firebase key is never uploaded to GitHub.

1. **Create a new repository on GitHub** (e.g. `firebase-crud-app`) without initializing a README or `.gitignore`.
2. **Connect your local repo and push:**
   ```powershell
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
3. **When cloning on another machine:**
   - Run `cd backend; npm install`
   - Add your `backend/serviceAccountKey.json` (not stored in Git)
   - Run `npm start`

