/* Pneumatiques : état -> demande (photos réelles + signature) -> mail FormSubmit */
(function () {
  var sv = document.getElementById("step-view");
  var sf = document.getElementById("step-form");
  var content = document.querySelector(".content");

  function show(s) { sv.classList.remove("active"); sf.classList.remove("active"); s.classList.add("active"); content.scrollTop = 0; }
  document.getElementById("go-form").addEventListener("click", function () { show(sf); setTimeout(initSign, 50); });
  document.getElementById("back-form").addEventListener("click", function () { show(sv); });
  document.getElementById("back-view").addEventListener("click", function () { location.href = "suivi-vehicule.html"; });

  /* ── Compression d'image côté navigateur (≈1200px, JPEG) ── */
  function compressImage(file, maxSize, quality) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        c.toBlob(function (blob) { URL.revokeObjectURL(url); resolve(blob || file); }, "image/jpeg", quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  function setInputFile(input, file) {
    var dt = new DataTransfer(); dt.items.add(file); input.files = dt.files;
  }

  /* ── Zones photo : sélection -> compression -> aperçu ── */
  document.querySelectorAll(".photo-zone input[type=file]").forEach(function (input) {
    input.addEventListener("change", function () {
      if (!input.files || !input.files[0]) return;
      var zone = input.closest(".photo-zone");
      var orig = input.files[0];
      compressImage(orig, 1200, 0.7).then(function (blob) {
        var named = new File([blob], (input.name.replace(/[^\w]+/g, "_")) + ".jpg", { type: "image/jpeg" });
        setInputFile(input, named);
        var prev = zone.querySelector(".photo-prev");
        prev.src = URL.createObjectURL(named);
        zone.classList.add("has");
      });
    });
  });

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

  /* ── Envoi : signature -> image, identité, puis submit natif (avec pièces jointes) ── */
  var form = document.getElementById("pneu-form");
  var btn = document.getElementById("send-pneus");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!drawn) { alert("Merci de signer la demande avant de l'envoyer."); return; }
    var id = flexlaGetIdentity();
    document.getElementById("f-email").value = id.email || "non renseigné";
    document.getElementById("f-phone").value = id.phone || "non renseigné";
    document.getElementById("pneu-next").value = location.origin + location.pathname.replace(/[^/]+$/, "") + "merci.html";
    btn.disabled = true; btn.style.opacity = "0.7"; btn.textContent = "Envoi…";
    canvas.toBlob(function (blob) {
      if (blob) setInputFile(document.getElementById("sign-file"), new File([blob], "signature.png", { type: "image/png" }));
      form.submit();
    }, "image/png");
  });
})();
