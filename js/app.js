/* ============================================================
   FLEXLA — moteur commun (sans serveur ni BDD)
   - Identité chauffeur (email + tél) stockée en session
   - Envoi des formulaires par mail via Web3Forms
   - Garde d'accès + fondu d'entrée de page
   ============================================================ */

/* 1) CONFIG ------------------------------------------------- */
window.FLEXLA = {
  // Envoi des mails via FormSubmit.co (sans clé, sans inscription).
  // 1ère soumission => mail d'activation reçu sur cette adresse, à confirmer une fois.
  CONTACT_EMAIL: "lacomm@goflexla.com",
};

/* 2) IDENTITÉ CHAUFFEUR ------------------------------------- */
function flexlaSaveIdentity(email, phone) {
  try {
    sessionStorage.setItem("flexla_email", email || "");
    sessionStorage.setItem("flexla_phone", phone || "");
  } catch (e) {}
}
function flexlaGetIdentity() {
  try {
    return {
      email: sessionStorage.getItem("flexla_email") || "",
      phone: sessionStorage.getItem("flexla_phone") || "",
    };
  } catch (e) { return { email: "", phone: "" }; }
}
/* Garde d'accès : renvoie à la connexion si pas identifié */
function flexlaRequireAuth() {
  // Aperçu : pas de redirection quand la page est embarquée (galerie en iframe)
  try { if (window.self !== window.top) return true; } catch (e) { return true; }
  var id = flexlaGetIdentity();
  if (!id.email) { window.location.replace("index.html"); return false; }
  return true;
}

/* 3) ENVOI DE MAIL (Web3Forms) ------------------------------ */
/* sujet = objet du mail · champs = objet {Libellé: valeur}
   Renvoie une Promise (résolue si envoyé). */
function flexlaSendMail(sujet, champs) {
  var id = flexlaGetIdentity();
  var payload = {
    _subject: sujet,
    _template: "table",
    _captcha: "false",
    "Chauffeur (email)": id.email || "non renseigné",
    "Chauffeur (téléphone)": id.phone || "non renseigné",
  };
  for (var k in champs) { if (champs.hasOwnProperty(k)) payload[k] = champs[k]; }

  return fetch("https://formsubmit.co/ajax/" + encodeURIComponent(window.FLEXLA.CONTACT_EMAIL), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).then(function (r) { return r.json(); })
    .then(function (data) { if (String(data.success) !== "true") throw new Error(data.message || "Échec de l'envoi"); return data; });
}

/* 4) Petit feedback de bouton pendant l'envoi --------------- */
function flexlaWithSending(btn, label, fn) {
  if (!btn) return fn();
  var original = btn.textContent;
  btn.disabled = true; btn.style.opacity = "0.7"; btn.textContent = label || "Envoi…";
  return fn().then(function (res) {
    btn.textContent = "Envoyé ✓"; btn.style.background = "var(--status-ok)";
    return res;
  }).catch(function (err) {
    btn.disabled = false; btn.style.opacity = "1"; btn.textContent = original;
    alert("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
    throw err;
  });
}

/* 4b) NAVIGATION ------------------------------------------- */
/* Définition unique de la barre du bas (générée dans .navbar) */
var FLEXLA_NAV = [
  { key: "accueil",    label: "Accueil",    href: "dashboard.html",      icon: '<path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/><path d="M9 21V12h6v9"/>' },
  { key: "compte",     label: "Compte",     href: "mon-compte.html",     icon: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>' },
  { key: "contrat",    label: "Contrat",    href: "mon-contrat.html",    icon: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>' },
  { key: "echeances",  label: "Échéances",  href: null,                  icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
  { key: "entretiens", label: "Entretiens", href: "suivi-vehicule.html", icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' },
  { key: "factures",   label: "Factures",   href: null,                  icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16l3-2 2 2 2-2 2 2 3 2V4a2 2 0 0 0-2-2z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/>' },
];
/* Génère la barre de nav dans .navbar selon l'écran actif (data-active) */
function flexlaBuildNav(activeKey) {
  var nav = document.querySelector(".navbar");
  if (!nav) return;
  var embedded = false; try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  nav.innerHTML = FLEXLA_NAV.map(function (n) {
    var active = n.key === activeKey;
    return '<div class="nav-item' + (active ? " active" : "") + '" data-href="' + (n.href || "") + '">' +
           '<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + n.icon + '</svg>' +
           '<span>' + n.label + '</span></div>';
  }).join("");
  nav.querySelectorAll(".nav-item").forEach(function (it) {
    if (it.classList.contains("active")) return;
    var href = it.getAttribute("data-href");
    if (href) { it.style.cursor = "pointer"; if (!embedded) it.addEventListener("click", function () { location.href = href; }); }
    else { it.style.opacity = "0.32"; it.style.pointerEvents = "none"; }
  });
}
/* Boutons retour -> dashboard (sauf data-noback géré par la page) */
function flexlaWireBack() {
  document.querySelectorAll(".back-btn").forEach(function (b) {
    if (b.dataset.noback) return;
    b.style.cursor = "pointer";
    b.addEventListener("click", function () { location.href = "dashboard.html"; });
  });
}

/* 5) Auto-init de page -------------------------------------- */
/* Piloté par des attributs sur <body> :
   - data-protected  => garde d'accès (renvoie à la connexion si pas identifié)
   - présence .navbar => câblage automatique de la barre de navigation        */
document.addEventListener("DOMContentLoaded", function () {
  if (document.body.hasAttribute("data-protected")) {
    if (!flexlaRequireAuth()) return;
  }
  var nav = document.querySelector(".navbar");
  if (nav) flexlaBuildNav(nav.getAttribute("data-active") || "");
  flexlaWireBack();

  // Fondu d'entrée
  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 260ms cubic-bezier(0.16,1,0.3,1)";
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.style.opacity = "1"; });
  });
});
