const API_BASE = "/api";

const configWarning = document.getElementById("config-warning");
const configWarningText = document.getElementById("config-warning-text");
const statusMessage = document.getElementById("status-message");
const form = document.getElementById("item-form");
const formTitle = document.getElementById("form-title");
const itemIdInput = document.getElementById("item-id");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const refreshBtn = document.getElementById("refresh-btn");
const itemsList = document.getElementById("items-list");
const itemCount = document.getElementById("item-count");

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

function renderItems(items) {
  itemsList.innerHTML = "";
  itemCount.textContent = items.length;

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No items yet. Add one above!";
    itemsList.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item-row";

    const content = document.createElement("div");
    content.className = "item-content";

    const h3 = document.createElement("h3");
    h3.textContent = item.title || "Untitled";
    content.appendChild(h3);

    if (item.description) {
      const p = document.createElement("p");
      p.textContent = item.description;
      content.appendChild(p);
    }

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      itemIdInput.value = item.id;
      titleInput.value = item.title || "";
      descriptionInput.value = item.description || "";
      formTitle.textContent = "Edit Item";
      submitBtn.textContent = "Update Item";
      cancelBtn.classList.remove("hidden");
      titleInput.focus();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => handleDelete(item.id));

    actions.append(editBtn, deleteBtn);
    li.append(content, actions);
    itemsList.appendChild(li);
  });
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

async function loadItems() {
  try {
    const items = await apiRequest("/items");
    renderItems(items);
  } catch (err) {
    itemsList.innerHTML = `<li class="empty-state">${err.message}</li>`;
  }
}

async function handleDelete(id) {
  try {
    await apiRequest(`/items/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (itemIdInput.value === id) {
      resetForm();
    }
    showStatus("Item deleted.");
    await loadItems();
  } catch (err) {
    showStatus(`Failed to delete item: ${err.message}`, "error");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  if (!title) return;

  const editingId = itemIdInput.value;

  try {
    if (editingId) {
      await apiRequest(`/items/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        body: JSON.stringify({ title, description })
      });
      showStatus("Item updated.");
    } else {
      await apiRequest("/items", {
        method: "POST",
        body: JSON.stringify({ title, description })
      });
      showStatus("Item added.");
    }
    resetForm();
    await loadItems();
  } catch (err) {
    showStatus(`Failed to save item: ${err.message}`, "error");
  }
});

cancelBtn.addEventListener("click", resetForm);
refreshBtn.addEventListener("click", loadItems);

async function init() {
  try {
    const health = await apiRequest("/health");
    if (!health.configured) {
      configWarningText.textContent = health.message;
      configWarning.classList.remove("hidden");
      itemsList.innerHTML =
        '<li class="empty-state">Add backend/serviceAccountKey.json and restart the server.</li>';
      return;
    }
    await loadItems();
  } catch (err) {
    configWarningText.textContent = "Cannot reach backend server. Start it with `npm start` in backend/.";
    configWarning.classList.remove("hidden");
    itemsList.innerHTML = '<li class="empty-state">Backend server is not running.</li>';
  }
}

init();
