// This beginner-level project stores its demonstration data in browser LocalStorage.
const KEYS = {
  users: "carRentalV2Users",
  cars: "carRentalV2Cars",
  bookings: "carRentalV2Bookings",
  payments: "carRentalV2Payments",
  current: "carRentalV2CurrentUser"
};

const STARTER_CARS = [
  {id:1,brand:"Toyota",model:"Camry",year:2024,price:2400,status:"Available",imageUrl:"https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80"},
  {id:2,brand:"Hyundai",model:"Creta",year:2024,price:3200,status:"Available",imageUrl:"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80"},
  {id:3,brand:"Honda",model:"City",year:2023,price:2200,status:"Available",imageUrl:"https://images.unsplash.com/photo-1550355191-aa8a80b41353?auto=format&fit=crop&w=800&q=80"},
  {id:4,brand:"Maruti",model:"Swift",year:2023,price:1800,status:"Available",imageUrl:"https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"},
  {id:5,brand:"Mahindra",model:"XUV700",year:2024,price:3800,status:"Available",imageUrl:"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80"},
  {id:6,brand:"Tata",model:"Nexon",year:2024,price:2000,status:"Maintenance",imageUrl:"https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?auto=format&fit=crop&w=800&q=80"}
];

function read(key) {
  const saved = localStorage.getItem(key);
  if (!saved) return [];
  try {
    const value = JSON.parse(saved);
    // FIX: Corrupted or stale JSON must not break every view with an uncaught parse error.
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn("Resetting malformed LocalStorage data for " + key);
    localStorage.removeItem(key);
    return [];
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function setupData() {
  let users = read(KEYS.users);
  const demoUsers = [
    {id:1,name:"Admin",email:"admin@gmail.com",password:"admin123",role:"admin"},
    {id:2,name:"Staff",email:"staff@gmail.com",password:"staff123",role:"staff"}
  ];
  for (let i = 0; i < demoUsers.length; i++) {
    let exists = false;
    for (let j = 0; j < users.length; j++) {
      if (typeof users[j].email === "string" &&
          users[j].email.toLowerCase() === demoUsers[i].email) exists = true;
    }
    if (!exists) users.push(demoUsers[i]);
  }
  save(KEYS.users, users);
  if (!localStorage.getItem(KEYS.cars)) {
    save(KEYS.cars, STARTER_CARS);
  } else {
    const cars = read(KEYS.cars);
    let updated = false;
    for (let i = 0; i < cars.length; i++) {
      if (cars[i] && !cars[i].imageUrl) {
        for (let j = 0; j < STARTER_CARS.length; j++) {
          if (cars[i].id === STARTER_CARS[j].id) {
            cars[i].imageUrl = STARTER_CARS[j].imageUrl;
            updated = true;
          }
        }
      }
    }
    if (updated) save(KEYS.cars, cars);
  }
  if (!localStorage.getItem(KEYS.bookings)) save(KEYS.bookings, []);
  if (!localStorage.getItem(KEYS.payments)) save(KEYS.payments, []);
  const bookings = read(KEYS.bookings);
  let bookingsUpdated = false;
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i] && bookings[i].status === "Confirmed" &&
        (bookings[i].returnStatus === "Returned" || bookings[i].status === "Completed")) {
      bookings[i].status = "Completed";
      bookingsUpdated = true;
    }
  }
  if (bookingsUpdated) save(KEYS.bookings, bookings);
}

function currentUser() {
  const user = localStorage.getItem(KEYS.current);
  if (!user) return null;
  try {
    // FIX: Corrupted session JSON should redirect to login instead of crashing the app.
    const value = JSON.parse(user);
    return value && value.id && value.role ? value : null;
  } catch (error) {
    localStorage.removeItem(KEYS.current);
    return null;
  }
}

function nextId(list) {
  let largest = 0;
  for (let i = 0; i < list.length; i++) if (Number(list[i].id) > largest) largest = Number(list[i].id);
  return largest + 1;
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, function(character) {
    const replacements = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
    return replacements[character];
  });
}

function rupees(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN", {minimumFractionDigits:2,maximumFractionDigits:2});
}

function message(id, text, type) {
  const element = document.getElementById(id);
  if (!element) return;
  element.textContent = text;
  element.className = "message " + (type || "error");
}

function notice(text, type) {
  const notices = document.getElementById("notices");
  if (!notices) return;
  const item = document.createElement("p");
  item.className = "notice " + (type || "");
  item.textContent = text;
  notices.appendChild(item);
  setTimeout(function() { item.remove(); }, 3200);
}

