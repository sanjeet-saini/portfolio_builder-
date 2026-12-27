// The "Showcase" template: a full portfolio page with navigation, a large hero and project screenshots.
// The live preview and the exported file both use this markup, so they always match.

// Each accent has one set of colors for dark pages and one for light pages.
export const accents = {
  cherry: {
    name: "Cherry",
    swatch: "#c8102e",
    glow: "200, 16, 46",
    deep: "#1c080d",
    dark: { solid: "#c8102e", on: "#ffffff", text: "#f0566c" },
    light: { solid: "#c8102e", on: "#ffffff", text: "#b00d27" },
  },
  blue: {
    name: "Blue",
    swatch: "#2879d0",
    glow: "40, 121, 208",
    deep: "#080f24",
    dark: { solid: "#72b9f5", on: "#080f24", text: "#72b9f5" },
    light: { solid: "#164b9a", on: "#ffffff", text: "#164b9a" },
  },
  teal: {
    name: "Teal",
    swatch: "#168d9d",
    glow: "22, 141, 157",
    deep: "#061b20",
    dark: { solid: "#65c6ce", on: "#061b20", text: "#65c6ce" },
    light: { solid: "#116071", on: "#ffffff", text: "#116071" },
  },
  purple: {
    name: "Purple",
    swatch: "#8246c6",
    glow: "130, 70, 198",
    deep: "#160d24",
    dark: { solid: "#b88be8", on: "#160d24", text: "#c49cee" },
    light: { solid: "#54258a", on: "#ffffff", text: "#54258a" },
  },
};

const sectionInfo = {
  hero: { nav: "Home" },
  skills: { nav: "Skills", title: "Tools I work with" },
  experience: { nav: "Experience", title: "Where I have worked" },
  projects: { nav: "Projects", title: "Selected projects" },
  contact: { nav: "Contact", title: "Let’s build something together" },
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Only web links are allowed. "github.com/name" becomes "https://github.com/name".
function webUrl(value) {
  const url = String(value ?? "").trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return esc(url);
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "";
  return esc(`https://${url}`);
}

function imageUrl(value) {
  const url = String(value ?? "");
  return /^data:image\//i.test(url) ? esc(url) : webUrl(url);
}

function splitList(value) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const shortUrl = (value) => esc(String(value).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""));

// Words between *stars* get the accent color. Every word is wrapped so the intro can lift it.
function headline(text) {
  let marked = false;
  let index = 0;
  return text
    .split(/(\*)/)
    .map((part) => {
      if (part === "*") {
        marked = !marked;
        return "";
      }
      return part.replace(/\S+/g, (word) => {
        const html = `<span class="w"><span style="--i:${index}"${marked ? ' class="hot"' : ""}>${esc(word)}</span></span>`;
        index += 1;
        return html;
      });
    })
    .join("");
}

function editTools(id, index, total) {
  const name = sectionInfo[id].nav;
  return `<div class="tools">
    <button type="button" data-move="-1" aria-label="Move ${name} up"${index === 0 ? " disabled" : ""}>↑</button>
    <button type="button" data-move="1" aria-label="Move ${name} down"${index === total - 1 ? " disabled" : ""}>↓</button>
  </div>`;
}

