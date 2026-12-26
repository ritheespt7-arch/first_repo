/* =========================================================
   APEXPRINT DIGITAL CENTRE — INTERACTIVE SCRIPTS
   Edit BUSINESS_CONFIG below to update your real shop details
   across the entire website automatically.
========================================================= */

const BUSINESS_CONFIG = {
  brandName: "ApexPrint",
  brandTagline: "Xerox & Digital Centre",

  // Replace these placeholders with your actual business details
  phone: "[Your Phone Number]",
  // Enter digits only with country code for WhatsApp (e.g. "919876543210")
  whatsappNumber: "",
  whatsappMessage: "Hello! I would like to enquire about your printing and digital services.",

  email: "[Your Email Address]",
  address: "[Shop No., Building Name, Street Name, Area, City – PIN Code]",

  hoursShort: "[Mon – Sat: Opening Hours Placeholder | Sun: Holiday / Hours]",
  hoursHero: "[Mon – Sat: Hours Placeholder]",
  hoursWeekday: "[Monday – Saturday: 00:00 AM – 00:00 PM]",
  hoursSunday: "[Sunday: Closed / Special Hours]",

  // Paste your Google Maps "Embed a map" iframe src URL here to display a live map
  googleMapsEmbedUrl: "",
  // Optional direct link to open in Google Maps
  googleMapsLink: "https://maps.google.com"
};

document.addEventListener("DOMContentLoaded", () => {
  applyBusinessConfig();
  initNavigation();
  initServiceFilters();
  initGalleryLightbox();
  initContactForm();
  initScrollEffects();
  initFooterYear();
});

/* ---------------------------------------------------------
   1. Populate Editable Business Placeholders
--------------------------------------------------------- */
function applyBusinessConfig() {
  // Replace text placeholders
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.getAttribute("data-config");
    if (key && BUSINESS_CONFIG[key]) {
      el.textContent = BUSINESS_CONFIG[key];
    }
  });

  // Update tel: / mailto: links only when real values (not placeholders) are configured
  const hasRealPhone =
    BUSINESS_CONFIG.phone && !BUSINESS_CONFIG.phone.includes("[");
  const hasRealEmail =
    BUSINESS_CONFIG.email && !BUSINESS_CONFIG.email.includes("[");

  document.querySelectorAll('[data-config-href="phone"]').forEach((link) => {
    if (hasRealPhone) {
      const cleaned = BUSINESS_CONFIG.phone.replace(/[^\d+]/g, "");
      link.setAttribute("href", `tel:${cleaned}`);
    } else {
      link.setAttribute("href", "#contact");
    }
  });

  document.querySelectorAll('[data-config-href="email"]').forEach((link) => {
    if (hasRealEmail) {
      link.setAttribute("href", `mailto:${BUSINESS_CONFIG.email}`);
    } else {
      link.setAttribute("href", "#contact");
    }
  });

  // Configure WhatsApp links
  const waDigits = BUSINESS_CONFIG.whatsappNumber.replace(/\D/g, "");
  const waText = encodeURIComponent(BUSINESS_CONFIG.whatsappMessage);
  const waUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${waText}`
    : `https://wa.me/?text=${waText}`;

  const whatsappContactBtn = document.getElementById("whatsappContactBtn");
  const whatsappFloat = document.getElementById("whatsappFloat");

  [whatsappContactBtn, whatsappFloat].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute("href", waUrl);
    if (!waDigits) {
      btn.setAttribute(
        "title",
        "Set BUSINESS_CONFIG.whatsappNumber in script.js to link directly to your number"
      );
    }
  });

  // Configure Google Maps embed or fallback placeholder
  const mapIframe = document.getElementById("googleMapIframe");
  const mapPlaceholder = document.getElementById("mapPlaceholder");
  const mapDirectionsLink = document.getElementById("mapDirectionsLink");

  if (mapDirectionsLink && BUSINESS_CONFIG.googleMapsLink) {
    mapDirectionsLink.setAttribute("href", BUSINESS_CONFIG.googleMapsLink);
  }

  if (mapIframe && mapPlaceholder && BUSINESS_CONFIG.googleMapsEmbedUrl.trim() !== "") {
    mapIframe.setAttribute("src", BUSINESS_CONFIG.googleMapsEmbedUrl.trim());
    mapIframe.classList.remove("hidden");
    mapPlaceholder.classList.add("hidden");
  }
}

