(function () {
  "use strict";

  var KEYS = {
    products: "callisha.products.v1",
    settings: "callisha.settings.v1",
    tickets: "callisha.tickets.v1",
    account: "callisha.admin.account.v1",
    session: "callisha.admin.session.v1"
  };
  var defaults = {
    products: [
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
    ],
    settings: {
      tagline: "Keepsakes for the calli.co_ers — made slowly, thoughtfully, and just for you.",
      location: "Jaffna, Sri Lanka",
      instagram: "callisha_lk"
    }
  };
  var loginView = document.getElementById("login-view");
  var dashboard = document.getElementById("dashboard");
  var loginForm = document.getElementById("login-form");
  var loginMessage = document.getElementById("login-message");
  var projectForm = document.getElementById("project-form");
  var projectList = document.getElementById("project-list");
  var ticketList = document.getElementById("ticket-list");

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error("Could not read saved Callisha Co. admin data.", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      throw new Error("Could not save your changes in this browser. Check available storage and try again.");
    }
  }

  function message(element, text, isError) {
    element.textContent = text;
    element.classList.toggle("error", Boolean(isError));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  async function digest(password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Password setup requires a secure website connection (HTTPS or localhost).");
    }
    var bytes = new TextEncoder().encode(password);
    var hash = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash)).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function accountExists() {
    return Boolean(read(KEYS.account, null));
  }

  function showLogin() {
    var setup = !accountExists();
    var identityInput = document.getElementById("login-identity");
    document.getElementById("login-title").textContent = setup ? "Set up your admin." : "Welcome back.";
    document.getElementById("login-intro").textContent = setup
      ? "Choose a username, add your email, and create a password for this browser."
      : "Sign in using your username or email address and password.";
    document.getElementById("login-identity-label").textContent = setup ? "Username" : "Username or email";
    identityInput.placeholder = setup ? "Choose a username" : "Your username or email";
    document.getElementById("setup-email-field").classList.toggle("admin-hidden", !setup);
    document.getElementById("setup-email").required = setup;
    document.getElementById("confirm-field").classList.toggle("admin-hidden", !setup);
    document.getElementById("confirm-password").required = setup;
    document.getElementById("login-submit").textContent = setup ? "Create admin account" : "Sign in";
    loginView.classList.remove("admin-hidden");
    dashboard.classList.add("admin-hidden");
    document.getElementById("logout-button").classList.add("admin-hidden");
  }

  function showDashboard() {
    loginView.classList.add("admin-hidden");
    dashboard.classList.remove("admin-hidden");
    document.getElementById("logout-button").classList.remove("admin-hidden");
    renderProjectList();
    renderTickets();
    populateSettings();
  }

  function renderProjectList() {
    var products = getProjects();
    if (!products.length) {
      projectList.innerHTML = '<p class="empty-products">No projects yet. Add the first one above.</p>';
      return;
    }
    projectList.innerHTML = products.map(function (product) {
      return '<article class="admin-product"><div><h3>' + escapeHtml(product.name) + '</h3><p>' + escapeHtml(product.description) + '</p></div><div class="admin-product-actions"><button type="button" data-edit="' + escapeHtml(product.id) + '">Edit</button><button type="button" data-delete="' + escapeHtml(product.id) + '">Remove</button></div></article>';
    }).join("");
  }

  function renderTickets() {
    var tickets = read(KEYS.tickets, []);
    if (!Array.isArray(tickets)) tickets = [];
    var unread = tickets.filter(function (ticket) { return !ticket.read; }).length;
    document.getElementById("ticket-count").textContent = unread ? "(" + unread + ")" : "";
    if (!tickets.length) {
      ticketList.innerHTML = '<p class="empty-products">No messages yet. New contact form submissions will appear here.</p>';
      return;
    }
    ticketList.innerHTML = tickets.map(function (ticket) {
      var date = new Date(ticket.createdAt);
      var dateLabel = isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
      return '<article class="admin-ticket' + (ticket.read ? " is-read" : "") + '"><div class="ticket-heading"><div><h3>' + escapeHtml(ticket.name) + '</h3><span>' + escapeHtml(dateLabel) + '</span></div><span class="ticket-status">' + (ticket.read ? "Read" : "New") + '</span></div><p><a href="mailto:' + encodeURIComponent(ticket.email) + '">' + escapeHtml(ticket.email) + '</a> · <a href="tel:' + encodeURIComponent(ticket.phone) + '">' + escapeHtml(ticket.phone) + '</a></p><p class="ticket-note">' + escapeHtml(ticket.note) + '</p><div class="admin-product-actions">' + (ticket.read ? "" : '<button type="button" data-read="' + escapeHtml(ticket.id) + '">Mark read</button>') + '<button type="button" data-ticket-delete="' + escapeHtml(ticket.id) + '">Remove</button></div></article>';
    }).join("");
  }

  function nextProjectName(products) {
    var highest = products.reduce(function (current, product) {
      var match = /^Project\s+(\d+)$/i.exec(product.name || "");
      return match ? Math.max(current, Number(match[1])) : current;
    }, products.length);
    return "Project " + (highest + 1);
  }

  function getProjects() {
    var products = read(KEYS.products, defaults.products);
    return Array.isArray(products) ? products : [];
  }

  function populateSettings() {
    var settings = Object.assign({}, defaults.settings, read(KEYS.settings, {}));
    document.getElementById("setting-tagline").value = settings.tagline;
    document.getElementById("setting-location").value = settings.location;
    document.getElementById("setting-instagram").value = settings.instagram;
  }

  function resetProjectForm() {
    projectForm.reset();
    document.getElementById("project-id").value = "";
    document.getElementById("project-name").value = nextProjectName(getProjects());
    document.getElementById("project-image").required = true;
    document.getElementById("project-save").textContent = "Add project";
    document.getElementById("project-cancel").classList.add("admin-hidden");
  }

  function readProjectImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
        reject(new Error("Choose a JPG, PNG, or WebP image."));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error("Choose an image smaller than 15 MB."));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Could not read that image. Please try another file.")); };
      reader.onload = function () {
        var image = new Image();
        image.onerror = function () { reject(new Error("That image could not be opened. Please choose another one.")); };
        image.onload = function () {
          var scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          var context = canvas.getContext("2d");
          if (!context) {
            reject(new Error("Your browser could not process this image."));
            return;
          }
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var identity = document.getElementById("login-identity").value.trim();
    var password = document.getElementById("login-password").value;
    var confirm = document.getElementById("confirm-password").value;
    var setup = !accountExists();
    message(loginMessage, "", false);

    try {
      if (setup) {
        var username = identity;
        var email = document.getElementById("setup-email").value.trim().toLowerCase();
        if (!/^[a-zA-Z0-9._-]{3,24}$/.test(username)) {
          throw new Error("Choose a username with 3–24 letters, numbers, dots, underscores, or hyphens.");
        }
        if (password.length < 8) {
          throw new Error("Choose a password with at least 8 characters.");
        }
        if (password !== confirm) {
          throw new Error("The passwords don’t match. Please try again.");
        }
        write(KEYS.account, { username: username, email: email, passwordHash: await digest(password) });
      } else {
        var account = read(KEYS.account, null);
        var normalizedIdentity = identity.toLowerCase();
        var savedUsername = account && account.username
          ? String(account.username).toLowerCase()
          : account && account.email ? account.email.split("@")[0].toLowerCase() : "";
        var savedEmail = account && account.email ? account.email.toLowerCase() : "";
        if ((!account || (normalizedIdentity !== savedUsername && normalizedIdentity !== savedEmail)) ||
            account.passwordHash !== await digest(password)) {
          throw new Error("That username/email and password don’t match this browser’s admin account.");
        }
      }
      sessionStorage.setItem(KEYS.session, "signed-in");
      loginForm.reset();
      showDashboard();
    } catch (error) {
      message(loginMessage, error.message || "Could not sign in. Please try again.", true);
    }
  });

  projectForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var products = getProjects();
    var id = document.getElementById("project-id").value;
    var existingIndex = products.findIndex(function (item) { return item.id === id; });
    var existingProject = existingIndex >= 0 ? products[existingIndex] : null;
    var file = document.getElementById("project-image").files[0];
    var projectName = existingProject ? existingProject.name : nextProjectName(products);
    try {
      var image = file ? await readProjectImage(file) : existingProject && existingProject.image;
      if (!image) throw new Error("Choose a project photo before saving.");
      var project = {
        id: existingProject ? existingProject.id : (window.crypto && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : "project-" + Date.now().toString(36)),
        name: projectName,
        category: "Handmade project",
        description: document.getElementById("project-description").value.trim(),
        symbol: "♡",
        colour: "#e9ded0",
        image: image
      };
      if (existingIndex >= 0) products[existingIndex] = project;
      else products.push(project);
      write(KEYS.products, products);
      resetProjectForm();
      renderProjectList();
      message(document.getElementById("project-message"), existingIndex >= 0 ? "Project updated." : projectName + " added.", false);
    } catch (error) {
      message(document.getElementById("project-message"), error.message || "Could not save this project.", true);
    }
  });

  projectList.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var products = getProjects();
    if (button.dataset.edit) {
      var project = products.find(function (item) { return item.id === button.dataset.edit; });
      if (!project) return;
      document.getElementById("project-id").value = project.id;
      document.getElementById("project-name").value = project.name;
      document.getElementById("project-description").value = project.description || "";
      document.getElementById("project-image").required = false;
      document.getElementById("project-save").textContent = "Save changes";
      document.getElementById("project-cancel").classList.remove("admin-hidden");
      document.getElementById("project-description").focus();
    }
    if (button.dataset.delete) {
      var confirmed = window.confirm("Remove this project from the website in this browser?");
      if (!confirmed) return;
      try {
        write(KEYS.products, products.filter(function (item) { return item.id !== button.dataset.delete; }));
        renderProjectList();
        resetProjectForm();
        message(document.getElementById("project-message"), "Project removed.", false);
      } catch (error) {
        message(document.getElementById("project-message"), error.message, true);
      }
    }
  });

  ticketList.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var tickets = read(KEYS.tickets, []);
    if (!Array.isArray(tickets)) tickets = [];
    if (button.dataset.read) {
      tickets = tickets.map(function (ticket) {
        return ticket.id === button.dataset.read ? Object.assign({}, ticket, { read: true }) : ticket;
      });
    } else if (button.dataset.ticketDelete) {
      if (!window.confirm("Remove this contact message?")) return;
      tickets = tickets.filter(function (ticket) { return ticket.id !== button.dataset.ticketDelete; });
    } else {
      return;
    }
    try {
      write(KEYS.tickets, tickets);
      renderTickets();
      message(document.getElementById("ticket-message"), button.dataset.read ? "Message marked as read." : "Message removed.", false);
    } catch (error) {
      message(document.getElementById("ticket-message"), error.message, true);
    }
  });

  document.getElementById("project-cancel").addEventListener("click", resetProjectForm);
  document.getElementById("settings-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var settings = {
      tagline: document.getElementById("setting-tagline").value.trim(),
      location: document.getElementById("setting-location").value.trim(),
      instagram: document.getElementById("setting-instagram").value.trim().replace(/^@/, "")
    };
    if (!/^[a-zA-Z0-9._]{1,30}$/.test(settings.instagram)) {
      message(document.getElementById("settings-message"), "Enter a valid Instagram username.", true);
      return;
    }
    try {
      write(KEYS.settings, settings);
      message(document.getElementById("settings-message"), "Website details saved. Refresh the website to see the changes.", false);
    } catch (error) {
      message(document.getElementById("settings-message"), error.message, true);
    }
  });

  document.querySelectorAll(".admin-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".admin-tab").forEach(function (item) {
        item.classList.toggle("active", item === tab);
      });
      document.querySelectorAll(".admin-panel").forEach(function (panel) {
        panel.classList.toggle("admin-hidden", panel.id !== tab.dataset.tab);
      });
      if (tab.dataset.tab === "tickets-panel") renderTickets();
    });
  });

  document.getElementById("logout-button").addEventListener("click", function () {
    sessionStorage.removeItem(KEYS.session);
    showLogin();
  });

  if (sessionStorage.getItem(KEYS.session) === "signed-in" && accountExists()) {
    showDashboard();
  } else {
    showLogin();
  }
  resetProjectForm();
}());
