// ========= GLOBAL STATE =========
const sections = [
  "homeSection",
  "aboutSection",
  "contactSection",
  "registerSection",
  "bookingsSection",
  "addEventSection",
  "eventDetailsSection",
];

const users = []; // {name,email,password,universityId,role,bookings:[]}
let currentUser = null;

// commentsByEvent[eventId] = [{id, authorName, authorEmail, role, text, replies:[]}]
let commentsByEvent = {};
let nextCommentId = 1;

let lastSectionBeforeDetails = "homeSection";

// ========= EVENTS DATA =========
const EVENTS = [
  {
    id: "1",
    university: "King Saud University",
    title: "Annual Football Championship",
    type: "Sports",
    date: "2025-06-15",
    time: "16:00",
    location: "University Stadium",
    description:
      "Join us for the biggest football event of the year. Teams from all colleges will participate.",
    seats: 500,
    bookedSeats: 120,
  },
  {
    id: "2",
    university: "Princess Nourah bint Abdulrahman University",
    title: "Art & Design Exhibition",
    type: "Culture",
    date: "2025-05-20",
    time: "10:00",
    location: "College of Arts Hall",
    description:
      "Showcasing the best graduation projects from the College of Arts and Design.",
    seats: 200,
    bookedSeats: 45,
  },
  {
    id: "3",
    university: "Imam University",
    title: "AI in Modern Education",
    type: "Academic",
    date: "2025-07-10",
    time: "09:00",
    location: "Conference Center",
    description:
      "A seminar discussing the impact of Artificial Intelligence on modern teaching methods.",
    seats: 300,
    bookedSeats: 290,
  },
];

// ========= NAVBAR RENDER =========
function renderNavbar(activeSectionId) {
  const nav = document.getElementById("navLinks");
  if (!nav) return;
  nav.innerHTML = "";

  const buttonsConfig = [
    { id: "navHome", label: "Home", section: "homeSection" },
    { id: "navContact", label: "Contact Us", section: "contactSection" },
  ];

  // About Us فقط قبل تسجيل الدخول
  if (!currentUser) {
    buttonsConfig.splice(1, 0, {
      id: "navAbout",
      label: "About Us",
      section: "aboutSection",
    });
  }

  if (currentUser) {
    buttonsConfig.push({
      id: "navBookings",
      label: "My Bookings",
      section: "bookingsSection",
    });

    if (currentUser.role === "admin") {
      buttonsConfig.push({
        id: "navAddEvent",
        label: "Add Events",
        section: "addEventSection",
      });
    }
  } else {
    buttonsConfig.push({
      id: "navRegister",
      label: "Register",
      section: "registerSection",
    });
  }

  buttonsConfig.forEach((cfg) => {
    const btn = document.createElement("button");
    btn.id = cfg.id;
    btn.textContent = cfg.label;
    btn.className =
      "nav-link" +
      (cfg.section === activeSectionId ? " nav-link-active" : "");
    btn.onclick = () => showSection(cfg.section);
    nav.appendChild(btn);
  });

  if (currentUser) {
    const logoutBtn = document.createElement("button");
    logoutBtn.id = "navLogout";
    logoutBtn.textContent = "Log Out";
    logoutBtn.className = "nav-link";
    logoutBtn.onclick = () => {
      currentUser = null;
      showSection("homeSection");
      renderEventsWithState();
      renderBookings();
    };
    nav.appendChild(logoutBtn);
  }
}