function loginSetup() {
  const form = document.getElementById("loginForm");
  if (!form) return;
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const passwordToggle = form.querySelector(".password-toggle");
  const demoAccounts = {
    admin: {email:"admin@gmail.com",password:"admin123"},
    staff: {email:"staff@gmail.com",password:"staff123"}
  };
  if (passwordToggle) {
    passwordToggle.addEventListener("click", function() {
      const showing = passwordInput.type === "password";
      passwordInput.type = showing ? "text" : "password";
      passwordToggle.textContent = showing ? "Hide" : "Show";
      passwordToggle.setAttribute("aria-label", showing ? "Hide password" : "Show password");
      passwordToggle.setAttribute("aria-pressed", String(showing));
      passwordInput.focus();
    });
  }
  const demoButtons = form.parentElement.querySelectorAll("[data-demo-account]");
  for (let i = 0; i < demoButtons.length; i++) {
    demoButtons[i].addEventListener("click", function() {
      const account = demoAccounts[demoButtons[i].dataset.demoAccount];
      if (!account) return;
      emailInput.value = account.email;
      passwordInput.value = account.password;
      message("loginMessage", "Demo credentials filled. Sign in when you’re ready.", "success");
      form.querySelector("button[type='submit']").focus();
    });
  }
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const users = read(KEYS.users);
    let match = null;
    for (let i = 0; i < users.length; i++) {
      if (users[i].email.toLowerCase() === email && users[i].password === password) match = users[i];
    }
    if (!match) {
      message("loginMessage", "Email or password is incorrect.", "error");
      return;
    }
    save(KEYS.current, {id:match.id,name:match.name,email:match.email,role:match.role});
    window.location.href = "app.html#overview";
  });
}

function registerSetup() {
  const form = document.getElementById("registerForm");
  if (!form) return;
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmation = document.getElementById("confirmPassword").value;
    if (!name || !email || !password || !confirmation) {
      message("registerMessage", "Please complete every field.", "error"); return;
    }
    if (password.length < 6) {
      message("registerMessage", "Password must be at least 6 characters.", "error"); return;
    }
    if (password !== confirmation) {
      message("registerMessage", "Passwords do not match.", "error"); return;
    }
    const users = read(KEYS.users);
    for (let i = 0; i < users.length; i++) {
      if (users[i].email.toLowerCase() === email) {
        message("registerMessage", "That email is already registered.", "error"); return;
      }
    }
    users.push({id:nextId(users),name:name,email:email,password:password,role:"customer"});
    save(KEYS.users, users);
    message("registerMessage", "Account created. You can now sign in.", "success");
    form.reset();
  });
}

function viewsFor(role) {
  if (role === "admin") return ["overview","cars","bookings","customers","users","payments","rentals","reports"];
  if (role === "staff") return ["overview","cars","bookings","customers","payments","rentals"];
  return ["overview","cars","myBookings","payments","profile"];
}

const TITLES = {
  overview:"Dashboard", cars:"Cars", bookings:"Manage bookings", myBookings:"My bookings",
  customers:"Customers", users:"Manage users", payments:"Payments", rentals:"Rental handovers",
  reports:"Reports", profile:"My profile"
};

function renderApp() {
  const content = document.getElementById("content");
  if (!content) return;
  const user = currentUser();
  if (!user) {
    window.location.href = "index.html";
    return;
  }
  let view = window.location.hash.slice(1) || "overview";
  const allowed = viewsFor(user.role);
  if (allowed.indexOf(view) === -1) view = "overview";
  document.getElementById("roleLabel").textContent = user.role + " workspace";
  document.getElementById("userName").textContent = user.name;
  document.getElementById("pageTitle").textContent = TITLES[view];
  document.title = "Car Rental | " + TITLES[view];
  renderNavigation(user.role, view);
  if (view === "overview") renderOverview(user);
  else if (view === "cars") renderCars(user);
  else if (view === "bookings") renderBookings();
  else if (view === "myBookings") renderMyBookings(user);
  else if (view === "customers") renderCustomers();
  else if (view === "users") renderUsers();
  else if (view === "payments") renderPayments();
  else if (view === "rentals") renderRentals();
  else if (view === "reports") renderReports();
  else if (view === "profile") renderProfile(user);
  closeMenu();
}

function closeMenu() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.querySelector(".sidebar-backdrop");
  const menuButton = document.querySelector(".menu-button");
  if (sidebar) sidebar.classList.remove("open");
  if (backdrop) backdrop.classList.add("hidden");
  if (menuButton) menuButton.setAttribute("aria-expanded", "false");
}

function toggleMenu() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.querySelector(".sidebar-backdrop");
  const menuButton = document.querySelector(".menu-button");
  if (!sidebar) return;
  const open = sidebar.classList.toggle("open");
  if (backdrop) backdrop.classList.toggle("hidden", !open);
  if (menuButton) menuButton.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderNavigation(role, active) {
  const labels = role === "customer" ?
    {overview:"Dashboard",cars:"Browse cars",myBookings:"My bookings",payments:"Payments",profile:"Profile"} :
    {overview:"Dashboard",cars:"Cars",bookings:"Bookings",customers:"Customers",users:"Users",payments:"Payments",rentals:"Rentals",reports:"Reports"};
  const views = viewsFor(role);
  let html = "";
  for (let i = 0; i < views.length; i++) {
    html += '<a class="nav-link ' + (views[i] === active ? "active" : "") +
      '" href="app.html#' + views[i] + '"' + (views[i] === active ? ' aria-current="page"' : "") +
      '>' + labels[views[i]] + '</a>';
  }
  document.getElementById("navigation").innerHTML = html;
}

function stat(label, value) {
  return '<article class="stat"><span>' + safe(label) + '</span><strong>' + safe(value) + '</strong></article>';
}

