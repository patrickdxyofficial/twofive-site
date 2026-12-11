/* Cart page: the same cart as the drawer (site.js keeps it in localStorage), laid out as a page.
   Checkout hands the lines to the Two Five Shopify store through its cart permalink. */
(function () {
  "use strict";
  var U = window.TFUI, TF = window.TF, $ = U.$;
  var lines = $("[data-page-lines]"), page = $("[data-cartpage]"), recs = $("[data-cart-recs]");
  U.bindLines(lines);

  function render() {
    var cart = U.cart(), n = U.count(), s = U.subtotal();
    page.classList.toggle("is-empty", !cart.length);
    lines.innerHTML = cart.length ? cart.map(U.lineHTML).join("") : U.emptyHTML();
    $("[data-summary]").hidden = !cart.length;
    $("[data-page-ship]").innerHTML = U.shipHTML();
    $("[data-page-ship]").classList.toggle("is-free", cart.length > 0 && s >= TF.freeShip);
    $("[data-page-subtotal]").textContent = U.money(s);
    $("[data-page-count]").textContent = n ? "(" + n + (n === 1 ? " item)" : " items)") : "";
    $("[data-page-shipcost]").textContent = s >= TF.freeShip ? "Free" : "Worked out at checkout";
    var keys = cart.map(function (l) { return l.key; });
    var hasGlove = keys.some(function (k) { return k.indexOf("glove-") === 0; });
    var items = TF.list.filter(function (x) { return keys.indexOf(x.id) < 0; });
    items.sort(function (a, b) { return (hasGlove ? (a.cat === "gloves") - (b.cat === "gloves") : (b.cat === "gloves") - (a.cat === "gloves")); });
    U.grid(recs, items.slice(0, 4));
  }
  document.addEventListener("cart:change", render);
  render();
})();
