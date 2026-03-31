const apiBase = "/api";

const navLinks = document.querySelector(".nav-links");
const hamburger = document.getElementById("hamburger");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const visitorCountEl = document.getElementById("visitor-count");

if (hamburger) {
    hamburger.addEventListener("click", () => {
        navLinks.classList.toggle("active");
    });
}

for (const link of document.querySelectorAll(".nav-links a")) {
    link.addEventListener("click", () => navLinks.classList.remove("active"));
}

async function updateVisitors() {
    try {
        await fetch(`${apiBase}/visit`, { method: "POST" });
        const response = await fetch(`${apiBase}/stats`);
        const data = await response.json();
        if (data.success && visitorCountEl) {
            visitorCountEl.textContent = data.visitors;
        }
    } catch (error) {
        console.error("Failed to load visitor count", error);
    }
}

async function handleContactSubmit(event) {
    event.preventDefault();
    if (!contactForm || !formStatus) return;

    const formData = new FormData(contactForm);
    const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        message: String(formData.get("message") || "").trim()
    };

    formStatus.textContent = "Sending...";

    try {
        const response = await fetch(`${apiBase}/contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.error || "Failed to send message");
        }

        formStatus.textContent = "Message sent successfully.";
        contactForm.reset();
    } catch (error) {
        formStatus.textContent = error.message || "Could not send message.";
    }
}

if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit);
}

updateVisitors();