function renderOverview(user) {
  const cars = read(KEYS.cars), bookings = read(KEYS.bookings), users = read(KEYS.users);
  const available = cars.filter(function(car) { return car.status === "Available"; }).length;
  const own = bookings.filter(function(booking) { return booking.userId === user.id; });
  const intro = user.role === "customer" ?
    "Browse the available fleet and organize your rental trips." :
    "Manage fleet operations, bookings and customer handovers from here.";
  const carLinkText = user.role === "customer" ? "Browse cars" : "Manage cars";
  let html = '<section class="hero"><p class="eyebrow">' + safe(user.role) +
    ' workspace</p><h2>Welcome, ' + safe(user.name) + '!</h2><p>' + intro + '</p>' +
    '<div class="hero-actions"><a class="button" href="app.html#cars">' + carLinkText + '</a>' +
    '<a class="button" href="app.html#' + (user.role === "customer" ? "myBookings" : "bookings") + '">View bookings</a></div></section>';
  if (user.role === "customer") {
    html += '<section class="stats">' + stat("Available cars",available) + stat("My bookings",own.length) +
      stat("Confirmed trips",own.filter(function(booking){return booking.status==="Confirmed";}).length) + '</section>';
  } else {
    html += '<section class="stats">' + stat("Total cars",cars.length) + stat("Available cars",available) +
      stat("Customers",users.filter(function(item){return item.role==="customer";}).length) +
      stat("Bookings",bookings.length) + stat("Confirmed bookings",bookings.filter(function(item){return item.status==="Confirmed";}).length) + '</section>' +
      '<section class="grid">' + dashboardCard("Fleet","cars") + dashboardCard("Bookings","bookings") +
      dashboardCard("Rentals","rentals") + dashboardCard("Payments","payments") +
      (user.role === "admin" ? dashboardCard("Reports","reports") + dashboardCard("Manage users","users") : "") + '</section>';
  }
  document.getElementById("content").innerHTML = html;
  handleCarImageErrors();
}

function handleCarImageErrors() {
  const images = document.querySelectorAll(".car-image");
  for (let i = 0; i < images.length; i++) {
    const image = images[i];
    image.addEventListener("error", function() {
      showCarImagePlaceholder(image);
    });
    if (image.complete && image.naturalWidth === 0) showCarImagePlaceholder(image);
  }
}

function showCarImagePlaceholder(image) {
  const placeholder = document.createElement("div");
  placeholder.className = "car-placeholder";
  placeholder.textContent = image.alt;
  image.replaceWith(placeholder);
}

function dashboardCard(title, view) {
  return '<article class="card"><p class="eyebrow">WORKSPACE</p><h3>' + safe(title) +
    '</h3><a class="button secondary" href="app.html#' + view + '">Open ' + safe(title) + '</a></article>';
}

function renderCars(user, filters) {
  filters = filters || {search:"",status:"",max:""};
  const cars = read(KEYS.cars);
  const search = filters.search.toLowerCase().trim();
  const max = filters.max === "" ? null : Number(filters.max);
  let found = [];
  for (let i = 0; i < cars.length; i++) {
    const text = (cars[i].brand + " " + cars[i].model).toLowerCase();
    if (text.indexOf(search) !== -1 && (!filters.status || cars[i].status === filters.status) &&
      (max === null || cars[i].price <= max)) found.push(cars[i]);
  }
  let html = '<form class="filters" id="carFilter"><div><label for="searchCar">Search brand or model</label><input id="searchCar" value="' +
    safe(filters.search) + '" placeholder="e.g. Toyota"></div><div><label for="filterStatus">Status</label><select id="filterStatus">' +
    '<option value="">All statuses</option>' + selectOption("Available",filters.status) +
    selectOption("Rented",filters.status) + selectOption("Maintenance",filters.status) +
    '</select></div><div><label for="maxPrice">Maximum price (₹)</label><input id="maxPrice" type="number" min="0" step="0.01" value="' +
    safe(filters.max) + '"></div><div class="actions"><button type="submit">Search</button>' +
    '<button type="button" class="secondary" data-action="clear-filters">Clear</button></div></form>';
  if (user.role !== "customer") html += '<div class="actions"><h2>Fleet vehicles</h2><button data-action="add-car">Add car</button></div>';
  if (!found.length) html += '<div class="empty">No cars match your filters.</div>';
  else {
    html += '<section class="grid car-grid">';
    for (let i = 0; i < found.length; i++) html += carCard(found[i],user.role);
    html += '</section>';
  }
  document.getElementById("content").innerHTML = html;
  handleCarImageErrors();
}

function selectOption(value, current) {
  return '<option value="' + safe(value) + '"' + (current === value ? " selected" : "") + '>' + safe(value) + '</option>';
}