// ========= SECTION SWITCHING =========
function showSection(id) {
  sections.forEach((sec) => {
    const el = document.getElementById(sec);
    if (!el) return;
    if (sec === id) el.classList.remove("hidden");
    else el.classList.add("hidden");
  });

  const activeForNav = id === "eventDetailsSection" ? lastSectionBeforeDetails : id;

  renderNavbar(activeForNav);

  if (id === "bookingsSection") {
    renderBookings();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ========= EVENTS RENDERING =========
const universitySelect = document.getElementById("universityFilter");
const typeSelect = document.getElementById("typeFilter");
const applyBtn = document.getElementById("applyFilters");
const resetBtn = document.getElementById("resetFilters");
const eventsGrid = document.getElementById("events-grid");
const noEvents = document.getElementById("no-events");

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function createEventCard(event, context = "main") {
  const isFull = event.bookedSeats >= event.seats;
  const isBooked =
    currentUser &&
    currentUser.bookings &&
    currentUser.bookings.includes(event.id);

  let bookLabel = "Book";
  let disabled = false;

  if (context === "bookings") {
    bookLabel = "Booked";
    disabled = true;
  } else {
    if (isFull) {
      bookLabel = "Full";
      disabled = true;
    } else if (isBooked) {
      bookLabel = "Booked";
      disabled = true;
    }
  }

  const btnClasses = disabled
    ? "flex-1 bg-muted text-muted-foreground rounded-md py-2 text-sm cursor-not-allowed"
    : "flex-1 bg-primary text-primary-foreground rounded-md py-2 text-sm";

  const clickAttr = disabled ? "" : `onclick="bookEvent('${event.id}')"`;

  return `
    <div class="rounded-xl bg-card shadow border border-border p-4 flex flex-col">
      <div class="border-b border-border pb-2 mb-2">
        <div class="inline-flex px-2 py-0.5 bg-primary/5 text-primary border border-primary/20 rounded-full text-xs font-medium">
          ${event.type}
        </div>
        <h3 class="text-xl font-bold mt-2 text-primary">${event.title}</h3>
      </div>
      <p class="text-sm text-muted-foreground flex items-center gap-2">📍 ${event.location}</p>
      <p class="text-sm text-muted-foreground flex items-center gap-2">📅 ${formatDate(
        event.date
      )}</p>
      <p class="text-sm text-muted-foreground flex items-center gap-2">⏰ ${event.time}</p>
      <p class="text-sm text-muted-foreground flex items-center gap-2">👥 ${
        event.bookedSeats
      } / ${event.seats} Seats</p>
      <p class="text-sm mt-3 line-clamp-3">${event.description}</p>

      <div class="mt-auto flex gap-2 pt-3">
        <button
          class="flex-1 border rounded-md py-2 text-sm hover:bg-muted"
          onclick="openEventDetails('${event.id}')"
        >
          Details
        </button>
        <button
          class="${btnClasses}"
          ${clickAttr}
        >
          ${bookLabel}
        </button>
      </div>
    </div>
  `;
}

function renderEvents(list) {
  if (!eventsGrid || !noEvents) return;

  if (list.length === 0) {
    noEvents.classList.remove("hidden");
    eventsGrid.innerHTML = "";
    return;
  }

  noEvents.classList.add("hidden");
  eventsGrid.innerHTML = list.map((e) => createEventCard(e, "main")).join("");
}

function applyFilters() {
  if (!universitySelect || !typeSelect) return;
  const uni = universitySelect.value;
  const type = typeSelect.value;

  const filtered = EVENTS.filter(
    (e) =>
      (uni === "ALL" || e.university === uni) &&
      (type === "ALL" || e.type === type)
  );

  renderEvents(filtered);
}

function renderEventsWithState() {
  applyFilters();
}

if (applyBtn && resetBtn) {
  applyBtn.addEventListener("click", applyFilters);
  resetBtn.addEventListener("click", () => {
    universitySelect.value = "ALL";
    typeSelect.value = "ALL";
    applyFilters();
  });
}

// ========= BOOKINGS =========
function bookEvent(eventId) {
  const event = EVENTS.find((e) => e.id === eventId);
  if (!event) return;

  if (!currentUser) {
    alert("Please sign in to book.");
    lastSectionBeforeDetails = "homeSection";
    showSection("registerSection");
    return;
  }

  if (!currentUser.bookings) currentUser.bookings = [];

  if (currentUser.bookings.includes(eventId)) {
    alert("You already booked this event.");
    return;
  }

  if (event.bookedSeats >= event.seats) {
    alert("This event is full.");
    return;
  }

  currentUser.bookings.push(eventId);
  event.bookedSeats += 1;

  alert("Booking successful!");
  renderEventsWithState();
  renderBookings();

  const detailsSection = document.getElementById("eventDetailsSection");
  if (detailsSection && !detailsSection.classList.contains("hidden")) {
    openEventDetails(eventId);
  }
}

function renderBookings() {
  const listEl = document.getElementById("bookingsList");
  const emptyEl = document.getElementById("noBookings");
  if (!listEl || !emptyEl) return;

  if (!currentUser || !currentUser.bookings || currentUser.bookings.length === 0) {
    listEl.innerHTML = "";
    emptyEl.classList.add("hidden");
    return;
  }

  const bookedEvents = EVENTS.filter((e) =>
    currentUser.bookings.includes(e.id)
  );

  emptyEl.classList.add("hidden");
  listEl.innerHTML = bookedEvents
    .map((e) => createEventCard(e, "bookings"))
    .join("");
}

// ========= COMMENTS (PAGE DETAILS) =========
function addComment(eventId) {
  if (!currentUser) {
    alert("Please sign in to comment.");
    lastSectionBeforeDetails = "eventDetailsSection";
    showSection("registerSection");
    return;
  }
  const input = document.getElementById(`commentInput-details-${eventId}`);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  if (!commentsByEvent[eventId]) commentsByEvent[eventId] = [];
  commentsByEvent[eventId].push({
    id: nextCommentId++,
    authorName: currentUser.name || currentUser.email,
    authorEmail: currentUser.email,
    role: currentUser.role,
    text,
    replies: [],
  });

  input.value = "";
  openEventDetails(eventId);
}

function deleteComment(eventId, commentId) {
  if (!currentUser) return;
  const arr = commentsByEvent[eventId];
  if (!arr) return;

  // 1) نحاول نحذف من التعليقات الأساسية
  let idx = arr.findIndex((c) => c.id === commentId);
  if (idx !== -1) {
    const c = arr[idx];
    if (currentUser.role !== "admin" && c.authorEmail !== currentUser.email) {
      return;
    }
    arr.splice(idx, 1);
    openEventDetails(eventId);
    return;
  }

  // 2) لو ما لقيناه، نجرب في الردود
  for (const c of arr) {
    if (!c.replies) continue;
    const rIdx = c.replies.findIndex((r) => r.id === commentId);
    if (rIdx !== -1) {
      const r = c.replies[rIdx];
      if (currentUser.role !== "admin" && r.authorEmail !== currentUser.email) {
        return;
      }
      c.replies.splice(rIdx, 1);
      openEventDetails(eventId);
      return;
    }
  }
}

function replyToComment(eventId, commentId) {
  if (!currentUser || currentUser.role !== "admin") return;
  const arr = commentsByEvent[eventId];
  if (!arr) return;
  const parent = arr.find((c) => c.id === commentId);
  if (!parent) return;

  const replyText = prompt("Reply:");
  if (!replyText) return;

  if (!parent.replies) parent.replies = [];
  parent.replies.push({
    id: nextCommentId++,
    authorName: currentUser.name || "Admin",
    authorEmail: currentUser.email,
    role: "admin",
    text: replyText,
  });

  openEventDetails(eventId);
}

// ========= EVENT DETAILS PAGE =========
function openEventDetails(eventId) {
  const event = EVENTS.find((e) => e.id === eventId);
  if (!event) return;

  const content = document.getElementById("eventDetailsPageContent");
  if (!content) return;

  const isFull = event.bookedSeats >= event.seats;
  const isBooked =
    currentUser &&
    currentUser.bookings &&
    currentUser.bookings.includes(event.id);

  let bookLabel = "Book";
  let disabled = false;

  if (isFull) {
    bookLabel = "Full";
    disabled = true;
  } else if (isBooked) {
    bookLabel = "Booked";
    disabled = true;
  }

  const btnClasses = disabled
    ? "w-full bg-muted text-muted-foreground rounded-md py-2 text-sm cursor-not-allowed"
    : "w-full bg-primary text-primary-foreground rounded-md py-2 text-sm";

  const clickAttr = disabled ? "" : `onclick="bookEvent('${event.id}')"`;

  const comments = commentsByEvent[event.id] || [];
  const commentsHtml =
    comments
      .map((c) => {
        const canDelete =
          currentUser &&
          (currentUser.role === "admin" ||
            currentUser.email === c.authorEmail);
        const canReply = currentUser && currentUser.role === "admin";

        const repliesHtml = (c.replies || [])
          .map((r) => {
            const canDeleteReply =
              currentUser &&
              (currentUser.role === "admin" ||
                currentUser.email === r.authorEmail);
            return `
              <div class="mt-2 ml-4 border-l border-border pl-2">
                <div class="flex justify-between items-center mb-1">
                  <span class="font-semibold text-primary text-[0.8rem]">
                    ${r.authorName || "User"}${
              r.role === "admin" ? " (Admin)" : ""
            }
                  </span>
                </div>
                <p class="text-[0.75rem] mb-1">${r.text}</p>
                <div class="flex gap-2 text-[0.7rem] text-muted-foreground">
                  ${
                    canDeleteReply
                      ? `<button onclick="deleteComment('${event.id}', ${r.id})">Delete</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("");

        return `
        <div class="border border-border rounded-md p-2 text-xs mt-1">
          <div class="flex justify-between items-center mb-1">
            <span class="font-semibold text-primary">
              ${c.authorName || "User"}${c.role === "admin" ? " (Admin)" : ""}
            </span>
          </div>
          <p class="text-[0.75rem] mb-1">${c.text}</p>
          <div class="flex gap-2 text-[0.7rem] text-muted-foreground mb-1">
            ${
              canDelete
                ? `<button onclick="deleteComment('${event.id}', ${c.id})">Delete</button>`
                : ""
            }
            ${
              canReply
                ? `<button onclick="replyToComment('${event.id}', ${c.id})">Reply</button>`
                : ""
            }
          </div>
          ${repliesHtml}
        </div>
      `;
      })
      .join("") ||
    `<p class="text-[0.75rem] text-muted-foreground">No comments yet.</p>`;

  const addCommentHtml = currentUser
    ? `
    <div class="mt-2 space-y-1">
      <textarea
        id="commentInput-details-${event.id}"
        rows="2"
        class="w-full rounded-md border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary resize-none"
        placeholder="Add a comment..."
      ></textarea>
      <button
        class="text-xs px-2 py-1 rounded-md bg-primary text-primary-foreground"
        onclick="addComment('${event.id}')"
      >
        Comment
      </button>
    </div>
  `
    : `<p class="mt-2 text-[0.75rem] text-muted-foreground">Sign in to add comments.</p>`;

  content.innerHTML = `
    <h2 class="text-xl font-bold text-primary mb-1">${event.title}</h2>
    <p class="text-sm text-muted-foreground mb-1">${event.university}</p>
    <p class="text-sm text-muted-foreground flex items-center gap-2">📍 ${
      event.location
    }</p>
    <p class="text-sm text-muted-foreground flex items-center gap-2">📅 ${formatDate(
      event.date
    )}</p>
    <p class="text-sm text-muted-foreground flex items-center gap-2">⏰ ${
      event.time
    }</p>
    <p class="text-sm text-muted-foreground flex items-center gap-2 mb-2">👥 ${
      event.bookedSeats
    } / ${event.seats} Seats</p>

    <p class="text-sm mb-4">${event.description}</p>

    <button
      class="${btnClasses} mb-4"
      ${clickAttr}
    >
      ${bookLabel}
    </button>

    <div class="mt-3">
      <h3 class="text-sm font-semibold text-primary mb-1">Comments</h3>
      ${commentsHtml}
      ${addCommentHtml}
    </div>
  `;

  lastSectionBeforeDetails = "homeSection";
  showSection("eventDetailsSection");
}

function backFromDetails() {
  showSection("homeSection");
}

// ========= REGISTER (SIGN IN / SIGN UP) =========
const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const signInForm = document.getElementById("signInForm");
const signUpForm = document.getElementById("signUpForm");

function setRegisterMode(mode) {
  if (!signInTab || !signUpTab || !signInForm || !signUpForm) return;

  if (mode === "in") {
    signInForm.classList.remove("hidden");
    signUpForm.classList.add("hidden");
    signInTab.classList.add("tab-active");
    signInTab.classList.remove("tab-inactive");
    signUpTab.classList.add("tab-inactive");
    signUpTab.classList.remove("tab-active");
  } else {
    signInForm.classList.add("hidden");
    signUpForm.classList.remove("hidden");
    signUpTab.classList.add("tab-active");
    signUpTab.classList.remove("tab-inactive");
    signInTab.classList.add("tab-inactive");
    signInTab.classList.remove("tab-active");
  }
}

if (signInTab && signUpTab) {
  signInTab.addEventListener("click", () => setRegisterMode("in"));
  signUpTab.addEventListener("click", () => setRegisterMode("up"));
}

const signInSubmit = document.getElementById("signInSubmit");
const signUpSubmit = document.getElementById("signUpSubmit");

if (signUpSubmit) {
  signUpSubmit.addEventListener("click", () => {
    const name = document.getElementById("signUpName").value.trim();
    const email = document.getElementById("signUpEmail").value.trim();
    const password = document.getElementById("signUpPassword").value;
    const uniId = document.getElementById("signUpUniId").value.trim();
    const role = document.getElementById("signUpRole").value;

    if (!email || !password || !name || !uniId) {
      alert("Please fill all fields.");
      return;
    }
    if (users.some((u) => u.email === email)) {
      alert("Email already registered.");
      return;
    }

    const user = {
      name,
      email,
      password,
      universityId: uniId,
      role,
      bookings: [],
    };
    users.push(user);
    currentUser = user;

    alert("Account created. You are logged in as " + role + ".");
    showSection("homeSection");
    renderEventsWithState();
    renderBookings();
  });
}

if (signInSubmit) {
  signInSubmit.addEventListener("click", () => {
    const email = document.getElementById("signInEmail").value.trim();
    const password = document.getElementById("signInPassword").value;

    const user = users.find(
      (u) => u.email === email && u.password === password
    );
    if (!user) {
      alert("Invalid email or password.");
      return;
    }

    currentUser = user;
    alert("Welcome back!");
    showSection("homeSection");
    renderEventsWithState();
    renderBookings();
  });
}

// ========= ADD EVENT (ADMIN) =========
const addEventSubmit = document.getElementById("addEventSubmit");

if (addEventSubmit) {
  addEventSubmit.addEventListener("click", () => {
    const errorEl = document.getElementById("addEventError");
    if (!currentUser || currentUser.role !== "admin") {
      if (errorEl) errorEl.classList.remove("hidden");
      return;
    }
    if (errorEl) errorEl.classList.add("hidden");

    const title = document.getElementById("addTitle").value.trim();
    const university = document.getElementById("addUniversity").value;
    const type = document.getElementById("addType").value;
    const date = document.getElementById("addDate").value;
    const time = document.getElementById("addTime").value;
    const location = document.getElementById("addLocation").value.trim();
    const seats = parseInt(
      document.getElementById("addSeats").value,
      10
    ) || 0;
    const description = document
      .getElementById("addDescription")
      .value.trim();

    if (!title || !university || !type || !date || !time || !location || !seats) {
      alert("Please fill all required fields.");
      return;
    }

    const newEvent = {
      id: String(Date.now()),
      university,
      title,
      type,
      date,
      time,
      location,
      description,
      seats,
      bookedSeats: 0,
    };

    EVENTS.push(newEvent);
    alert("Event added.");
    showSection("homeSection");
    renderEventsWithState();
  });
}

// ========= INIT =========
applyFilters();
showSection("homeSection");
