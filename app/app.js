(function () {
  "use strict";

  const FALLBACK_CONFIG = {
    organizationName: "BridgePoint Information Network",
    shortName: "BIN",
    tagline: "Partner & Stakeholder Information, Announcements & Resource Portal",
    description:
      "A central cloud-hosted online portal enabling the organisation to publish verified information, timely announcements, and accessible resources to its members and stakeholders.",
    contactEmail: "info@bridgepointnetwork.org",
    contactPhone: "+256 700 000 203",
    officeHours: "Mon - Fri, 08:30 - 17:00 EAT",
    location: "Kampala, Uganda",
    maintainer: "Othieno M johnStephen (MAY24/BCS/4439U)",
  };

  const FALLBACK_VERSION = {
    version: "1.0.0",
    buildId: "build-100-initial",
    commitSha: "local-dev",
    environment: "aws-s3-production",
    deployedAt: "2026-12-11T09:45:00Z",
  };

  const state = {
    announcements: [],
    resources: [],
    savedIds: new Set(loadJsonStorage("portal_saved_announcements", [])),
    inquiries: loadJsonStorage("portal_submitted_inquiries", []),
    filters: {
      annSearch: "",
      annCategory: "All",
      annPriority: "All",
      savedOnly: false,
      resSearch: "",
      resCategory: "All",
    },
  };

  function loadJsonStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJsonStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }

  async function fetchJson(url, fallback) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        return fallback;
      }
      return await response.json();
    } catch {
      return fallback;
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applySiteConfig(config) {
    document.title = `${config.organizationName} — Information, Announcements & Resources`;
    setText("brand-short", config.shortName);
    setText("brand-name", config.organizationName);
    setText("brand-tagline", config.tagline);
    setText("hero-description", config.description);
    setText("info-hours", config.officeHours);
    setText("info-email", config.contactEmail);
    setText("info-phone", config.contactPhone);
    setText("info-location", config.location);
    setText("footer-brand", config.organizationName);
    setText("footer-maintainer", `Maintained by: ${config.maintainer}`);
  }

  function applyVersionMetadata(meta) {
    const versionText = meta.version.startsWith("v") ? meta.version : `v${meta.version}`;
    setText("header-version-pill", `Version ${versionText}`);
    setText("app-version-badge", versionText);
    setText("app-build-id", meta.buildId);
    setText("app-environment", meta.environment);
    setText("footer-version", versionText);
    setText("footer-build-id", meta.buildId);
    setText("footer-commit", meta.commitSha);
    setText("footer-deployed-at", meta.deployedAt);
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  }

  function updateStats() {
    setText("stat-announcements", String(state.announcements.length));
    setText("stat-resources", String(state.resources.length));
    setText("stat-saved", String(state.savedIds.size));
    setText("saved-count-inline", String(state.savedIds.size));
  }

  function getFilteredAnnouncements() {
    const query = state.filters.annSearch.trim().toLowerCase();
    return state.announcements.filter((item) => {
      const matchesCategory =
        state.filters.annCategory === "All" || item.category === state.filters.annCategory;
      const matchesPriority =
        state.filters.annPriority === "All" || item.priority === state.filters.annPriority;
      const matchesSaved = !state.filters.savedOnly || state.savedIds.has(item.id);
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query);
      return matchesCategory && matchesPriority && matchesSaved && matchesSearch;
    });
  }

  function renderAnnouncements() {
    const container = document.getElementById("announcements-grid");
    if (!container) return;

    const items = getFilteredAnnouncements();
    if (items.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No announcements match your current search or filter criteria.</div>';
      return;
    }

    container.innerHTML = items
      .map((item) => {
        const isUrgent = item.priority === "Urgent";
        const isSaved = state.savedIds.has(item.id);
        return `
          <article class="item-card ${isUrgent ? "urgent" : ""}">
            <div class="card-meta-row">
              <span class="badge ${isUrgent ? "badge-red" : "badge-blue"}">${escapeHtml(item.priority)} · ${escapeHtml(item.category)}</span>
              <time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date)}</time>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.summary)}</p>
            <div class="card-footer-actions">
              <button type="button" class="btn btn-blue read-announcement-btn" data-id="${escapeHtml(item.id)}">
                Read Full Notice
              </button>
              <button
                type="button"
                class="bookmark-btn ${isSaved ? "saved" : ""}"
                data-save-id="${escapeHtml(item.id)}"
                aria-pressed="${isSaved ? "true" : "false"}"
              >
                ${isSaved ? "Saved" : "Save"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getFilteredResources() {
    const query = state.filters.resSearch.trim().toLowerCase();
    return state.resources.filter((item) => {
      const matchesCategory =
        state.filters.resCategory === "All" || item.category === state.filters.resCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }

  function renderResources() {
    const container = document.getElementById("resources-grid");
    if (!container) return;

    const items = getFilteredResources();
    if (items.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No resources match your search query. Try another category.</div>';
      return;
    }

    container.innerHTML = items
      .map(
        (item) => `
          <article class="item-card">
            <div class="card-meta-row">
              <span class="badge badge-blue">${escapeHtml(item.category)} · ${escapeHtml(item.format)}</span>
              <span>${escapeHtml(item.size)} · ${escapeHtml(item.updatedAt)}</span>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
            <div class="card-footer-actions">
              <button type="button" class="btn btn-outline-blue preview-resource-btn" data-id="${escapeHtml(item.id)}">
                Preview
              </button>
              <button type="button" class="btn btn-red download-resource-btn" data-id="${escapeHtml(item.id)}">
                Download
              </button>
            </div>
          </article>
        `
      )
      .join("");
  }

  function openModal({ badge, badgeClass, title, meta, body }) {
    const modal = document.getElementById("portal-modal");
    const badgeEl = document.getElementById("modal-badge");
    setText("modal-title", title);
    setText("modal-meta", meta);
    setText("modal-body", body);
    if (badgeEl) {
      badgeEl.textContent = badge;
      badgeEl.className = `badge ${badgeClass}`;
    }
    if (modal) {
      modal.hidden = false;
      document.getElementById("modal-close")?.focus();
    }
  }

  function closeModal() {
    const modal = document.getElementById("portal-modal");
    if (modal) {
      modal.hidden = true;
    }
  }

  function downloadResource(resource) {
    const blob = new Blob(
      [
        `${resource.title}\nCategory: ${resource.category}\nUpdated: ${resource.updatedAt}\n\n${resource.previewContent}\n`,
      ],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${resource.id}-${resource.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function renderRecentInquiries() {
    const wrapper = document.getElementById("recent-inquiries-wrapper");
    const list = document.getElementById("recent-inquiries-list");
    if (!wrapper || !list) return;

    if (state.inquiries.length === 0) {
      wrapper.hidden = true;
      return;
    }

    wrapper.hidden = false;
    list.innerHTML = state.inquiries
      .slice(0, 3)
      .map(
        (entry) => `
          <li>
            <strong>${escapeHtml(entry.topic)}</strong> — ${escapeHtml(entry.name)}
            <span>(${escapeHtml(entry.submittedAt)})</span>
          </li>
        `
      )
      .join("");
  }

  function bindEvents() {
    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    navToggle?.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav?.classList.toggle("open");
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
        primaryNav?.classList.remove("open");
        navToggle?.setAttribute("aria-expanded", "false");
      });
    });

    document.getElementById("announcement-search")?.addEventListener("input", (e) => {
      state.filters.annSearch = e.target.value;
      renderAnnouncements();
    });

    document.getElementById("announcement-priority")?.addEventListener("change", (e) => {
      state.filters.annPriority = e.target.value;
      renderAnnouncements();
    });

    document.getElementById("toggle-saved-btn")?.addEventListener("click", (e) => {
      state.filters.savedOnly = !state.filters.savedOnly;
      e.currentTarget.setAttribute("aria-pressed", String(state.filters.savedOnly));
      renderAnnouncements();
    });

    document.getElementById("announcement-categories")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-category]");
      if (!btn) return;
      document
        .querySelectorAll("#announcement-categories .pill-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.filters.annCategory = btn.dataset.category;
      renderAnnouncements();
    });

    document.getElementById("announcements-grid")?.addEventListener("click", (e) => {
      const readBtn = e.target.closest(".read-announcement-btn");
      if (readBtn) {
        const item = state.announcements.find((a) => a.id === readBtn.dataset.id);
        if (item) {
          openModal({
            badge: `${item.priority} · ${item.category}`,
            badgeClass: item.priority === "Urgent" ? "badge-red" : "badge-blue",
            title: item.title,
            meta: `Published ${item.date} by ${item.author}`,
            body: item.body,
          });
        }
        return;
      }

      const saveBtn = e.target.closest(".bookmark-btn");
      if (saveBtn) {
        const id = saveBtn.dataset.saveId;
        if (state.savedIds.has(id)) {
          state.savedIds.delete(id);
        } else {
          state.savedIds.add(id);
        }
        saveJsonStorage("portal_saved_announcements", Array.from(state.savedIds));
        updateStats();
        renderAnnouncements();
      }
    });

    document.getElementById("resource-search")?.addEventListener("input", (e) => {
      state.filters.resSearch = e.target.value;
      renderResources();
    });

    document.getElementById("resource-categories")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-category]");
      if (!btn) return;
      document
        .querySelectorAll("#resource-categories .pill-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.filters.resCategory = btn.dataset.category;
      renderResources();
    });

    document.getElementById("resources-grid")?.addEventListener("click", (e) => {
      const previewBtn = e.target.closest(".preview-resource-btn");
      if (previewBtn) {
        const res = state.resources.find((r) => r.id === previewBtn.dataset.id);
        if (res) {
          openModal({
            badge: `${res.category} · ${res.format}`,
            badgeClass: "badge-blue",
            title: res.title,
            meta: `Size: ${res.size} · Updated: ${res.updatedAt}`,
            body: res.previewContent,
          });
        }
        return;
      }

      const downloadBtn = e.target.closest(".download-resource-btn");
      if (downloadBtn) {
        const res = state.resources.find((r) => r.id === downloadBtn.dataset.id);
        if (res) {
          downloadResource(res);
        }
      }
    });

    document.getElementById("faq-list")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-question");
      if (!btn) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const answer = btn.nextElementSibling;
      const icon = btn.querySelector(".faq-icon");
      if (answer) {
        answer.hidden = expanded;
      }
      if (icon) {
        icon.textContent = expanded ? "+" : "−";
      }
    });

    const msgInput = document.getElementById("inquiry-message");
    msgInput?.addEventListener("input", () => {
      setText("char-count", `${msgInput.value.length} / 300`);
    });

    document.getElementById("inquiry-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("inquiry-name").value.trim();
      const email = document.getElementById("inquiry-email").value.trim();
      const topic = document.getElementById("inquiry-topic").value;
      const message = document.getElementById("inquiry-message").value.trim();
      const feedback = document.getElementById("form-feedback");

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
        feedback.textContent =
          "Please enter a valid name, email address, and a message of at least 10 characters.";
        feedback.className = "form-feedback error";
        feedback.hidden = false;
        return;
      }

      const record = {
        name,
        email,
        topic,
        message,
        submittedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      state.inquiries.unshift(record);
      saveJsonStorage("portal_submitted_inquiries", state.inquiries.slice(0, 10));
      renderRecentInquiries();

      feedback.textContent = `Thank you, ${name}. Your inquiry under "${topic}" has been recorded.`;
      feedback.className = "form-feedback success";
      feedback.hidden = false;
      e.target.reset();
      setText("char-count", "0 / 300");
    });

    document.getElementById("modal-close")?.addEventListener("click", closeModal);
    document.getElementById("modal-close-secondary")?.addEventListener("click", closeModal);
    document.getElementById("portal-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "portal-modal") {
        closeModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
      }
    });
  }

  async function init() {
    const [config, versionMeta, announcements, resources] = await Promise.all([
      fetchJson("data/site-config.json", FALLBACK_CONFIG),
      fetchJson("version.json", FALLBACK_VERSION),
      fetchJson("data/announcements.json", []),
      fetchJson("data/resources.json", []),
    ]);

    state.announcements = announcements;
    state.resources = resources;

    applySiteConfig(config);
    applyVersionMetadata(versionMeta);
    updateStats();
    renderAnnouncements();
    renderResources();
    renderRecentInquiries();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