function carCard(car, role) {
  let actions = "";
  if (role === "customer" && car.status === "Available") {
    actions = '<button data-action="book" data-id="' + car.id + '">Book car</button>';
  } else if (role !== "customer") {
    actions = '<button class="secondary" data-action="edit-car" data-id="' + car.id + '">Edit</button>' +
      '<button class="danger" data-action="delete-car" data-id="' + car.id + '">Delete</button>';
  }
  const image = validImageUrl(car.imageUrl) ?
    '<img class="car-image" src="' + safe(car.imageUrl) + '" alt="' + safe(car.brand + " " + car.model) + '">' :
    '<div class="car-placeholder">' + safe(car.brand + " " + car.model) + '</div>';
  return '<article class="card"><div class="car-art">' + image +
    '</div><span class="status status-' + car.status.toLowerCase().replace(/ /g,"-") + '">' + safe(car.status) +
    '</span><span class="badge">ID ' + car.id + '</span><h3>' + safe(car.brand + " " + car.model) +
    '</h3><p>Year ' + safe(car.year) + '</p><p class="price">' + rupees(car.price) + ' / day</p><div class="actions">' +
    actions + '</div></article>';
}

function validImageUrl(imageUrl) {
  return typeof imageUrl === "string" &&
    (imageUrl.trim().indexOf("https://") === 0 || imageUrl.trim().indexOf("http://") === 0);
}

let dialogReturnFocus = null;

function openDialog(html) {
  dialogReturnFocus = document.activeElement;
  document.getElementById("dialogContent").innerHTML = html;
  document.getElementById("overlay").classList.remove("hidden");
}

function closeDialog() {
  document.getElementById("overlay").classList.add("hidden");
  document.getElementById("dialogContent").innerHTML = "";
  // FIX: Restore keyboard focus to the control that opened the dialog.
  if (dialogReturnFocus && typeof dialogReturnFocus.focus === "function") dialogReturnFocus.focus();
  dialogReturnFocus = null;
}

function openCarForm(id) {
  const cars = read(KEYS.cars);
  let car = null;
  for (let i = 0; i < cars.length; i++) if (cars[i].id === Number(id)) car = cars[i];
  const editing = !!car;
  car = car || {brand:"",model:"",year:"",price:"",status:"Available",imageUrl:""};
  openDialog('<p class="eyebrow">Fleet management</p><h2 id="dialogTitle">' + (editing ? "Edit car" : "Add a car") +
    '</h2><form id="carForm" data-id="' + (editing ? car.id : "") + '"><div class="form-grid">' +
    '<div><label for="brand">Brand</label><input id="brand" value="' + safe(car.brand) + '" required></div>' +
    '<div><label for="model">Model</label><input id="model" value="' + safe(car.model) + '" required></div>' +
    '<div><label for="year">Year</label><input id="year" type="number" min="1" value="' + safe(car.year) + '" required></div>' +
    '<div><label for="price">Price per day</label><input id="price" type="number" min="0" step="0.01" value="' + safe(car.price) + '" required></div>' +
    '<div class="image-url-field"><label for="carImageUrl">Car image URL</label><input id="carImageUrl" type="url" value="' + safe(car.imageUrl || "") +
    '" placeholder="https://example.com/car.jpg"><small>Paste a direct image URL. Leave blank to use a text card.</small></div>' +
    '<div><label for="carStatus">Status</label><select id="carStatus">' + selectOption("Available",car.status) +
    selectOption("Rented",car.status) + selectOption("Maintenance",car.status) + '</select></div></div>' +
    '<p class="message" id="carMessage"></p><div class="actions"><button type="button" class="secondary" data-action="close">Cancel</button>' +
    '<button type="submit">Save car</button></div></form>');
}

function saveCar(form) {
  const cars = read(KEYS.cars);
  const id = form.dataset.id ? Number(form.dataset.id) : nextId(cars);
  const car = {
    id:id, brand:document.getElementById("brand").value.trim(),
    model:document.getElementById("model").value.trim(),
    year:Number(document.getElementById("year").value),
    price:Number(document.getElementById("price").value),
    imageUrl:document.getElementById("carImageUrl").value.trim(),
    status:document.getElementById("carStatus").value
  };
  if (!car.brand || !car.model || !Number.isInteger(car.year) || car.year < 1 ||
      !Number.isFinite(car.price) || car.price < 0 ||
      (car.imageUrl && !validImageUrl(car.imageUrl)) ||
      ["Available","Rented","Maintenance"].indexOf(car.status) === -1) {
    message("carMessage","Enter valid details for every field.","error"); return;
  }
  let updated = false;
  for (let i = 0; i < cars.length; i++) {
    if (cars[i].id === id) { cars[i] = car; updated = true; break; }
  }
  if (!updated) cars.push(car);
  save(KEYS.cars,cars);
  closeDialog();
  renderCars(currentUser());
  notice(updated ? "Car details updated." : "Car added.");
}

function deleteCar(id) {
  if (!window.confirm("Delete this car?")) return;
  const bookings = read(KEYS.bookings);
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].carId === Number(id)) {
      notice("Cars with booking history cannot be deleted.","error"); return;
    }
  }
  save(KEYS.cars,read(KEYS.cars).filter(function(car){return car.id!==Number(id);}));
  renderCars(currentUser());
  notice("Car deleted.");
}

