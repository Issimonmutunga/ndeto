// Consultation booking: collects details, takes payment via Paystack, then confirms.
(function () {
  var c = window.NDETO_CONFIG || {};
  var form = document.getElementById("bookingForm");
  var errorBox = document.getElementById("formError");
  var payBtn = document.getElementById("payBtn");
  var key = c.paystackPublicKey || "";
  var keyMissing = !/^pk_(live|test)_[A-Za-z0-9]+$/.test(key) || /REPLACE/.test(key);

  if (keyMissing) document.getElementById("keyWarning").classList.remove("hidden");

  // Earliest bookable date: tomorrow
  var d = new Date(); d.setDate(d.getDate() + 1);
  form.date.min = d.toISOString().slice(0, 10);

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function normalisePhone(p) {
    var digits = p.replace(/\D/g, "");
    if (/^0[17]\d{8}$/.test(digits)) return "254" + digits.slice(1);
    if (/^254[17]\d{8}$/.test(digits)) return digits;
    if (/^[17]\d{8}$/.test(digits)) return "254" + digits;
    return null;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.classList.add("hidden");

    var data = Object.fromEntries(new FormData(form).entries());
    if (!data.name.trim()) return showError("Please enter your name.");
    var phone = normalisePhone(data.phone || "");
    if (!phone) return showError("Please enter a valid Kenyan phone number, e.g. 0712 345 678.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || "")) return showError("Please enter a valid email address.");
    if (!data.date) return showError("Please pick a preferred date.");
    if (keyMissing) return showError("Online payment isn't set up yet. Please contact us by phone or WhatsApp to book.");
    if (typeof PaystackPop === "undefined") return showError("The payment window couldn't load. Check your connection and try again.");

    payBtn.disabled = true;
    var reference = "NDETO-" + Date.now().toString(36).toUpperCase();

    var popup = new PaystackPop();
    popup.newTransaction({
      key: key,
      email: data.email.trim(),
      amount: Number(c.consultationFeeKES || 2500) * 100, // subunits
      currency: "KES",
      reference: reference,
      channels: ["mobile_money", "card"],
      metadata: {
        custom_fields: [
          { display_name: "Name", variable_name: "name", value: data.name.trim() },
          { display_name: "Phone", variable_name: "phone", value: "+" + phone },
          { display_name: "Preferred date", variable_name: "date", value: data.date },
          { display_name: "Format", variable_name: "format", value: data.format },
          { display_name: "Topic", variable_name: "topic", value: data.topic },
          { display_name: "Details", variable_name: "details", value: (data.details || "").slice(0, 500) }
        ]
      },
      onSuccess: function (tx) {
        var ref = tx.reference || reference;
        document.getElementById("ref").textContent = ref;
        var msg = "Consultation booked and paid.\nRef: " + ref + "\nName: " + data.name +
          "\nPhone: +" + phone + "\nDate: " + data.date + "\nFormat: " + data.format +
          "\nTopic: " + data.topic + (data.details ? "\nDetails: " + data.details : "");
        document.getElementById("waConfirm").href = "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(msg);
        form.classList.add("hidden");
        document.getElementById("success").classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      onCancel: function () {
        payBtn.disabled = false;
        showError("Payment was cancelled. Your booking is not confirmed until payment is complete.");
      },
      onError: function (err) {
        payBtn.disabled = false;
        showError("Payment couldn't start: " + ((err && err.message) || "please try again."));
      }
    });
  });
})();
