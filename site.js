// Fills contact details from config.js into any element with data-contact="…"
(function () {
  var c = window.NDETO_CONFIG || {};
  var fee = "KES " + Number(c.consultationFeeKES || 2500).toLocaleString("en-KE");

  document.querySelectorAll("[data-contact]").forEach(function (el) {
    var key = el.getAttribute("data-contact");
    if (key === "phone") { el.href = "tel:" + c.phone; el.textContent = c.phone; }
    if (key === "whatsapp") {
      el.href = "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent("Hello Ndeto Batteries, I'd like a quote for ");
      if (!el.dataset.keepText) el.textContent = "Chat on WhatsApp";
    }
    if (key === "email") { el.href = "mailto:" + c.email; el.textContent = c.email; }
    if (key === "location") el.textContent = c.location;
    if (key === "hours") el.textContent = c.hours;
  });
  document.querySelectorAll("[data-fee]").forEach(function (el) { el.textContent = fee; });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
