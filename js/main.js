// Hafisa Consulting — website scripts.
//
// Settings are kept at the top so the next developer can update them
// in one place when the real company details arrive.

var CONTACT_EMAIL = "info@hafisaconsulting.com"; // TODO: confirm the real company email
// Paste the free access key from https://web3forms.com between the quotes.
// While it is empty, the enquiry is opened in the visitor's email
// programme addressed to CONTACT_EMAIL instead of being sent.
var WEB3FORMS_KEY = "";

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Header shadow and back-to-top button once the page is scrolled
  var header = document.getElementById("siteHeader");
  var backToTop = document.getElementById("backToTop");

  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 24);
    backToTop.classList.toggle("visible", window.scrollY > 600);
  }

  // Throttle the scroll handler to one run per animation frame
  var scrollTicking = false;
  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        onScroll();
        scrollTicking = false;
      });
    }
  }, { passive: true });
  onScroll();

  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  // Mobile navigation
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  function closeMobileNav() {
    mainNav.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  navToggle.addEventListener("click", function () {
    var isOpen = mainNav.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  mainNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      closeMobileNav();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMobileNav();
    }
  });

  // Underline the nav link for the section currently in view
  var navLinks = mainNav.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });

    navLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) {
        navObserver.observe(section);
      }
    });
  }

  // Fade elements in as they scroll into view (once per element)
  var revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(function (element) {
      element.classList.add("visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  // Contact form validation and submission
  var form = document.getElementById("contactForm");
  var submitButton = document.getElementById("submitButton");
  var formStatus = document.getElementById("formStatus");

  function setError(fieldId, message) {
    var field = document.getElementById(fieldId);
    var error = form.querySelector('[data-error="' + fieldId + '"]');
    field.classList.toggle("invalid", Boolean(message));
    if (error) {
      error.textContent = message || "";
      error.classList.toggle("visible", Boolean(message));
    }
    return !message;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function isValidPhone(value) {
    return value.trim() === "" || /^[+()\-.\s\d]{7,20}$/.test(value);
  }

  ["name", "email", "phone", "message"].forEach(function (fieldId) {
    var field = document.getElementById(fieldId);
    field.addEventListener("input", function () { setError(fieldId, ""); });
  });

  function validateForm() {
    var name = document.getElementById("name").value.trim();
    var email = document.getElementById("email").value.trim();
    var phone = document.getElementById("phone").value.trim();
    var message = document.getElementById("message").value.trim();

    var valid = true;
    var firstInvalidField = null;

    function check(fieldId, errorMessage) {
      if (!setError(fieldId, errorMessage)) {
        valid = false;
        if (!firstInvalidField) {
          firstInvalidField = fieldId;
        }
      }
    }

    check("name", name.length < 2 ? "Please enter your full name." : "");
    check("email", isValidEmail(email) ? "" : "Please enter a valid email address.");
    check("phone", isValidPhone(phone) ? "" : "Please enter a valid phone number, or leave this field empty.");
    check("message", message.length < 10 ? "Please enter a message of at least 10 characters." : "");

    if (firstInvalidField) {
      var invalidField = document.getElementById(firstInvalidField);
      invalidField.focus();
      // Brief shake to draw attention to the field that needs fixing
      if (!prefersReducedMotion) {
        invalidField.classList.remove("shake");
        void invalidField.offsetWidth;
        invalidField.classList.add("shake");
        invalidField.addEventListener("animationend", function handler() {
          invalidField.classList.remove("shake");
          invalidField.removeEventListener("animationend", handler);
        });
      }
    }

    return valid;
  }

  function collectFormData() {
    return {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      subject: document.getElementById("subject").value.trim(),
      message: document.getElementById("message").value.trim()
    };
  }

  function openInEmailProgramme(data) {
    var subject = data.subject || "Consultation enquiry";
    var lines = [
      "Name: " + data.name,
      "Email: " + data.email
    ];

    if (data.phone) {
      lines.push("Phone: " + data.phone);
    }

    lines.push("");
    lines.push(data.message);

    var mailtoUrl =
      "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));

    window.location.href = mailtoUrl;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    formStatus.textContent = "";
    formStatus.className = "form-status";

    if (!validateForm()) {
      return;
    }

    // Silently drop submissions that tick the hidden spam trap
    if (document.getElementById("botcheck").checked) {
      return;
    }

    var data = collectFormData();
    var buttonLabel = submitButton.querySelector(".button-label");

    submitButton.disabled = true;
    submitButton.classList.add("loading");
    buttonLabel.textContent = "Sending...";

    function finish(successMessage, isError) {
      submitButton.disabled = false;
      submitButton.classList.remove("loading");
      buttonLabel.textContent = "Send Message";
      formStatus.textContent = successMessage;
      formStatus.classList.add(isError ? "error" : "success");
    }

    // On Netlify the form is collected by Netlify Forms
    if (/\.netlify\.app$/.test(window.location.hostname)) {
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Request failed");
          }
          form.reset();
          finish("Thank you. Your message has been sent and we will reply as soon as we can.", false);
        })
        .catch(function () {
          finish("Sorry, your message could not be sent. Please email us directly at " + CONTACT_EMAIL + ".", true);
        });
    } else if (WEB3FORMS_KEY) {
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.assign({ access_key: WEB3FORMS_KEY, from_name: "Hafisa Consulting website" }, data,
          { subject: data.subject || "Consultation enquiry" }))
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Request failed");
          }
          form.reset();
          finish("Thank you. Your message has been sent and we will reply as soon as we can.", false);
        })
        .catch(function () {
          finish("Sorry, your message could not be sent. Please email us directly at " + CONTACT_EMAIL + ".", true);
        });
    } else {
      // No form endpoint configured yet, so hand the enquiry to the
      // visitor's email programme instead of pretending to send it.
      openInEmailProgramme(data);
      finish("Your email programme should now be open with the message ready to send to " + CONTACT_EMAIL + ".", false);
    }
  });
})();
