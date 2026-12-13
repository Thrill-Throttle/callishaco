(function () {
  "use strict";

  var PRODUCT_KEY = "callisha.products.v1";
  var SETTINGS_KEY = "callisha.settings.v1";
  var defaultProducts = [
    { id: "project-1", name: "Project 1", category: "Handmade project", description: "A handmade keepsake created to hold a special memory.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%201/4046133487588218000.jpg" },
    { id: "project-2", name: "Project 2", category: "Handmade project", description: "A personalised keepsake, thoughtfully made by hand.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%202/4043395785583432700.jpg" },
    { id: "project-3", name: "Project 3", category: "Handmade project", description: "A custom creation made with your favourite details.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%203/4041996099028889600.jpg" },
    { id: "project-4", name: "Project 4", category: "Handmade project", description: "One of a kind, made to celebrate your story.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%204/4041977834814591000.jpg" },
    { id: "project-5", name: "Project 5", category: "Handmade project", description: "A memory-filled handmade keepsake, made just for you.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%205/4041261303086826500.jpg" },
    { id: "project-6", name: "Project 6", category: "Handmade project", description: "A personal keepsake with all the little details you love.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%206/4041255111842953700.jpg" },
    { id: "project-7", name: "Project 7", category: "Handmade project", description: "Made by hand to keep a favourite moment close.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%207/4039795431245514000.jpg" },
    { id: "project-8", name: "Project 8", category: "Handmade project", description: "A thoughtful custom creation, made with care.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%208/4033951407263695400.jpg" },
    { id: "project-9", name: "Project 9", category: "Handmade project", description: "A little handmade reminder of someone special.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%209/4039063498362343400.jpg" },
    { id: "project-10", name: "Project 10", category: "Handmade project", description: "An original handmade keepsake from Callisha Co.", symbol: "♡", colour: "#e9ded0", image: "assets/Project%2010/instagram-post-callishalk-DgYCN4NI-2026-12-08.jpg" }
  ];
  var defaultSettings = {
    tagline: "Keepsakes for the calli.co_ers — made slowly, thoughtfully, and just for you.",
    location: "Jaffna, Sri Lanka",
    instagram: "callisha_lk"
  };
  var TICKET_KEY = "callisha.tickets.v1";

  function readJson(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error("Could not read Callisha Co. website data.", error);
      return fallback;
    }
  }

  function safeInstagram(handle) {
    var clean = String(handle || "").replace(/^@/, "").trim();
    return /^[a-zA-Z0-9._]{1,30}$/.test(clean) ? clean : defaultSettings.instagram;
  }

  function renderProducts(container, products) {
    if (!products.length) {
      container.innerHTML = '<p class="empty-products">We’re making room for the next little keepsake. Check back soon or message us with your idea.</p>';
      return;
    }
    container.innerHTML = products.map(function (product) {
      var colour = /^#[0-9a-fA-F]{6}$/.test(product.colour || "") ? product.colour : "#e9e1d4";
      var image = product.image && /^(https:\/\/\S+|assets\/[\w%./-]+|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/i.test(product.image)
        ? '<img src="' + escapeHtml(product.image) + '" alt="Handmade keepsake" loading="lazy">'
        : "";
      return '<article class="product-card"><div class="product-art" style="--product-bg:' + colour + '"><div class="product-illustration"><span aria-hidden="true">' + escapeHtml(product.symbol || "♡") + '</span></div>' + image + '</div><div class="product-info"><p>' + escapeHtml(product.description) + '</p><a class="product-order" href="contact.html">Ask us about this creation ↗</a></div></article>';
    }).join("");
  }

  function safeInstagramUrl() {
    var settings = readJson(SETTINGS_KEY, defaultSettings);
    return safeInstagram(settings.instagram);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  var settings = Object.assign({}, defaultSettings, readJson(SETTINGS_KEY, {}));
  document.querySelectorAll(".announcement").forEach(function (element) {
    element.innerHTML = "Made with love in " + escapeHtml(settings.location) + ' <span aria-hidden="true">♡</span>';
  });
  document.querySelectorAll(".hero-intro").forEach(function (element) {
    element.textContent = settings.tagline;
  });
  document.querySelectorAll('a[href*="instagram.com"]').forEach(function (link) {
    link.href = "https://instagram.com/" + safeInstagram(settings.instagram);
    if (link.textContent.indexOf("@callisha_lk") !== -1) {
      link.textContent = link.textContent.replace("@callisha_lk", "@" + safeInstagram(settings.instagram));
    }
  });
  document.querySelectorAll("[data-year]").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });
  document.querySelectorAll("[data-products]").forEach(function (container) {
    var products = readJson(PRODUCT_KEY, defaultProducts);
    var mode = container.getAttribute("data-products");
    renderProducts(container, mode === "featured" ? products.slice(0, 3) : products);
  });

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = document.getElementById("contact-message");
      var tickets = readJson(TICKET_KEY, []);
      if (!Array.isArray(tickets)) tickets = [];
      var ticket = {
        id: window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : "ticket-" + Date.now().toString(36),
        name: document.getElementById("contact-name").value.trim(),
        email: document.getElementById("contact-email").value.trim(),
        phone: document.getElementById("contact-phone").value.trim(),
        note: document.getElementById("contact-note").value.trim(),
        createdAt: new Date().toISOString(),
        read: false
      };
      if (!ticket.name || !ticket.email || !ticket.phone || !ticket.note) {
        status.textContent = "Please complete all fields before sending.";
        status.classList.add("error");
        return;
      }
      tickets.unshift(ticket);
      try {
        localStorage.setItem(TICKET_KEY, JSON.stringify(tickets));
        contactForm.reset();
        status.textContent = "Thank you! Your message was saved in this browser.";
        status.classList.remove("error");
      } catch (error) {
        console.error("Could not save your Callisha Co. message.", error);
        status.textContent = "We couldn’t save your message in this browser. Please contact us on Instagram instead.";
        status.classList.add("error");
      }
    });
  }

  var menuButton = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      var open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("open", open);
    });
  }
}());