function openBooking(id) {
  const cars = read(KEYS.cars);
  let car = null;
  for (let i = 0; i < cars.length; i++) if (cars[i].id === Number(id)) car = cars[i];
  if (!car || car.status !== "Available") { notice("This car is not available.","error"); return; }
  const now = new Date();
  const today = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") +
    "-" + String(now.getDate()).padStart(2,"0");
  openDialog('<p class="eyebrow">Reservation</p><h2 id="dialogTitle">Book ' + safe(car.brand+" "+car.model) +
    '</h2><p>Daily rate: <strong>' + rupees(car.price) + '</strong></p><form id="bookingForm" data-id="' +
    car.id + '" data-price="' + car.price + '"><div class="form-grid">' +
    '<div><label for="startDate">Start date</label><input type="date" id="startDate" min="' + today + '" required></div>' +
    '<div><label for="endDate">End date</label><input type="date" id="endDate" min="' + today + '" required></div></div>' +
    '<p id="bookingTotal" class="price">Select dates to calculate the total.</p><p id="bookingMessage" class="message"></p>' +
    '<div class="actions"><button type="button" class="secondary" data-action="close">Cancel</button>' +
    '<button type="submit">Confirm booking</button></div></form>');
  document.getElementById("startDate").addEventListener("change", function() {
    const start = document.getElementById("startDate").value;
    document.getElementById("endDate").min = start || today;
    calculateTotal();
  });
  document.getElementById("endDate").addEventListener("change", calculateTotal);
}

function daysBetween(start, end) {
  const first = start.split("-").map(Number), last = end.split("-").map(Number);
  return (Date.UTC(last[0],last[1]-1,last[2])-Date.UTC(first[0],first[1]-1,first[2]))/86400000;
}

function calculateTotal() {
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;
  if (!start || !end) return;
  const days = daysBetween(start,end);
  const output = document.getElementById("bookingTotal");
  if (days <= 0) output.textContent = "End date must be after start date.";
  else output.textContent = days + " day(s) · Total: " +
    rupees(days * Number(document.getElementById("bookingForm").dataset.price));
}

function saveBooking(form) {
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;
  const today = new Date();
  const todayText = today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
  if (!start || !end || start < todayText) {
    message("bookingMessage","Choose valid dates. Start date cannot be in the past.","error"); return;
  }
  const days = daysBetween(start,end);
  if (days <= 0) { message("bookingMessage","End date must be after start date.","error"); return; }
  const carId = Number(form.dataset.id), cars = read(KEYS.cars);
  let car = null;
  for (let i = 0; i < cars.length; i++) if (cars[i].id === carId) car = cars[i];
  if (!car || car.status !== "Available") { message("bookingMessage","Car is not available.","error"); return; }
  const bookings = read(KEYS.bookings);
  for (let i = 0; i < bookings.length; i++) {
    const b = bookings[i];
    if (b.carId === carId && b.status === "Confirmed" && start < b.endDate && end > b.startDate) {
      message("bookingMessage","This car is booked for overlapping dates.","error"); return;
    }
  }
  const user = currentUser();
  bookings.push({
    id:nextId(bookings),userId:user.id,customerName:user.name,customerEmail:user.email,
    carId:car.id,carName:car.brand+" "+car.model,startDate:start,endDate:end,
    totalPrice:days*car.price,status:"Confirmed",pickupStatus:"Not Picked Up",returnStatus:"Not Returned"
  });
  save(KEYS.bookings,bookings);
  closeDialog();
  window.location.hash = "myBookings";
  notice("Booking confirmed. Total: "+rupees(days*car.price));
}

function bookingCard(booking, customerView) {
  let actions = "";
  let paymentText = "";
  if (customerView && booking.status === "Confirmed") {
    const payments = read(KEYS.payments);
    let paidRecord = false;
    let paymentStatus = "";
    for (let i = 0; i < payments.length; i++) {
      if (payments[i].bookingId === booking.id) {
        paidRecord = true;
        paymentStatus = payments[i].status;
        paymentText = '<div class="record-field">Payment<strong>' +
          safe(payments[i].method+" · "+payments[i].status) + '</strong></div>';
      }
    }
    const rideCompleted = booking.status === "Completed" || booking.returnStatus === "Returned";
    if (!rideCompleted && paymentStatus !== "Paid") {
      actions += '<button class="secondary" data-action="cancel-booking" data-id="' + booking.id + '">Cancel booking</button>';
    }
    if (!paidRecord) actions += '<button data-action="pay" data-id="' + booking.id + '">Record payment</button>';
  }
  return '<article class="card record-card"><div class="actions"><span class="badge">Booking #'+booking.id+
    '</span><span class="status status-'+booking.status.toLowerCase()+'">'+safe(booking.status)+'</span></div>' +
    '<h3>'+safe(booking.carName)+'</h3><div class="record-field">Customer<strong>'+safe(booking.customerName)+'</strong></div>' +
    '<div class="record-field">Start<strong>'+safe(booking.startDate)+'</strong></div><div class="record-field">End<strong>'+
    safe(booking.endDate)+'</strong></div><div class="record-field">Total<strong>'+rupees(booking.totalPrice)+'</strong></div>' +
    (customerView ? '<div class="record-field">Pickup<strong>'+safe(booking.pickupStatus)+'</strong></div>' +
      '<div class="record-field">Return<strong>'+safe(booking.returnStatus)+'</strong></div>'+paymentText : '') +
    (actions ? '<div class="actions">'+actions+'</div>' : '')+'</article>';
}

