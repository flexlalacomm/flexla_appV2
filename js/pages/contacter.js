/* Contacter Flexla : objet + message -> mail -> écran de succès */
(function () {
  var form = document.getElementById("contact-form");
  var objet = document.getElementById("objet");
  var message = document.getElementById("message");
  var err = document.getElementById("err");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (message.value.trim().length < 5) { err.textContent = "Écrivez un message un peu plus détaillé."; message.focus(); return; }
    err.textContent = "";
    flexlaWithSending(document.getElementById("send-contact"), "Envoi…", function () {
      return flexlaSendMail("Contact chauffeur — " + objet.value, {
        "Objet": objet.value,
        "Message": message.value.trim()
      });
    }).then(function () {
      form.style.display = "none";
      document.getElementById("sent").classList.add("show");
    });
  });
})();
