// Site-wide settings. Edit these values — everything else reads from here.
window.NDETO_CONFIG = {
  // Contact details (replace the placeholders)
  phone: "+254724670621",          // shown as tap-to-call
  whatsapp: "254724670621",        // international format, digits only
  email: "info@ndetobatteries.com",
  location: "Nairobi, Kenya",
  hours: "Mon–Sat, 8:00–18:00",

  // Social pages: paste full links, e.g. "https://instagram.com/ndetobatteries".
  // Empty ones stay hidden in the footer; WhatsApp always shows, from the number above.
  social: {
    instagram: "",
    facebook: "",
    tiktok: "",
    x: ""
  },

  // Consultation booking (paywalled)
  consultationFeeKES: 2500,
  // Days consultations can't be booked: 0 = Sunday … 6 = Saturday. Use [] to allow every day.
  closedWeekdays: [0],

  // Paystack PUBLIC key (starts with pk_live_ or pk_test_). Never put the secret key here.
  // Get it from https://dashboard.paystack.com/#/settings/developers
  // Paystack Kenya supports M-Pesa and cards in KES.
  paystackPublicKey: "pk_test_REPLACE_ME"
};
