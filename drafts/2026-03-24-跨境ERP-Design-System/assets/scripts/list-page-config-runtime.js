(function initListPageConfigRuntime(global) {
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadJson(storageKey) {
    try {
      const raw = global.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveJson(storageKey, data) {
    global.localStorage.setItem(storageKey, JSON.stringify(data));
  }

  function exportJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = global.URL.createObjectURL(blob);
    const link = global.document.createElement("a");
    link.href = url;
    link.download = filename;
    global.document.body.appendChild(link);
    link.click();
    link.remove();
    global.URL.revokeObjectURL(url);
  }

  async function readJsonFile(file) {
    if (!file) return null;
    const text = await file.text();
    return JSON.parse(text);
  }

  function cloneRowItems(rowItems) {
    return Array.isArray(rowItems) ? rowItems.map((row) => ({ ...(row || {}) })) : [];
  }

  function normalizeListPageConfig(config, options = {}) {
    const {
      defaultLabels = {},
      defaultColumns = {},
      defaultCellTexts = {},
      defaultRowItems = [],
      fallbackRowItems = defaultRowItems,
      rowItemNormalizer
    } = options;

    const source = config && typeof config === "object" && !Array.isArray(config) ? config : {};
    const sourceRowItems = Array.isArray(source.rowItems) ? source.rowItems : fallbackRowItems;
    const fallbackRows = Array.isArray(fallbackRowItems) && fallbackRowItems.length
      ? fallbackRowItems
      : defaultRowItems;

    return {
      labels: { ...defaultLabels, ...(source.labels || {}) },
      columns: { ...defaultColumns, ...(source.columns || {}) },
      cellTexts: { ...defaultCellTexts, ...(source.cellTexts || {}) },
      rowItems: sourceRowItems.map((row, index) => {
        const fallback = fallbackRows[index] || fallbackRows[0] || defaultRowItems[0] || {};
        const mergedRow = { ...fallback, ...(row || {}) };
        return rowItemNormalizer
          ? rowItemNormalizer(mergedRow, { row, index, fallback, fallbackRows, defaultRowItems })
          : mergedRow;
      })
    };
  }

  function isListPageConfigShape(config) {
    if (!config || typeof config !== "object" || Array.isArray(config)) return false;
    return ["labels", "columns", "cellTexts", "rowItems"].some((key) => key in config);
  }

  function applyListPageConfig(options = {}) {
    const {
      nextConfig,
      defaults = {},
      state,
      fallbackRowItems,
      rowItemNormalizer,
      onPersist,
      onRefreshFilters,
      onRenderLabels,
      onRenderTabs,
      onRenderTable,
      onRerenderForm,
      keepPanelOpen = false,
      onClosePanel
    } = options;

    const normalizedConfig = normalizeListPageConfig(nextConfig, {
      ...defaults,
      fallbackRowItems,
      rowItemNormalizer
    });

    if (state) {
      state.labels = { ...normalizedConfig.labels };
      state.labelDraft = { ...normalizedConfig.labels };
      state.columns = { ...normalizedConfig.columns };
      state.columnDraft = { ...normalizedConfig.columns };
      state.cellTexts = { ...normalizedConfig.cellTexts };
      state.cellTextDraft = { ...normalizedConfig.cellTexts };
      state.rowItems = cloneRowItems(normalizedConfig.rowItems);
      state.rowDraft = cloneRowItems(normalizedConfig.rowItems);
    }

    if (typeof onPersist === "function") onPersist(normalizedConfig);
    if (typeof onRefreshFilters === "function") onRefreshFilters(normalizedConfig);
    if (typeof onRenderLabels === "function") onRenderLabels(normalizedConfig);
    if (typeof onRenderTabs === "function") onRenderTabs(normalizedConfig);
    if (typeof onRenderTable === "function") onRenderTable(normalizedConfig);
    if (typeof onRerenderForm === "function") onRerenderForm(normalizedConfig);

    if (!keepPanelOpen && typeof onClosePanel === "function") {
      onClosePanel(normalizedConfig);
    }

    return normalizedConfig;
  }

  function renderSections(container, sections, draft) {
    container.innerHTML = sections.map((section) => {
      const isCheckboxLayout = section.layout === "checkbox";
      const sectionId = escapeHtml(section.id || section.title);
      const isCollapsed = !!section.collapsed;
      const content = isCheckboxLayout
        ? `
          <div class="config-group-body ${isCollapsed ? "is-collapsed" : ""}">
            <div class="config-column-grid">
            ${section.fields.map((field) => {
              const checked = draft[field.key] !== false;
              return `
                <div class="config-column-item">
                  <div class="config-column-meta">
                    <div class="config-column-name">${escapeHtml(field.label)}</div>
                    <div class="config-column-key">${escapeHtml(field.meta || field.key)}</div>
                  </div>
                  <label class="config-check" for="config-${escapeHtml(field.key)}">
                    <input id="config-${escapeHtml(field.key)}" type="checkbox" ${checked ? "checked" : ""}>
                    <span>${escapeHtml(field.checkedLabel || "显示")}</span>
                  </label>
                </div>
              `;
            }).join("")}
            </div>
          </div>
        `
        : `
          <div class="config-group-body ${isCollapsed ? "is-collapsed" : ""}">
            <div class="config-grid">
            ${section.fields.map((field) => `
              <div class="config-item">
                <label for="config-${escapeHtml(field.key)}">${escapeHtml(field.label)}</label>
                <input
                  class="ds-input"
                  id="config-${escapeHtml(field.key)}"
                  type="${escapeHtml(field.inputType || "text")}"
                  value="${escapeHtml(draft[field.key] || "")}"
                >
              </div>
            `).join("")}
            </div>
          </div>
        `;

      return `
        <section class="config-group ${isCollapsed ? "is-collapsed" : ""}" id="config-section-${sectionId}" data-section-id="${sectionId}">
          <div class="config-group-head">
            <div class="config-group-title-wrap">
              <div class="config-group-title">${escapeHtml(section.title)}</div>
              ${section.description ? `<div class="config-group-desc">${escapeHtml(section.description)}</div>` : ""}
            </div>
            ${section.collapsible ? `
              <button
                class="config-group-toggle"
                type="button"
                data-toggle-section="${sectionId}"
                aria-expanded="${isCollapsed ? "false" : "true"}"
              >
                ${isCollapsed ? "展开" : "收起"}
              </button>
            ` : ""}
          </div>
          ${content}
        </section>
      `;
    }).join("");
  }

  function collectValues(container, sections, defaults) {
    const values = {};
    sections.forEach((section) => {
      section.fields.forEach((field) => {
        const element = container.querySelector(`#config-${field.key}`);
        if (!element) return;
        if (section.layout === "checkbox") {
          values[field.key] = element.checked;
          return;
        }
        values[field.key] = element.value.trim() || defaults[field.key] || "";
      });
    });
    return values;
  }

  function renderNavigation(navContainer, sections, activeSectionId) {
    if (!navContainer) return;
    navContainer.innerHTML = sections.map((section) => `
      <button
        class="config-nav-link ${activeSectionId === section.id ? "is-active" : ""}"
        type="button"
        data-config-nav="${escapeHtml(section.id)}"
      >
        ${escapeHtml(section.title)}
      </button>
    `).join("");
  }

  function setActiveNavigation(navContainer, sectionId) {
    if (!navContainer) return;
    navContainer.querySelectorAll("[data-config-nav]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.configNav === sectionId);
    });
  }

  function setSectionCollapsed(formContainer, sectionId, collapsed) {
    if (!formContainer) return;
    const section = formContainer.querySelector(`[data-section-id="${sectionId}"]`);
    if (!section) return;

    const body = section.querySelector(".config-group-body");
    const toggle = section.querySelector("[data-toggle-section]");

    section.classList.toggle("is-collapsed", collapsed);
    if (body) {
      body.classList.toggle("is-collapsed", collapsed);
    }

    if (toggle) {
      toggle.textContent = collapsed ? "展开" : "收起";
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
    }
  }

  function syncActiveSection(options = {}) {
    const {
      navContainer,
      formContainer,
      onActiveChange,
      threshold = 36
    } = options;

    if (!formContainer) return "";
    const sections = [...formContainer.querySelectorAll("[data-section-id]")];
    if (!sections.length) return "";

    const containerTop = formContainer.scrollTop;
    let activeSectionId = sections[0].dataset.sectionId;

    sections.forEach((section) => {
      if (section.offsetTop - containerTop <= threshold) {
        activeSectionId = section.dataset.sectionId;
      }
    });

    setActiveNavigation(navContainer, activeSectionId);
    if (typeof onActiveChange === "function") {
      onActiveChange(activeSectionId);
    }

    return activeSectionId;
  }

  function bindSectionInteractions(options = {}) {
    const {
      navContainer,
      formContainer,
      getCollapsed,
      onCollapsedChange,
      onActiveChange,
      scrollOffset = 8
    } = options;

    if (navContainer) {
      navContainer.querySelectorAll("[data-config-nav]").forEach((button) => {
        button.addEventListener("click", () => {
          const sectionId = button.dataset.configNav;
          const isCollapsed = typeof getCollapsed === "function" ? !!getCollapsed(sectionId) : false;
          if (isCollapsed) {
            setSectionCollapsed(formContainer, sectionId, false);
            if (typeof onCollapsedChange === "function") {
              onCollapsedChange(sectionId, false);
            }
          }

          const target = formContainer?.querySelector(`[data-section-id="${sectionId}"]`);
          if (!target) return;

          formContainer.scrollTo({
            top: Math.max(0, target.offsetTop - scrollOffset),
            behavior: "smooth"
          });

          setActiveNavigation(navContainer, sectionId);
          if (typeof onActiveChange === "function") {
            onActiveChange(sectionId);
          }
        });
      });
    }

    if (formContainer) {
      formContainer.querySelectorAll("[data-toggle-section]").forEach((button) => {
        button.addEventListener("click", () => {
          const sectionId = button.dataset.toggleSection;
          const nextCollapsed = !(typeof getCollapsed === "function" ? !!getCollapsed(sectionId) : false);
          setSectionCollapsed(formContainer, sectionId, nextCollapsed);
          if (typeof onCollapsedChange === "function") {
            onCollapsedChange(sectionId, nextCollapsed);
          }
        });
      });
    }
  }

  global.ListPageConfigRuntime = {
    escapeHtml,
    cloneRowItems,
    loadJson,
    saveJson,
    exportJson,
    readJsonFile,
    normalizeListPageConfig,
    isListPageConfigShape,
    applyListPageConfig,
    renderSections,
    collectValues,
    renderNavigation,
    setActiveNavigation,
    setSectionCollapsed,
    syncActiveSection,
    bindSectionInteractions
  };
})(window);
