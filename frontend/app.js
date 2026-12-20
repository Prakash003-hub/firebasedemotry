import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const statusMessage = document.getElementById("status-message");
const form = document.getElementById("item-form");
const formTitle = document.getElementById("form-title");
const itemIdInput = document.getElementById("item-id");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const itemsList = document.getElementById("items-list");
const itemCount = document.getElementById("item-count");

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCollection = collection(db, "items");

function showStatus(message, type = "success") {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`;
  setTimeout(() => {
    statusMessage.classList.add("hidden");
  }, 3500);
}

function resetForm() {
  itemIdInput.value = "";
  form.reset();
  formTitle.textContent = "Add New Item";
  submitBtn.textContent = "Add Item";
  cancelBtn.classList.add("hidden");
}

function renderItems(snapshot) {
  itemsList.innerHTML = "";
  itemCount.textContent = snapshot.size;

  if (snapshot.empty) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No items yet. Add one above!";
    itemsList.appendChild(empty);
    return;
  }

  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const li = document.createElement("li");
    li.className = "item-row";

    const content = document.createElement("div");
    content.className = "item-content";

    const h3 = document.createElement("h3");
    h3.textContent = data.title || "Untitled";
    content.appendChild(h3);

    if (data.description) {
      const p = document.createElement("p");
      p.textContent = data.description;
      content.appendChild(p);
    }

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      itemIdInput.value = docSnap.id;
      titleInput.value = data.title || "";
      descriptionInput.value = data.description || "";
      formTitle.textContent = "Edit Item";
      submitBtn.textContent = "Update Item";
      cancelBtn.classList.remove("hidden");
      titleInput.focus();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => handleDelete(docSnap.id));

    actions.append(editBtn, deleteBtn);
    li.append(content, actions);
    itemsList.appendChild(li);
  });
}

async function handleDelete(id) {
  try {
    await deleteDoc(doc(db, "items", id));
    if (itemIdInput.value === id) {
      resetForm();
    }
    showStatus("Item deleted.");
  } catch (err) {
    console.error("Delete error:", err);
    showStatus(`Failed to delete item: ${err.message}`, "error");
  }
}

const itemsQuery = query(itemsCollection, orderBy("createdAt", "desc"));
onSnapshot(
  itemsQuery,
  (snapshot) => renderItems(snapshot),
  (err) => {
    console.error("Snapshot error:", err);
    itemsList.innerHTML = `<li class="empty-state">Error loading items: ${err.message}</li>`;
    showStatus(`Firestore error: ${err.message}`, "error");
  }
);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  if (!title) return;

  const editingId = itemIdInput.value;

  try {
    if (editingId) {
      await updateDoc(doc(db, "items", editingId), {
        title,
        description,
        updatedAt: serverTimestamp()
      });
      showStatus("Item updated.");
    } else {
      await addDoc(itemsCollection, {
        title,
        description,
        createdAt: serverTimestamp()
      });
      showStatus("Item added.");
    }
    resetForm();
  } catch (err) {
    console.error("Save error:", err);
    showStatus(`Failed to save item: ${err.message}`, "error");
  }
});

cancelBtn.addEventListener("click", resetForm);
