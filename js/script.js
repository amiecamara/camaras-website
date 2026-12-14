/* ==========================================================
   CAMARA’S ELECTRICAL AND LIGHTNING SAFETY – Website script
   1 Settings · 2 Mobile menu · 3 Header shadow · 4 Footer year
   5 WhatsApp links · 6 Lazy-loaded videos · 7 Photo viewer
   8 Contact form validation
   ========================================================== */

/* 1. SETTINGS ------------------------------------------------
   WhatsApp number: country code + number, digits only (no + or spaces).
   Change this to the company's real WhatsApp number if it is different. */
const WHATSAPP_NUMBER = "2205220926";

/* 2. MOBILE MENU (hamburger) -------------------------------- */
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

function setMenu(open) {
  mainNav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", () => {
  setMenu(!mainNav.classList.contains("open"));
});

// Close the menu after a link is tapped
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

/* 3. HEADER SHADOW WHEN SCROLLING --------------------------- */
const header = document.querySelector(".site-header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 10);
}, { passive: true });

/* 4. FOOTER YEAR -------------------------------------------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* 5. WHATSAPP LINKS ----------------------------------------- */
function whatsappUrl(text) {
  const base = "https://wa.me/" + WHATSAPP_NUMBER;
  return text ? base + "?text=" + encodeURIComponent(text) : base;
}

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsappUrl("Hello, I would like to ask about your electrical services.");
});

/* 6. VIDEOS: load only when they get close to the screen ----- */
const videos = document.querySelectorAll("video[data-src]");

function loadVideo(video) {
  // "#t=0.5" makes the browser show a frame of the video as its preview image
  video.src = video.dataset.src + "#t=0.5";
  video.preload = "metadata";
  video.removeAttribute("data-src");
}

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadVideo(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "300px" });
  videos.forEach((video) => videoObserver.observe(video));
} else {
  videos.forEach(loadVideo);   // very old browsers: just load them
}

// Only one video plays at a time
document.querySelectorAll("video").forEach((video) => {
  video.addEventListener("play", () => {
    document.querySelectorAll("video").forEach((other) => {
      if (other !== video) other.pause();
    });
  });
});

/* 7. PHOTO VIEWER (LIGHTBOX) -------------------------------- */
const galleryButtons = document.querySelectorAll(".gallery-item");
const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let currentIndex = 0;
let lastFocused = null;

function showPhoto(index) {
  currentIndex = (index + galleryButtons.length) % galleryButtons.length;
  const img = galleryButtons[currentIndex].querySelector("img");
  lbImage.src = img.src;
  lbImage.alt = img.alt;
}

function openLightbox(index) {
  lastFocused = document.activeElement;
  showPhoto(index);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lbClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

galleryButtons.forEach((button, index) => {
  button.addEventListener("click", () => openLightbox(index));
});

lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click", () => showPhoto(currentIndex - 1));
lbNext.addEventListener("click", () => showPhoto(currentIndex + 1));

// Click the dark background to close
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

// Keyboard: Esc closes, arrows change photo
document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showPhoto(currentIndex - 1);
  if (event.key === "ArrowRight") showPhoto(currentIndex + 1);
});

/* 8. CONTACT FORM VALIDATION -------------------------------- */
const form = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

const fields = {
  name:    { input: document.getElementById("name"),    error: document.getElementById("nameError") },
  phone:   { input: document.getElementById("phone"),   error: document.getElementById("phoneError") },
  email:   { input: document.getElementById("email"),   error: document.getElementById("emailError") },
  message: { input: document.getElementById("message"), error: document.getElementById("messageError") }
};

// Each check returns an error message, or "" when the value is fine
const rules = {
  name(value) {
    if (value.length < 2) return "Please enter your name.";
    return "";
  },
  phone(value) {
    if (!/^\+?[0-9\s-]{7,18}$/.test(value)) return "Enter a valid phone number, for example +220 1234567.";
    return "";
  },
  email(value) {
    if (value === "") return "";   // email is optional
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address, for example name@example.com.";
    return "";
  },
  message(value) {
    if (value.length < 10) return "Please write at least 10 characters about what you need.";
    return "";
  }
};

function validateField(key) {
  const { input, error } = fields[key];
  const message = rules[key](input.value.trim());
  error.textContent = message;
  input.closest(".field").classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  return message === "";
}

// Check each field when the visitor leaves it, and re-check while fixing an error
Object.keys(fields).forEach((key) => {
  fields[key].input.addEventListener("blur", () => validateField(key));
  fields[key].input.addEventListener("input", () => {
    if (fields[key].input.closest(".field").classList.contains("invalid")) validateField(key);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  // Check every field (no early exit, so all errors show at once)
  const results = Object.keys(fields).map(validateField);
  if (results.includes(false)) {
    formNote.textContent = "Please fix the highlighted fields and try again.";
    const firstBad = Object.keys(fields).find((key) => fields[key].input.getAttribute("aria-invalid") === "true");
    fields[firstBad].input.focus();
    return;
  }

  /* There is no server behind this form yet, so a valid message is sent
     by opening WhatsApp with the text already written. To receive messages
     by email instead, connect a form service such as Formspree. */
  const emailLine = fields.email.input.value.trim();
  const text =
    "Hello, my name is " + fields.name.input.value.trim() + ".\n" +
    "Phone: " + fields.phone.input.value.trim() + "\n" +
    (emailLine ? "Email: " + emailLine + "\n" : "") +
    "\n" + fields.message.input.value.trim();

  window.open(whatsappUrl(text), "_blank", "noopener");
  formNote.textContent = "WhatsApp has opened with your message. Press send there to deliver it.";
  form.reset();
});