// === CONFIG ===
// Same host in dev and on Render (no hardcoded localhost)
const API_BASE = window.location.origin;

// Helper to call JSON APIs
async function apiRequest(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  };

  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.error || `Request failed with ${res.status}`;
    throw new Error(message);
  }
  return data;
}

// === TOAST POPUP ===
function ensureToastEl() {
  let el = document.getElementById("toast");
  if (el) return el;
  el = document.createElement("div");
  el.id = "toast";
  el.className = "toast";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  document.body.appendChild(el);
  return el;
}

let toastTimer = null;
function showToast(message, type = "success") {
  const el = ensureToastEl();
  el.textContent = message;
  el.classList.remove("success", "error", "show");
  el.classList.add(type);
  // force reflow so animation restarts
  void el.offsetHeight;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

// === NAV TOGGLE (MOBILE) ===
const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".nav-links");

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
    }
  });
}

// === SMOOTH SCROLL ===
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const targetId = link.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// === VISITOR COUNTER ===
const visitorCountEl = document.getElementById("visitor-count");

async function initVisitorCount() {
  if (!visitorCountEl) return;
  try {
    const result = await apiRequest("/api/visit", {
      method: "POST",
      body: JSON.stringify({}),
    });
    if (result && typeof result.visitors === "number") {
      visitorCountEl.textContent = result.visitors.toString();
    }
  } catch (err) {
    console.error("Visitor count error:", err.message);
  }
}

// === CONTACT FORM ===
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

async function handleContactSubmit(e) {
  e.preventDefault();
  if (!contactForm || !formStatus) return;

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get("name")?.toString().trim() || "",
    email: formData.get("email")?.toString().trim() || "",
    message: formData.get("message")?.toString().trim() || "",
  };

  formStatus.textContent = "Sending...";
  formStatus.classList.remove("success", "error");

  try {
    const result = await apiRequest("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    formStatus.textContent = result.message || "Message sent!";
    formStatus.classList.add("success");
    showToast("Message sent successfully!", "success");
    contactForm.reset();
  } catch (err) {
    formStatus.textContent = err.message || "Something went wrong. Please try again.";
    formStatus.classList.add("error");
    showToast(err.message || "Failed to send message.", "error");
  }
}

if (contactForm) {
  contactForm.addEventListener("submit", handleContactSubmit);
}

// === INIT ===
window.addEventListener("DOMContentLoaded", () => {
  initVisitorCount();
});

