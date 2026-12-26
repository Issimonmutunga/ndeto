// Consultation booking: collects details, takes payment via Paystack, then confirms.
(function () {
  var c = window.NDETO_CONFIG || {};
  var form = document.getElementById("bookingForm");
  var errorBox = document.getElementById("formError");
  var payBtn = document.getElementById("payBtn");
  var steps = document.querySelectorAll("#stepper li");
  var key = c.paystackPublicKey || "";
  var keyMissing = !/^pk_(live|test)_[A-Za-z0-9]+$/.test(key) || /REPLACE/.test(key);

  if (keyMissing) document.getElementById("keyWarning").classList.remove("hidden");

  // Earliest bookable date: tomorrow
  var d = new Date(); d.setDate(d.getDate() + 1);
  form.date.min = d.toISOString().slice(0, 10);

  function setStep(n) {
    steps.forEach(function (li, i) {
      li.classList.toggle("active", i === n);
      li.classList.toggle("done", i < n);
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
  }

  function setBusy(busy) {
    payBtn.disabled = busy;
    payBtn.classList.toggle("is-busy", busy);
  }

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

  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    phone: function (v) { return normalisePhone(v) ? "" : "Enter a Kenyan number, e.g. 0712 345 678."; },
    email: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? "" : "Enter a valid email for your receipt."; },
    date: function (v) {
      if (!v) return "Pick a preferred date.";
      if (v < form.date.min) return "Choose a date from tomorrow onwards.";
      var day = new Date(v + "T12:00:00").getDay();
      if ((c.closedWeekdays || []).indexOf(day) !== -1) {
        return "We're closed on " + ["Sundays","Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays"][day] + ". Please pick another day.";
      }
      return "";
    }
  };

  function check(name) {
    var input = form.elements[name];
    var msg = rules[name](input.value || "");
    var out = document.getElementById("err-" + name);
    out.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  // Validate a field when the user leaves it, and re-check as they fix it
  Object.keys(rules).forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener("blur", function () { if (input.value) check(name); });
    input.addEventListener("input", function () { if (input.getAttribute("aria-invalid") === "true") check(name); });
    input.addEventListener("change", function () { if (name === "date") check(name); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.classList.add("hidden");

    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      if (!check(name) && !firstBad) firstBad = form.elements[name];
    });
    if (firstBad) { firstBad.focus(); return; }

    if (keyMissing) return showError("Online payment isn't set up yet. Please call or WhatsApp us to book.");
    if (typeof PaystackPop === "undefined") return showError("The payment window couldn't load. Check your connection and try again.");

    var data = Object.fromEntries(new FormData(form).entries());
    var phone = normalisePhone(data.phone);
    var reference = "NDETO-" + Date.now().toString(36).toUpperCase();

    setBusy(true);
    setStep(1);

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
        setStep(2);
        var done = document.getElementById("success");
        done.classList.remove("hidden");
        done.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      onCancel: function () {
        setBusy(false);
        setStep(0);
        showError("Payment was cancelled. Your booking isn't confirmed until payment is complete.");
      },
      onError: function (err) {
        setBusy(false);
        setStep(0);
        showError("Payment couldn't start: " + ((err && err.message) || "please try again."));
      }
    });
  });
})();