function renderMyBookings(user) {
  const bookings = read(KEYS.bookings).filter(function(b){return b.userId===user.id;}).reverse();
  if (!bookings.length) {
    document.getElementById("content").innerHTML='<div class="empty"><h2>No bookings yet</h2><a href="app.html#cars">Browse cars</a></div>';return;
  }
  let html='<section class="record-list">';
  for (let i=0;i<bookings.length;i++) html+=bookingCard(bookings[i],true);
  document.getElementById("content").innerHTML=html+'</section>';
}

function renderBookings() {
  const bookings=read(KEYS.bookings).slice().reverse();
  if (!bookings.length) {document.getElementById("content").innerHTML='<div class="empty">No bookings found.</div>';return;}
  let html='<section class="record-list">';
  for (let i=0;i<bookings.length;i++) html+=bookingCard(bookings[i],false);
  document.getElementById("content").innerHTML=html+'</section>';
}

function cancelBooking(id) {
  const user=currentUser(), bookings=read(KEYS.bookings);
  let booking=null;
  for (let i=0;i<bookings.length;i++) {
    if (bookings[i].id===Number(id) && bookings[i].userId===user.id) {
      booking=bookings[i];
      break;
    }
  }
  if (!booking || booking.status!=="Confirmed") {
    notice("Only active confirmed bookings can be cancelled.","error"); return;
  }
  if (booking.status==="Completed" || booking.returnStatus==="Returned") {
    notice("A completed ride cannot be cancelled.","error"); return;
  }
  const payments=read(KEYS.payments);
  for (let i=0;i<payments.length;i++) {
    if (payments[i].bookingId===booking.id && payments[i].status==="Paid") {
      notice("A paid ride cannot be cancelled.","error"); return;
    }
  }
  if (!window.confirm("Cancel this confirmed booking?")) return;
  let cancelled=false;
  for (let i=0;i<bookings.length;i++) {
    const current=bookings[i];
    if (current.id===Number(id) && current.userId===user.id && current.status==="Confirmed" &&
        current.status!=="Completed" && current.returnStatus!=="Returned") {
      let paid=false;
      for (let j=0;j<payments.length;j++) {
        if (payments[j].bookingId===current.id && payments[j].status==="Paid") paid=true;
      }
      if (!paid) {
        current.status="Cancelled"; cancelled=true;
      }
    }
  }
  if (!cancelled) {notice("Booking not found or already cancelled.","error");return;}
  save(KEYS.bookings,bookings); renderMyBookings(user); notice("Booking cancelled.");
}

function openPayment(id) {
  const user=currentUser(), bookings=read(KEYS.bookings);
  let booking=null;
  for (let i=0;i<bookings.length;i++) if (bookings[i].id===Number(id) && bookings[i].userId===user.id) booking=bookings[i];
  if (!booking || booking.status!=="Confirmed") {notice("Only your confirmed bookings can be paid.","error");return;}
  const payments=read(KEYS.payments);
  for (let i=0;i<payments.length;i++) if (payments[i].bookingId===booking.id) {
    notice("A payment record already exists.","error");return;
  }
  openDialog('<p class="eyebrow">Demo payment record</p><h2 id="dialogTitle">Record payment</h2><p>'+
    safe(booking.carName)+' · '+rupees(booking.totalPrice)+'</p><p class="muted">No payment credentials are collected.</p>' +
    '<form id="paymentForm" data-id="'+booking.id+'"><label for="method">Method</label><select id="method" required>' +
    '<option value="">Choose method</option><option>Cash</option><option>UPI</option><option>Card</option></select>' +
    '<p class="message" id="paymentMessage"></p><div class="actions"><button type="button" class="secondary" data-action="close">Cancel</button>' +
    '<button type="submit">Save payment</button></div></form>');
}

function savePayment(form) {
  const id=Number(form.dataset.id), method=document.getElementById("method").value, user=currentUser();
  if (["Cash","UPI","Card"].indexOf(method)===-1) {message("paymentMessage","Choose a valid payment method.","error");return;}
  const bookings=read(KEYS.bookings);
  let booking=null;
  for (let i=0;i<bookings.length;i++) if (bookings[i].id===id && bookings[i].userId===user.id && bookings[i].status==="Confirmed") booking=bookings[i];
  const payments=read(KEYS.payments);
  if (!booking) {message("paymentMessage","Confirmed booking not found.","error");return;}
  for (let i=0;i<payments.length;i++) if (payments[i].bookingId===id) {message("paymentMessage","Payment already recorded.","error");return;}
  payments.push({id:nextId(payments),bookingId:id,amount:booking.totalPrice,method:method,status:"Pending"});
  save(KEYS.payments,payments); closeDialog(); renderMyBookings(user); notice("Payment saved as pending.");
}

function bookingFor(id) {
  const bookings=read(KEYS.bookings);
  for (let i=0;i<bookings.length;i++) if (bookings[i].id===Number(id)) return bookings[i];
  return null;
}

