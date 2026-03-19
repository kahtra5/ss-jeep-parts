(function () {
  var CART_KEY = "parts-cart";
  var whatsappNumber = "";

  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCartBar();
    renderCartDrawer();
    updateWhatsAppHref();
  }

  function addToCart(id, name, price, qty) {
    qty = qty || 1;
    var cart = getCart();
    var i = cart.findIndex(function (x) { return x.id === id; });
    if (i >= 0) cart[i].qty += qty;
    else cart.push({ id: id, name: name, price: parseFloat(price), qty: qty });
    setCart(cart);
  }

  function removeFromCart(id) {
    setCart(getCart().filter(function (x) { return x.id !== id; }));
  }

  function cartTotal() {
    return getCart().reduce(function (sum, x) { return sum + x.price * x.qty; }, 0);
  }

  function cartCount() {
    return getCart().reduce(function (sum, x) { return sum + x.qty; }, 0);
  }

  function renderCartBar() {
    var count = cartCount();
    var el = document.getElementById("cart-count");
    if (el) el.textContent = count;
    var bar = document.getElementById("cart-bar");
    if (bar) bar.style.display = count > 0 ? "flex" : "none";
  }

  function openDrawer() {
    var d = document.getElementById("cart-drawer");
    if (d) {
      d.hidden = false;
      d.setAttribute("aria-hidden", "false");
    }
  }

  function closeDrawer() {
    var d = document.getElementById("cart-drawer");
    if (d) {
      d.hidden = true;
      d.setAttribute("aria-hidden", "true");
    }
  }

  function renderCartDrawer() {
    var cart = getCart();
    var ul = document.getElementById("cart-items");
    var totalEl = document.getElementById("cart-total");
    if (!ul) return;
    if (cart.length === 0) {
      ul.innerHTML = "<li>Cart is empty</li>";
      if (totalEl) totalEl.textContent = "0.00";
      return;
    }
    ul.innerHTML = cart.map(function (item) {
      var lineTotal = (item.price * item.qty).toFixed(2);
      return "<li>" +
        "<span>" + escapeHtml(item.name) + " × " + item.qty + "</span>" +
        "<span>₹ " + lineTotal + "</span>" +
        "<button type=\"button\" class=\"cart-remove\" data-id=\"" + item.id + "\" aria-label=\"Remove\">Remove</button>" +
        "</li>";
    }).join("");
    if (totalEl) totalEl.textContent = cartTotal().toFixed(2);

    ul.querySelectorAll(".cart-remove").forEach(function (btn) {
      btn.addEventListener("click", function () {
        removeFromCart(parseInt(btn.getAttribute("data-id"), 10));
      });
    });
  }

  function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function buildWhatsAppMessage() {
    var cart = getCart();
    if (cart.length === 0) return "";
    var lines = ["*Order from catalogue*", ""];
    cart.forEach(function (x) {
      lines.push("• " + x.name + " × " + x.qty + " — ₹ " + (x.price * x.qty).toFixed(2));
    });
    lines.push("");
    lines.push("Total: ₹ " + cartTotal().toFixed(2));
    return encodeURIComponent(lines.join("\n"));
  }

  function setWhatsAppLinks() {
    var num = whatsappNumber.replace(/\D/g, "");
    var links = document.querySelectorAll("#whatsapp-link, #whatsapp-link-drawer");
    if (!num) {
      links.forEach(function (a) {
        a.href = "#";
        a.removeAttribute("target");
        a.dataset.noNumber = "1";
      });
      return;
    }
    var base = "https://wa.me/" + num;
    var msg = buildWhatsAppMessage();
    var href = msg ? base + "?text=" + msg : base;
    links.forEach(function (a) {
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      a.removeAttribute("data-no-number");
    });
  }

  function updateWhatsAppHref() {
    setWhatsAppLinks();
  }

  function handleWhatsAppClick(e) {
    var num = whatsappNumber.replace(/\D/g, "");
    if (!num) {
      e.preventDefault();
      alert("WhatsApp number is not configured. Please contact the shop for orders.");
      return;
    }
    if (getCart().length === 0) {
      e.preventDefault();
      alert("Your cart is empty. Add some products first.");
      return;
    }
  }

  document.getElementById("cart-toggle") && document.getElementById("cart-toggle").addEventListener("click", function () {
    renderCartDrawer();
    openDrawer();
  });
  document.getElementById("cart-close") && document.getElementById("cart-close").addEventListener("click", closeDrawer);
  document.getElementById("cart-backdrop") && document.getElementById("cart-backdrop").addEventListener("click", closeDrawer);

  document.querySelectorAll("#whatsapp-link, #whatsapp-link-drawer").forEach(function (a) {
    a.addEventListener("click", handleWhatsAppClick);
  });

  document.querySelectorAll(".btn-add").forEach(function (btn) {
    btn.addEventListener("click", function () {
      addToCart(
        parseInt(btn.getAttribute("data-id"), 10),
        btn.getAttribute("data-name"),
        btn.getAttribute("data-price")
      );
      updateWhatsAppHref();
    });
  });

  var searchEl = document.getElementById("search");
  var brandEl = document.getElementById("brand-filter");
  var productList = document.getElementById("product-list");
  var noResults = document.getElementById("no-results");

  function filterProducts() {
    var q = (searchEl && searchEl.value) ? searchEl.value.trim().toLowerCase() : "";
    var brand = (brandEl && brandEl.value) ? brandEl.value : "";
    var cards = productList ? productList.querySelectorAll(".product-card") : [];
    var visible = 0;
    cards.forEach(function (card) {
      var name = (card.getAttribute("data-name") || "").toLowerCase();
      var cardBrand = card.getAttribute("data-brand") || "";
      var matchSearch = !q || name.indexOf(q) >= 0;
      var matchBrand = !brand || cardBrand === brand;
      var show = matchSearch && matchBrand;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (noResults) noResults.hidden = visible > 0;
  }

  if (searchEl) searchEl.addEventListener("input", filterProducts);
  if (brandEl) brandEl.addEventListener("change", filterProducts);

  fetch("/api/config")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      whatsappNumber = data.whatsapp_number || "";
      setWhatsAppLinks();
    })
    .catch(function () { setWhatsAppLinks(); });

  setCart(getCart());
  updateWhatsAppHref();
})();
