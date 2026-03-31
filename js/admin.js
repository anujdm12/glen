const statusEl = document.getElementById("admin-status");
const gridEl = document.getElementById("messages-grid");

function renderMessageCard(message) {
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
        <div class="project-info">
            <h3>${message.name}</h3>
            <p><strong>Email:</strong> ${message.email}</p>
            <p>${message.message}</p>
            <p><strong>Received:</strong> ${message.created_at}</p>
            <button class="btn btn-secondary" data-id="${message.id}">Delete</button>
        </div>
    `;
    return card;
}

async function loadMessages() {
    if (!statusEl || !gridEl) return;
    statusEl.textContent = "Loading messages...";
    gridEl.innerHTML = "";

    try {
        const response = await fetch("/api/messages");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Failed to load messages");
        }

        if (!data.messages.length) {
            statusEl.textContent = "No messages yet.";
            return;
        }

        statusEl.textContent = `Loaded ${data.total} messages.`;
        for (const message of data.messages) {
            gridEl.appendChild(renderMessageCard(message));
        }
    } catch (error) {
        statusEl.textContent = error.message || "Could not load messages.";
    }
}

async function deleteMessage(messageId) {
    const response = await fetch(`/api/messages/${messageId}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.error || "Delete failed");
    }
}

document.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;

    try {
        await deleteMessage(button.dataset.id);
        await loadMessages();
    } catch (error) {
        if (statusEl) {
            statusEl.textContent = error.message || "Could not delete message.";
        }
    }
});

loadMessages();
