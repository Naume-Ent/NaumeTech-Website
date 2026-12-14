(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form || !window.fetch || !window.FormData) return;

  var submitButton = form.querySelector('[type="submit"]');
  var feedback = form.querySelector("[data-fs-error]");
  var pending = false;

  form.addEventListener("submit", async function (event) {
    // Native browser submission remains available when JavaScript is disabled.
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    if (pending) return;

    // Do not send honeypot submissions. No client-side anti-spam check
    // replaces provider-side bot protection and rate limits.
    var trap = form.elements.namedItem("_gotcha");
    if (trap && trap.value.trim()) return;

    pending = true;
    if (feedback) feedback.textContent = "";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }

    try {
      var response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" },
        mode: "cors",
        credentials: "omit",
        redirect: "follow"
      });

      if (!response.ok) {
        var message = "We couldn't send your enquiry. Please try again or email info@naumetech.com.";
        if (response.status === 429) {
          message = "Too many requests. Please try again later or email info@naumetech.com.";
        }
        throw new Error(message);
      }

      // Redirect only after Formspree confirms a successful response.
      window.location.assign("/thank-you.html");
    } catch (error) {
      if (feedback) {
        feedback.textContent = error && error.message && !/^Failed to fetch/i.test(error.message)
          ? error.message
          : "We couldn't submit your enquiry. Please try again or email info@naumetech.com.";
      }
      pending = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
    }
  });
})();
