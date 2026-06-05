/* Pneumatiques : état -> demande de changement (photos + signature) -> mail */
(function () {
  var sv = document.getElementById("step-view");
  var sf = document.getElementById("step-form");
  var content = document.querySelector(".content");

  function show(s) { sv.classList.remove("active"); sf.classList.remove("active"); s.classList.add("active"); content.scrollTop = 0; }
  document.getElementById("go-form").addEventListener("click", function () { show(sf); setTimeout(initSign, 50); });
  document.getElementById("back-form").addEventListener("click", function () { show(sv); });
  document.getElementById("back-view").addEventListener("click", function () { location.href = "suivi-vehicule.html"; });

  /* ── Signature dessinable (doigt + souris) ── */
  var canvas = document.getElementById("sign-canvas");
  var ctx = canvas.getContext("2d");
  var hint = document.getElementById("sign-hint");
  var drawing = false, sized = false, drawn = false;

  function initSign() {
    if (sized) return;
    var r = canvas.getBoundingClientRect();
    if (!r.width) return;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#fff";
    sized = true;
  }
  function pos(e) { var r = canvas.getBoundingClientRect(); var t = e.touches ? e.touches[0] : e; return { x: t.clientX - r.left, y: t.clientY - r.top }; }
  function start(e) { initSign(); drawing = true; drawn = true; hint.style.display = "none"; var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); }
  function move(e) { if (!drawing) return; var p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); }
  function end() { drawing = false; }

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);
  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", end);

  document.getElementById("sign-clear").addEventListener("click", function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height); hint.style.display = ""; drawn = false;
  });

  /* ── Envoi de la demande par mail ── */
  document.getElementById("send-pneus").addEventListener("click", function () {
    if (!drawn) { alert("Merci de signer la demande avant de l'envoyer."); return; }
    flexlaWithSending(this, "Envoi…", function () {
      return flexlaSendMail("Demande de changement de pneumatiques", {
        "Type": "Demande de changement de pneumatiques",
        "Véhicule": "Model 3 · AB-123-CD",
        "Kilométrage": "163 144 km",
        "Taille avant": "205/55 R16",
        "Taille arrière": "205/55 R16",
        "Signature": "Signée par le chauffeur",
        "Note": "Photos des pneus à récupérer (upload réel à venir)."
      });
    });
  });
})();
