const pageConfig = {
  passenger: [
    ["dashboard.html", "Dashboard", "layout-dashboard"],
    ["search.html", "Search", "search"],
    ["buses.html", "Buses", "bus"],
    ["seats.html", "Seats", "armchair"],
    ["bookings.html", "Bookings", "ticket"]
  ],
  admin: [
    ["dashboard.html", "Dashboard", "layout-dashboard"],
    ["buses.html", "Buses", "bus"],
    ["routes.html", "Routes", "map"],
    ["schedules.html", "Schedules", "calendar-clock"],
    ["bookings.html", "Bookings", "ticket-check"]
  ]
};

function sectionFromPath() {
  const path = location.pathname.replaceAll("\\", "/");
  if (path.includes("/admin/")) return "admin";
  if (path.includes("/passenger/")) return "passenger";
  return "public";
}

function icon(name) {
  return `<i data-lucide="${name}" class="h-4 w-4"></i>`;
}

function mountShell() {
  const section = sectionFromPath();
  const shell = document.querySelector("[data-shell]");
  const user = getCurrentUser();
  const isNested = location.pathname.includes("/pages/");
  const root = isNested ? "../../" : "";

  if (!shell) return;

  if (section === "public") {
    shell.innerHTML = publicNav(root);
    return;
  }

  const links = pageConfig[section].map(([href, label, iconName]) => {
    const active = location.pathname.endsWith(`/${href}`) ? "active" : "";
    return `<a class="sidebar-link ${active} flex items-center gap-3 rounded-md px-4 py-3 font-bold" href="${href}">${icon(iconName)}${label}</a>`;
  }).join("");

  shell.innerHTML = `
    <aside class="fixed inset-y-0 left-0 z-20 hidden w-72 shrink-0 border-r border-green-100 bg-white/90 p-5 lg:block">
      <a class="flex items-center gap-3" href="${section === "admin" ? "dashboard.html" : "dashboard.html"}">
        <span class="brand-mark">${icon("bus")}</span>
        <span><strong class="block text-lg">RITCO</strong><small class="text-slate-500">Link people with places</small></span>
      </a>
      <nav class="mt-8 grid gap-2">${links}</nav>
    </aside>
    <div class="lg:ml-72">
      <header class="sticky top-0 z-10 border-b border-green-100 bg-white/90 backdrop-blur">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <a class="flex items-center gap-3 lg:hidden" href="dashboard.html"><span class="brand-mark">${icon("bus")}</span><strong>RITCO</strong></a>
          <nav class="hidden gap-2 md:flex lg:hidden">${links.replaceAll("sidebar-link", "top-link")}</nav>
          <div class="ml-auto flex items-center gap-3">
            <span class="badge badge-green">${user?.role || "SIGNED OUT"}</span>
            <button class="btn-secondary rounded-md px-4 py-2 text-sm font-bold" type="button" onclick="signOut()">Sign out</button>
          </div>
        </div>
      </header>
    </div>
  `;

  document.querySelector("main")?.classList.add("lg:ml-72");
}

function publicNav(root = "") {
  return `
    <header class="border-b border-green-100 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <a class="flex items-center gap-3" href="${root}index.html">
          <span class="brand-mark">${icon("bus")}</span>
          <span><strong class="block text-lg">RITCO Booking</strong><small class="text-slate-500">Rwanda intercity travel</small></span>
        </a>
        <div class="flex gap-2">
          <a class="btn-secondary rounded-md px-4 py-2 font-bold" href="${root}pages/auth/login.html">Login</a>
          <a class="btn-primary rounded-md px-4 py-2 font-bold" href="${root}pages/auth/register.html">Register</a>
        </div>
      </div>
    </header>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  mountShell();
  if (window.lucide) window.lucide.createIcons();
});
