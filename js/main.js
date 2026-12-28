(function () {
  "use strict";

  var CONTACT_EMAIL = "info@hafisaconsulting.com"; // TODO: confirm with the company
  var form = document.getElementById("contactForm");
  var button = document.getElementById("submitButton");
  var status = document.getElementById("formStatus");

  // The template's header turns white once the page is scrolled
  var nav = document.getElementById("mainNav");
  function shrink() { nav.classList.toggle("navbar-shrink", window.scrollY > 0); }
  shrink();
  document.addEventListener("scroll", shrink, { passive: true });

  document.getElementById("year").textContent = new Date().getFullYear();

  function show(text, isError) {
    status.textContent = text;
    status.className = isError ? "error" : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity() || document.getElementById("botcheck").checked) return;

    var data = new FormData(form);

    // Netlify Forms collects the message. Elsewhere, open the visitor's email.
    if (!/\.netlify\.app$/.test(location.hostname)) {
      location.href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(data.get("subject") || "Enquiry") +
        "&body=" + encodeURIComponent(data.get("message") + "\n\n" + data.get("name") + "\n" + data.get("phone"));
      show("Your email app should open with the message ready to send.");
      return;
    }

    button.disabled = true;
    show("Sending...");
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Request failed");
        form.reset();
        show("Message sent. We will reply as soon as we can.");
      })
      .catch(function () {
        show("The message was not sent. Please email " + CONTACT_EMAIL + ".", true);
      })
      .finally(function () { button.disabled = false; });
  });
})();