/* ---------------------------------------------------------
   2. Mobile Navigation & Active Link Tracking
--------------------------------------------------------- */
function initNavigation() {
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const navItems = document.querySelectorAll(".nav-link");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when a link or CTA is clicked
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Highlight active section while scrolling
  const sections = document.querySelectorAll("main section[id]");
  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 130;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      if (scrollPos >= top && scrollPos < top + height) {
        navItems.forEach((item) => {
          item.classList.toggle(
            "active",
            item.getAttribute("href") === `#${id}`
          );
        });
      }
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();
}

/* ---------------------------------------------------------
   3. Service Category Filtering
--------------------------------------------------------- */
function initServiceFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const serviceCards = document.querySelectorAll(".service-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      serviceCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        card.classList.toggle("filtered-out", !shouldShow);
        if (shouldShow) {
          card.classList.add("in-view");
        }
      });
    });
  });
}

/* ---------------------------------------------------------
   4. Gallery Lightbox Modal
--------------------------------------------------------- */
function initGalleryLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const galleryItems = document.querySelectorAll(".gallery-item");

  if (!lightbox || !lightboxImg || !lightboxCaption) return;

  const openLightbox = (item) => {
    const img = item.querySelector("img");
    if (!img) return;
    lightboxImg.src = img.getAttribute("src");
    lightboxImg.alt = img.getAttribute("alt") || "Gallery image";
    lightboxCaption.textContent = item.getAttribute("data-caption") || "";
    lightbox.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.add("hidden");
    lightboxImg.src = "";
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });
}

/* ---------------------------------------------------------
   5. Contact Form Validation & Feedback
--------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const fullName = document.getElementById("fullName");
  const phoneNumber = document.getElementById("phoneNumber");
  const serviceSelect = document.getElementById("serviceSelect");
  const message = document.getElementById("message");

  const nameError = document.getElementById("nameError");
  const phoneError = document.getElementById("phoneError");
  const messageError = document.getElementById("messageError");

  const formSuccess = document.getElementById("formSuccess");
  const formSuccessText = document.getElementById("formSuccessText");

  const clearError = (input, errorEl) => {
    input.classList.remove("invalid");
    errorEl.textContent = "";
  };

  const setError = (input, errorEl, text) => {
    input.classList.add("invalid");
    errorEl.textContent = text;
  };

  // Clear inline errors as user types
  fullName.addEventListener("input", () => clearError(fullName, nameError));
  phoneNumber.addEventListener("input", () => clearError(phoneNumber, phoneError));
  message.addEventListener("input", () => clearError(message, messageError));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formSuccess.classList.add("hidden");

    let isValid = true;
    const nameVal = fullName.value.trim();
    const phoneVal = phoneNumber.value.trim();
    const phoneDigits = phoneVal.replace(/\D/g, "");
    const messageVal = message.value.trim();
    const selectedService = serviceSelect.value;

    if (nameVal.length < 2) {
      setError(fullName, nameError, "Please enter your full name (at least 2 characters).");
      isValid = false;
    } else {
      clearError(fullName, nameError);
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setError(phoneNumber, phoneError, "Please enter a valid phone number (10–15 digits).");
      isValid = false;
    } else {
      clearError(phoneNumber, phoneError);
    }

    if (messageVal.length < 8) {
      setError(message, messageError, "Please enter a brief message (at least 8 characters).");
      isValid = false;
    } else {
      clearError(message, messageError);
    }

    if (!isValid) return;

    const submitBtn = document.getElementById("submitBtn");
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameVal,
          phone: phoneVal,
          service: selectedService,
          message: messageVal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data && data.fields) {
          if (data.fields.name) setError(fullName, nameError, data.fields.name);
          if (data.fields.phone) setError(phoneNumber, phoneError, data.fields.phone);
          if (data.fields.message) setError(message, messageError, data.fields.message);
        } else {
          setError(message, messageError, data.error || "Unable to submit enquiry right now.");
        }
        return;
      }

      const refId = data.enquiry && data.enquiry.id ? ` (Ref: ${data.enquiry.id})` : "";
      const serviceNote = selectedService ? ` regarding ${selectedService}` : "";
      formSuccessText.textContent = `Thank you, ${nameVal}! Your enquiry${serviceNote} has been saved${refId}. We will contact you at ${phoneVal} shortly.`;
      formSuccess.classList.remove("hidden");

      form.reset();
      formSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch {
      setError(
        message,
        messageError,
        "Backend server unreachable. Start the server with `node server.js` and open http://localhost:3000."
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}

/* ---------------------------------------------------------
   6. Scroll Reveal, Sticky Shadow & Back-to-Top
--------------------------------------------------------- */
function initScrollEffects() {
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");

  const onScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 24);
    if (backToTop) backToTop.classList.toggle("visible", y > 420);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Reveal elements smoothly on scroll
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }
}

/* ---------------------------------------------------------
   7. Footer Year
--------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