function heroSection(p, has) {
  const roles = splitList(p.role);
  const name = p.name.trim() || "Your Name";
  const title = p.headline?.trim() || name;
  const contact = p.contact;
  const facts = [
    contact.email && ["Email", `mailto:${esc(contact.email)}`, esc(contact.email)],
    webUrl(contact.linkedin) && ["LinkedIn", webUrl(contact.linkedin), shortUrl(contact.linkedin)],
    webUrl(contact.github) && ["GitHub", webUrl(contact.github), shortUrl(contact.github)],
    p.location?.trim() && ["Location", "", esc(p.location)],
  ].filter(Boolean);

  return `<div class="hero-grid">
    <div class="lead">
      ${p.status?.trim() ? `<p class="status">${esc(p.status)}</p>` : ""}
      <h1>${headline(title)}</h1>
      ${roles.length ? `<p class="role">I’m a <span class="type" data-roles="${esc(JSON.stringify(roles))}">${esc(roles[0])}</span></p>` : ""}
      <p class="bio">${esc(p.bio)}</p>
      <div class="actions">
        ${has.projects ? '<a class="btn solid" href="#projects">View projects</a>' : ""}
        ${webUrl(p.resume) ? `<a class="btn" href="${webUrl(p.resume)}" target="_blank" rel="noreferrer">Resume</a>` : ""}
        <a class="btn" href="#contact">Contact me</a>
      </div>
    </div>
    <div class="card me">
      <div class="who">
        ${p.profileImage ? `<img src="${imageUrl(p.profileImage)}" alt="${esc(name)}">` : `<div class="initial" aria-hidden="true">${esc(name.slice(0, 1).toUpperCase())}</div>`}
        <div><h2>${esc(name)}</h2>${p.education ? `<p>${esc(p.education)}</p>` : ""}</div>
      </div>
      <div class="facts">${facts
        .map(([label, href, text]) =>
          href
            ? `<a href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noreferrer"' : ""}><b>${label}</b><span>${text}</span></a>`
            : `<div><b>${label}</b><span>${text}</span></div>`
        )
        .join("")}</div>
    </div>
  </div>`;
}

function strip(skills) {
  if (skills.length < 3) return "";
  const once = Array.from({ length: Math.ceil(12 / skills.length) }, () => skills).flat();
  const run = once.map((skill) => `<span>${esc(skill)}</span>`).join("");
  return `<div class="strip" aria-hidden="true"><div>${run}${run}</div></div>`;
}

function skillsSection(p, skills) {
  const roles = splitList(p.role);
  const lines = [
    ["whoami", `${p.name.trim() || "Your Name"}${roles[0] ? `, ${roles[0]}` : ""}`],
    ["cat skills.txt", skills.join(", ")],
    ["ls projects", p.projects.map((project) => project.title.trim()).filter(Boolean).join("\n")],
  ].filter(([, output]) => output);
  let delay = 0.3;
  const terminal = lines
    .map(([command, output]) => {
      const typing = command.length * 0.06;
      const html = `<p class="cmd" style="--n:${command.length};--t:${typing.toFixed(2)}s;--d:${delay.toFixed(2)}s"><span>${esc(command)}</span></p>
        <pre style="--d:${(delay + typing + 0.15).toFixed(2)}s">${esc(output)}</pre>`;
      delay += typing + 0.5;
      return html;
    })
    .join("");
  return `<div class="skills">
    <ul class="tiles">${skills.map((skill) => `<li class="card">${esc(skill)}</li>`).join("")}</ul>
    <div class="card term"><div class="bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="screen">${terminal}</div></div>
  </div>`;
}

function experienceSection(items) {
  return `<div class="jobs">${items
    .map(
      (item) => `<article class="card">
      <div><h3>${esc(item.role || "Role title")}</h3>${item.company ? `<p class="at">${esc(item.company)}</p>` : ""}</div>
      ${item.duration ? `<span class="when">${esc(item.duration)}</span>` : ""}
      ${item.description ? `<p>${esc(item.description)}</p>` : ""}
    </article>`
    )
    .join("")}</div>`;
}

function projectsSection(items) {
  return `<div class="work">${items
    .map((item) => {
      const title = item.title || "Untitled project";
      const stack = splitList(item.stack);
      const live = webUrl(item.link);
      const code = webUrl(item.code);
      return `<article class="card">
      <div class="shot">${item.image ? `<img src="${imageUrl(item.image)}" alt="${esc(title)} screenshot">` : `<span aria-hidden="true">${esc(title.split(/\s+/)[0])}</span>`}</div>
      <h3>${esc(title)}</h3>
      ${stack.length ? `<ul class="tags" aria-label="Built with">${stack.map((tech) => `<li>${esc(tech)}</li>`).join("")}</ul>` : ""}
      <p>${esc(item.description)}</p>
      ${
        live || code
          ? `<div class="actions">${live ? `<a class="btn solid" href="${live}" target="_blank" rel="noreferrer">View live</a>` : ""}${code ? `<a class="btn" href="${code}" target="_blank" rel="noreferrer">Code</a>` : ""}</div>`
          : ""
      }
    </article>`;
    })
    .join("")}</div>`;
}

function contactSection(p) {
  const c = p.contact;
  const rows = [
    c.email && ["Email", `mailto:${esc(c.email)}`, esc(c.email)],
    c.phone && ["Phone", `tel:${esc(c.phone.replace(/[^+\d]/g, ""))}`, esc(c.phone)],
    webUrl(c.linkedin) && ["LinkedIn", webUrl(c.linkedin), shortUrl(c.linkedin)],
    webUrl(c.github) && ["GitHub", webUrl(c.github), shortUrl(c.github)],
  ].filter(Boolean);
  return `<div class="reach">${rows
    .map(
      ([label, href, text]) =>
        `<a class="card" href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noreferrer"' : ""}><b>${label}</b><span>${text}</span></a>`
    )
    .join("")}</div>`;
}

// Builds the page. With editing on, every section also gets move buttons and can be dragged.
export function showcaseMarkup(portfolio, theme, accentId, order, { editing = false } = {}) {
  const accent = accents[accentId] || accents.cherry;
  const tone = theme === "minimal" ? accent.light : accent.dark;
  const skills = portfolio.skills.map((skill) => skill.trim()).filter(Boolean);
  const experience = portfolio.experience.filter((item) => item.role || item.company || item.description);
  const projects = portfolio.projects.filter((item) => item.title || item.description);
  const has = {
    hero: true,
    skills: skills.length > 0,
    experience: experience.length > 0,
    projects: projects.length > 0,
    contact: Object.values(portfolio.contact).some((value) => value.trim()),
  };
  const body = {
    hero: () => heroSection(portfolio, has),
    skills: () => skillsSection(portfolio, skills),
    experience: () => experienceSection(experience),
    projects: () => projectsSection(projects),
    contact: () => contactSection(portfolio),
  };
  const shown = order.filter((id) => has[id]);
  const name = esc(portfolio.name.trim() || "Your Name");

  return `<div class="sc sc-${esc(theme)}" style="--accent:${tone.solid};--on:${tone.on};--hot:${tone.text};--glow:${accent.glow};--deep:${accent.deep}">
  <header><a class="logo" href="#${shown[0]}">${name}</a><nav aria-label="Sections">${shown
    .map((id) => `<a href="#${id}">${sectionInfo[id].nav}</a>`)
    .join("")}</nav></header>
  <main>${shown
    .map((id) => {
      const tools = editing ? editTools(id, order.indexOf(id), order.length) : "";
      const title = sectionInfo[id].title ? `<h2 class="title">${sectionInfo[id].title}</h2>` : "";
      return `<section id="${id}" data-section="${id}"${editing ? ' draggable="true"' : ""}>${tools}${title}${body[id]()}</section>${
        id === "hero" ? strip(skills) : ""
      }`;
    })
    .join("")}</main>
  <footer>${name}</footer>