function renderPayments() {
  const user=currentUser();
  let payments=read(KEYS.payments);
  if (user.role==="customer") {
    payments=payments.filter(function(payment) {
      const booking=bookingFor(payment.bookingId);
      return booking && booking.userId===user.id;
    });
  }
  payments.reverse();
  if (!payments.length) {document.getElementById("content").innerHTML='<div class="empty">No payment records found.</div>';return;}
  let html='<div class="table-wrap"><table><thead><tr><th>Payment</th><th>Booking</th><th>Customer</th><th>Car</th><th>Amount</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>';
  for (let i=0;i<payments.length;i++) {
    const p=payments[i], booking=bookingFor(p.bookingId);
    const mark=(user.role!=="customer" && p.status==="Pending") ?
      '<button data-action="mark-paid" data-id="'+p.id+'">Mark paid</button>' : "";
    html+='<tr><td>#'+p.id+'</td><td>#'+p.bookingId+'</td><td>'+safe(booking?booking.customerName:"Unknown")+
      '</td><td>'+safe(booking?booking.carName:"Unknown")+'</td><td>'+rupees(p.amount)+'</td><td>'+safe(p.method)+
      '</td><td>'+safe(p.status)+'</td><td>'+mark+'</td></tr>';
  }
  document.getElementById("content").innerHTML=html+'</tbody></table></div>';
}

function markPaid(id) {
  const payments=read(KEYS.payments);
  let updated=false;
  for (let i=0;i<payments.length;i++) if (payments[i].id===Number(id) && payments[i].status==="Pending") {
    payments[i].status="Paid";updated=true;
  }
  if (!updated) {notice("Payment already processed or not found.","error");return;}
  save(KEYS.payments,payments);renderPayments();notice("Payment marked as paid.");
}

function renderRentals() {
  const bookings=read(KEYS.bookings).slice().reverse();
  if (!bookings.length) {document.getElementById("content").innerHTML='<div class="empty">No rentals found.</div>';return;}
  let html='<section class="record-list">';
  for (let i=0;i<bookings.length;i++) {
    const b=bookings[i];
    let action="";
    if (b.status==="Confirmed" && b.pickupStatus==="Not Picked Up")
      action='<button data-action="pickup" data-id="'+b.id+'">Mark as picked up</button>';
    else if (b.status==="Confirmed" && b.pickupStatus==="Picked Up" && b.returnStatus==="Not Returned")
      action='<button data-action="return" data-id="'+b.id+'">Mark as returned</button>';
    html+='<article class="card record-card"><div class="actions"><span class="badge">Booking #'+b.id+'</span><span class="status">'+
      safe(b.status)+'</span></div><h3>'+safe(b.carName)+'</h3><div class="record-field">Customer<strong>'+
      safe(b.customerName)+'</strong></div><div class="record-field">Start<strong>'+safe(b.startDate)+'</strong></div>'+
      '<div class="record-field">End<strong>'+safe(b.endDate)+'</strong></div><div class="record-field">Pickup<strong>'+
      safe(b.pickupStatus)+'</strong></div><div class="record-field">Return<strong>'+safe(b.returnStatus)+'</strong></div>'+
      (action?'<div class="actions">'+action+'</div>':'')+'</article>';
  }
  document.getElementById("content").innerHTML=html+'</section>';
}

function updateRental(id, action) {
  const bookings=read(KEYS.bookings),cars=read(KEYS.cars);
  let booking=null,car=null;
  for (let i=0;i<bookings.length;i++) if (bookings[i].id===Number(id)) booking=bookings[i];
  if (!booking || booking.status!=="Confirmed") {notice("Only confirmed rentals can be updated.","error");return;}
  for (let i=0;i<cars.length;i++) if (cars[i].id===booking.carId) car=cars[i];
  if (action==="pickup" && booking.pickupStatus==="Not Picked Up") {
    booking.pickupStatus="Picked Up";
    if (car) car.status="Rented";
  } else if (action==="return" && booking.pickupStatus==="Picked Up" && booking.returnStatus==="Not Returned") {
    booking.returnStatus="Returned";
    booking.status="Completed";
    if (car) car.status="Available";
  } else {notice("This rental action is not allowed now.","error");return;}
  save(KEYS.bookings,bookings);save(KEYS.cars,cars);renderRentals();
  notice(action==="pickup"?"Pickup recorded.":"Return recorded.");
}

function renderCustomers() {
  const users=read(KEYS.users).filter(function(user){return user.role==="customer";});
  let html='<div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead><tbody>';
  for (let i=0;i<users.length;i++) html+='<tr><td>#'+users[i].id+'</td><td>'+safe(users[i].name)+'</td><td>'+safe(users[i].email)+'</td></tr>';
  if (!users.length) html+='<tr><td colspan="3">No customers registered.</td></tr>';
  document.getElementById("content").innerHTML=html+'</tbody></table></div>';
}

function renderUsers() {
  const users=read(KEYS.users);
  let html='<div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>';
  for (let i=0;i<users.length;i++) html+='<tr><td>#'+users[i].id+'</td><td>'+safe(users[i].name)+'</td><td>'+safe(users[i].email)+'</td><td>'+safe(users[i].role)+'</td></tr>';
  document.getElementById("content").innerHTML=html+'</tbody></table></div>';
}

