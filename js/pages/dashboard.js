/* Dashboard : injecte l'image du véhicule (configurateur Tesla) */
(function () {
  var CAR = "https://static-assets.tesla.com/configurator/compositor?context=design_studio_2&options=$MT367,$PPSW,$W38C,$IBB4&view=STUD_3QTR&model=m3&size=1400&bkba_opt=1&crop=0,0,0,0&overlay=0&";
  document.querySelectorAll("img.car").forEach(function (i) { i.src = CAR; });
})();