</div>`;
}

// Starts the motion. It is also copied into the exported file, so it must not use anything outside itself.
// With instant on, everything is shown at once: the preview uses this while the user types.
export function activateShowcase(root, instant) {
  const page = root.querySelector(".sc");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = [];
  let watcher;

  page.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = root.querySelector(`[data-section="${link.getAttribute("href").slice(1)}"]`);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  });

  // A soft light follows the pointer over cards.
  page.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    const scale = box.width / card.offsetWidth || 1;
    card.style.setProperty("--x", `${(event.clientX - box.left) / scale}px`);
    card.style.setProperty("--y", `${(event.clientY - box.top) / scale}px`);
  });

  if (!still) {
    page.classList.add(instant ? "moving" : "intro", "moving");

    if (!instant) {
      const items = page.querySelectorAll("section:not(#hero) > .title, section:not(#hero) .card");
      watcher = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("seen");
            watcher.unobserve(entry.target);
          }),
        { threshold: 0.12 }
      );
      items.forEach((item) => {
        item.classList.add("wait");
        watcher.observe(item);
      });
    }

    const type = page.querySelector(".type");
    const roles = type ? JSON.parse(type.dataset.roles) : [];
    if (roles.length > 1) {
      let role = 0;
      let length = roles[0].length;
      let step = -1;
      const tick = () => {
        length += step;
        type.textContent = roles[role].slice(0, length);
        let wait = step < 0 ? 40 : 80;
        if (length === 0) {
          role = (role + 1) % roles.length;
          step = 1;
          wait = 250;
        } else if (step > 0 && length === roles[role].length) {
          step = -1;
          wait = 1800;
        }
        timers[0] = setTimeout(tick, wait);
      };
      timers[0] = setTimeout(tick, 2200);
    }
  }

  return () => {
    timers.forEach(clearTimeout);
    if (watcher) watcher.disconnect();
  };
}