function renderReports() {
  const cars=read(KEYS.cars),users=read(KEYS.users),bookings=read(KEYS.bookings),payments=read(KEYS.payments);
  let revenue=0;
  for (let i=0;i<payments.length;i++) if (payments[i].status==="Paid") revenue+=Number(payments[i].amount);
  document.getElementById("content").innerHTML='<section class="stats">'+stat("Cars",cars.length)+
    stat("Customers",users.filter(function(u){return u.role==="customer";}).length)+
    stat("Bookings",bookings.length)+stat("Confirmed",bookings.filter(function(b){return b.status==="Confirmed";}).length)+
    stat("Payments",payments.length)+stat("Paid revenue",rupees(revenue))+
    '</section><article class="panel"><h2>Report summary</h2><p>Revenue is calculated from payment records marked paid. Figures are stored in this browser.</p></article>';
}

function renderProfile(user) {
  document.getElementById("content").innerHTML='<article class="panel profile"><h2>My profile</h2><form id="profileForm">'+
    '<label for="profileName">Name</label><input id="profileName" value="'+safe(user.name)+'" required>'+
    '<label for="profileEmail">Email</label><input id="profileEmail" type="email" value="'+safe(user.email)+'" required>'+
    '<label for="profilePassword">New password (optional)</label><input id="profilePassword" type="password" minlength="6">'+
    '<p class="message" id="profileMessage"></p><button type="submit">Save profile</button></form></article>';
}

function handleClick(event) {
  const button=event.target.closest("[data-action]");
  if (!button) return;
  const action=button.dataset.action, id=button.dataset.id;
  if (action==="logout") {
    localStorage.removeItem(KEYS.current);
    window.location.href="index.html";
  } else if (action==="toggle-menu") {
    toggleMenu();
  } else if (action==="close-menu") {
    closeMenu();
  } else if (action==="close") {
    closeDialog();
  } else if (action==="add-car") {
    openCarForm("");
  } else if (action==="edit-car") {
    openCarForm(id);
  } else if (action==="delete-car") {
    deleteCar(id);
  } else if (action==="book") {
    openBooking(id);
  } else if (action==="cancel-booking") {
    cancelBooking(id);
  } else if (action==="pay") {
    openPayment(id);
  } else if (action==="mark-paid") {
    markPaid(id);
  } else if (action==="pickup" || action==="return") {
    updateRental(id,action);
  } else if (action==="clear-filters") {
    renderCars(currentUser());
  }
}

function handleSubmit(event) {
  const form=event.target;
  if (form.id==="carFilter") {
    event.preventDefault();
    const max=document.getElementById("maxPrice").value.trim();
    if (max!=="" && (!Number.isFinite(Number(max)) || Number(max)<0)) {
      notice("Maximum price must be a non-negative number.","error");return;
    }
    renderCars(currentUser(),{
      search:document.getElementById("searchCar").value,
      status:document.getElementById("filterStatus").value,
      max:max
    });
  } else if (form.id==="carForm") {
    event.preventDefault();saveCar(form);
  } else if (form.id==="bookingForm") {
    event.preventDefault();saveBooking(form);
  } else if (form.id==="paymentForm") {
    event.preventDefault();savePayment(form);
  } else if (form.id==="profileForm") {
    event.preventDefault();saveProfile();
  }
}

function saveProfile() {
  const user=currentUser(), name=document.getElementById("profileName").value.trim();
  const email=document.getElementById("profileEmail").value.trim().toLowerCase();
  const password=document.getElementById("profilePassword").value;
  if (!name || !email || (password && password.length<6)) {
    message("profileMessage","Enter a name and valid email; a new password needs 6 characters.","error");return;
  }
  const users=read(KEYS.users);
  for (let i=0;i<users.length;i++) {
    if (users[i].email.toLowerCase()===email && users[i].id!==user.id) {
      message("profileMessage","That email belongs to another account.","error");return;
    }
  }
  for (let i=0;i<users.length;i++) {
    if (users[i].id===user.id) {
      users[i].name=name;users[i].email=email;
      if (password) users[i].password=password;
      save(KEYS.current,{id:users[i].id,name:name,email:email,role:users[i].role});
      break;
    }
  }
  save(KEYS.users,users);renderApp();notice("Profile updated.");
}

function start() {
  setupData();
  loginSetup();
  registerSetup();
  document.body.addEventListener("click",handleClick);
  document.body.addEventListener("submit",handleSubmit);
  const overlay=document.getElementById("overlay");
  if (overlay) {
    overlay.addEventListener("click",function(event) {
      if (event.target===overlay) closeDialog();
    });
  }
  window.addEventListener("hashchange",renderApp);
  // FIX: Escape dismisses both the mobile navigation and open modal consistently.
  document.addEventListener("keydown",function(event) {
    if (event.key !== "Escape") return;
    const overlay=document.getElementById("overlay");
    if (overlay && !overlay.classList.contains("hidden")) closeDialog();
    else closeMenu();
  });
  renderApp();
}

document.addEventListener("DOMContentLoaded",start);
