/* Contact form. Checks the fields, then shows the sent state. This concept sends nothing: wiring it
   to the store (Shopify's contact form or an email service) is a step for the live build. */
(function () {
  "use strict";
  var U = window.TFUI, $ = U.$, $$ = U.$$, esc = U.esc;
  var form = $("[data-contact]"), wrap = $("[data-form-wrap]"), topic = "";
  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); };

  $$("[data-topic]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      topic = topic === b.dataset.topic ? "" : b.dataset.topic;
      $$("[data-topic]", form).forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.topic === topic)); });
      $("[data-order-field]", form).hidden = !(topic === "An order" || topic === "A return");
    });
  });
  if (/size|sizing/i.test(location.hash)) $("[data-topic=\"Sizing\"]", form).click();

  function check(field, ok, msg) {
    var box = field.closest(".field"), err = $(".field-err", box);
    box.classList.toggle("is-bad", !ok);
    field.setAttribute("aria-invalid", String(!ok));
    if (err) err.textContent = ok ? "" : msg;
    return ok;
  }
  var email = $("#c-email"), msg = $("#c-msg");
  email.addEventListener("blur", function () { if (email.value) check(email, emailOk(email.value), "That email doesn’t look right."); });
  [email, msg].forEach(function (f) { f.addEventListener("input", function () { if (f.closest(".field").classList.contains("is-bad")) check(f, f === email ? emailOk(f.value) : f.value.trim().length > 1, ""); }); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var a = check(email, emailOk(email.value), email.value ? "That email doesn’t look right." : "We need your email to reply.");
    var b = check(msg, msg.value.trim().length > 1, "Tell us what it’s about.");
    if (!a || !b) { (a ? msg : email).focus(); return; }
    var name = $("#c-name").value.trim().split(" ")[0];
    wrap.innerHTML = '<div class="form-done" tabindex="-1"><svg width="40" height="40"><use href="#i-check"/></svg><b>Thanks' + (name ? ", " + esc(name) : "") + '.</b>' +
      "<p>Your message is in. We’ll reply to " + esc(email.value.trim()) + ".</p>" +
      '<button class="btn btn--light" type="button" data-again>Send another</button></div>';
    var done = $(".form-done", wrap); done.focus();
    $("[data-again]", wrap).addEventListener("click", function () { location.reload(); });
  });
})();
