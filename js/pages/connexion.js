/* Connexion : email + téléphone -> mémorisé -> dashboard */
(function () {
  var form = document.getElementById("login-form");
  var email = document.getElementById("email");
  var phone = document.getElementById("phone");
  var err = document.getElementById("err");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var em = email.value.trim(), ph = phone.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { err.textContent = "Entrez une adresse e-mail valide."; email.focus(); return; }
    if (ph.replace(/\D/g, "").length < 8) { err.textContent = "Entrez un numéro de téléphone valide."; phone.focus(); return; }
    err.textContent = "";
    flexlaSaveIdentity(em, ph);
    document.body.style.opacity = "0";
    setTimeout(function () { window.location.href = "dashboard.html"; }, 220);
  });
})();
