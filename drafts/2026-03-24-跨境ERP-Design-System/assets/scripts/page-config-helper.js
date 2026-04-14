(function initPageConfigHelper(global) {
  function getRuntime() {
    if (!global.ListPageConfigRuntime) {
      throw new Error("PageConfigHelper requires ListPageConfigRuntime.");
    }
    return global.ListPageConfigRuntime;
  }

  function queryOne(selector, root) {
    return (root || global.document).querySelector(selector);
  }

  function queryAll(selector, root) {
    return Array.from((root || global.document).querySelectorAll(selector));
  }

  function createElement(tagName, className) {
    const element = global.document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    return element;
  }

  function setElementValue(element, property, value) {
    if (property === "placeholder") {
      element.setAttribute("placeholder", value);
      return;
    }

    if (property === "value") {
      element.value = value;
      return;
    }

    if (property === "html") {
      element.innerHTML = value;
      return;
    }

    if (property && property.startsWith("attr:")) {
      element.setAttribute(property.slice(5), value);
      return;
    }

    element.textContent = value;
  }

  function readElementValue(element, property) {
    if (!element) {
      return "";
    }

    if (property === "placeholder") {
      return element.getAttribute("placeholder") || "";
    }

    if (property === "value") {
      return element.value || "";
    }

    if (property === "html") {
      return element.innerHTML || "";
    }

    if (property && property.startsWith("attr:")) {
      return element.getAttribute(property.slice(5)) || "";
    }

    return element.textContent.trim();
  }

  function flattenFields(sections) {
    return sections.flatMap((section) => section.fields || []);
  }

  function resolveSections(sectionSource, state, context) {
    const sections = typeof sectionSource === "function"
      ? sectionSource({ state, context })
      : (sectionSource || []);

    return normalizeSections(sections, state);
  }

  function buildDefaults(sections, context) {
    const defaults = {};
    flattenFields(sections).forEach((field) => {
      if (field.defaultValue !== undefined) {
        defaults[field.key] = field.defaultValue;
        return;
      }

      if (typeof field.read === "function") {
        defaults[field.key] = field.read(context);
        return;
      }

      if (!field.selector) {
        defaults[field.key] = field.layout === "checkbox" ? true : "";
        return;
      }

      const element = queryOne(field.selector);
      if (field.sectionLayout === "checkbox") {
        defaults[field.key] = field.defaultValue !== undefined ? !!field.defaultValue : true;
        return;
      }
      defaults[field.key] = readElementValue(element, field.property);
    });
    return defaults;
  }

  function normalizeSections(sections, state) {
    return sections.map((section, index) => ({
      ...section,
      id: section.id || `section-${index + 1}`,
      collapsed: state.collapsedSections[section.id || `section-${index + 1}`] ?? !!section.collapsed,
      fields: (section.fields || []).map((field) => ({
        ...field,
        sectionLayout: section.layout
      }))
    }));
  }

  function ensureOpenButton(options, buttonContainer) {
    if (options.buttonSelector) {
      const existingButton = queryOne(options.buttonSelector);
      if (existingButton) {
        if (options.buttonLabel) {
          existingButton.textContent = options.buttonLabel;
        }
        if (options.buttonId) {
          existingButton.id = options.buttonId;
        }
        return existingButton;
      }
    }

    const openButton = createElement("button", options.buttonClassName || "ds-button-secondary");
    openButton.type = "button";
    openButton.textContent = options.buttonLabel || "字段配置";
    if (options.buttonId) {
      openButton.id = options.buttonId;
    }
    buttonContainer.appendChild(openButton);
    return openButton;
  }

  function ensureButtonContainer(options) {
    const mountSelector = options.buttonContainerSelector || ".page-header .header-actions";
    let container = queryOne(mountSelector);
    if (container) {
      return container;
    }

    const mountRoot = queryOne(options.buttonMountRootSelector || ".page-header");
    if (!mountRoot) {
      return null;
    }

    container = createElement("div", options.buttonContainerClassName || "header-actions");
    if (options.buttonContainerId) {
      container.id = options.buttonContainerId;
    }
    mountRoot.appendChild(container);
    return container;
  }

  function createDrawerShell(copy) {
    const backdrop = createElement("div", "config-backdrop");
    const drawer = createElement("aside", "config-drawer");
    drawer.setAttribute("aria-hidden", "true");

    const header = createElement("div", "config-header");
    const headerCopy = createElement("div");
    const title = createElement("div", "config-title");
    title.textContent = copy.title;
    const subtitle = createElement("div", "config-subtitle");
    subtitle.textContent = copy.subtitle;
    headerCopy.appendChild(title);
    headerCopy.appendChild(subtitle);
    const closeButton = createElement("button", "icon-button");
    closeButton.type = "button";
    closeButton.textContent = "×";
    header.appendChild(headerCopy);
    header.appendChild(closeButton);

    const layout = createElement("div", "config-layout");
    const nav = createElement("nav", "config-nav");
    nav.setAttribute("aria-label", `${copy.title}分组导航`);
    const form = createElement("div", "config-body");
    layout.appendChild(nav);
    layout.appendChild(form);

    const footer = createElement("div", "config-footer");
    const footerLeft = createElement("div", "header-actions");
    const importButton = createElement("button", "ds-button-secondary");
    importButton.type = "button";
    importButton.textContent = "导入 JSON";
    const exportButton = createElement("button", "ds-button-secondary");
    exportButton.type = "button";
    exportButton.textContent = "导出 JSON";
    const resetButton = createElement("button", "ds-button-secondary");
    resetButton.type = "button";
    resetButton.textContent = "恢复默认";
    footerLeft.appendChild(importButton);
    footerLeft.appendChild(exportButton);
    footerLeft.appendChild(resetButton);

    const footerRight = createElement("div", "header-actions");
    const cancelButton = createElement("button", "ds-button-secondary");
    cancelButton.type = "button";
    cancelButton.textContent = "取消";
    const saveButton = createElement("button", "ds-button-primary");
    saveButton.type = "button";
    saveButton.textContent = "保存并应用";
    footerRight.appendChild(cancelButton);
    footerRight.appendChild(saveButton);

    footer.appendChild(footerLeft);
    footer.appendChild(footerRight);

    const fileInput = createElement("input");
    fileInput.type = "file";
    fileInput.accept = "application/json,.json";
    fileInput.hidden = true;

    drawer.appendChild(header);
    drawer.appendChild(layout);
    drawer.appendChild(footer);
    drawer.appendChild(fileInput);

    global.document.body.appendChild(backdrop);
    global.document.body.appendChild(drawer);

    return {
      backdrop,
      drawer,
      nav,
      form,
      fileInput,
      closeButton,
      cancelButton,
      saveButton,
      importButton,
      exportButton,
      resetButton
    };
  }

  function normalizeImportedValues(payload, defaults) {
    const rawValues = payload && typeof payload === "object" && !Array.isArray(payload)
      ? (payload.values && typeof payload.values === "object" ? payload.values : payload)
      : {};

    return {
      ...defaults,
      ...rawValues
    };
  }

  function init(options = {}) {
    const runtime = getRuntime();
    const state = {
      activeSectionId: "",
      collapsedSections: { ...(options.collapsedSections || {}) },
      values: {},
      draft: {}
    };
    const pageKey = options.pageKey || "page-config-helper";
    const storageKey = options.storageKey || `${pageKey}-page-config-v1`;
    const copy = {
      title: options.title || "字段配置",
      subtitle: options.subtitle || "修改字段名称和按钮文案后，页面会立即展示新的配置结果。"
    };

    const buttonContainer = ensureButtonContainer(options);
    if (!buttonContainer) {
      throw new Error(`PageConfigHelper could not find button mount for ${pageKey}.`);
    }

    const context = {
      window: global,
      document: global.document,
      pageKey,
      queryOne,
      queryAll
    };

    const getSections = () => resolveSections(options.sections || [], state, context);
    const defaults = typeof options.buildDefaults === "function"
      ? options.buildDefaults({
        state,
        context,
        sections: getSections(),
        flattenFields
      })
      : buildDefaults(getSections(), context);
    const saved = typeof options.loadPersisted === "function"
      ? options.loadPersisted({
        storageKey,
        runtime,
        context,
        defaults
      })
      : runtime.loadJson(storageKey);

    state.values = typeof options.normalizeImport === "function"
      ? options.normalizeImport(saved, defaults, context)
      : normalizeImportedValues(saved, defaults);
    state.activeSectionId = options.activeSectionId || getSections()[0]?.id || "";

    const openButton = ensureOpenButton(options, buttonContainer);
    context.openButton = openButton;

    const shell = createDrawerShell(copy);

    function renderPanel() {
      state.draft = { ...state.values };
      const resolvedSections = getSections();
      if (!resolvedSections.some((section) => section.id === state.activeSectionId)) {
        state.activeSectionId = resolvedSections[0]?.id || "";
      }
      runtime.renderSections(shell.form, resolvedSections, state.draft);
      runtime.renderNavigation(shell.nav, resolvedSections, state.activeSectionId);
      runtime.bindSectionInteractions({
        navContainer: shell.nav,
        formContainer: shell.form,
        getCollapsed: (sectionId) => state.collapsedSections[sectionId],
        onCollapsedChange: (sectionId, collapsed) => {
          state.collapsedSections[sectionId] = collapsed;
        },
        onActiveChange: (sectionId) => {
          state.activeSectionId = sectionId;
        }
      });
      runtime.syncActiveSection({
        navContainer: shell.nav,
        formContainer: shell.form,
        onActiveChange: (sectionId) => {
          state.activeSectionId = sectionId;
        }
      });
    }

    function setOpen(isOpen) {
      shell.backdrop.classList.toggle("is-open", isOpen);
      shell.drawer.classList.toggle("is-open", isOpen);
      shell.drawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
      if (isOpen) {
        renderPanel();
        global.requestAnimationFrame(() => {
          const firstInput = shell.form.querySelector(".ds-input, input[type='checkbox']");
          if (firstInput) {
            firstInput.focus();
          }
        });
      } else if (shell.drawer.contains(global.document.activeElement)) {
        openButton.focus();
      }
    }

    function applyValues(values, persist = true) {
      const resolvedSections = getSections();
      state.values = {
        ...defaults,
        ...values
      };

      flattenFields(resolvedSections).forEach((field) => {
        const nextValue = state.values[field.key];
        if (typeof field.apply === "function") {
          field.apply(nextValue, context);
          return;
        }

        if (!field.selector) {
          return;
        }

        queryAll(field.selector).forEach((element) => {
          if (field.sectionLayout === "checkbox") {
            element.style.display = nextValue === false ? "none" : "";
            return;
          }
          setElementValue(element, field.property, nextValue);
        });
      });

      if (persist) {
        if (typeof options.persistValues === "function") {
          options.persistValues(state.values, {
            storageKey,
            runtime,
            context,
            defaults
          });
        } else {
          runtime.saveJson(storageKey, {
            pageKey,
            values: state.values
          });
        }
      }

      if (typeof options.onApply === "function") {
        options.onApply(state.values, context);
      }
    }

    function collectDraftValues() {
      const resolvedSections = getSections();
      const values = typeof options.collectValues === "function"
        ? options.collectValues({
          shell,
          sections: resolvedSections,
          defaults,
          state,
          context,
          runtime
        })
        : runtime.collectValues(shell.form, resolvedSections, defaults);
      return {
        ...defaults,
        ...values
      };
    }

    async function handleImport() {
      try {
        const payload = await runtime.readJsonFile(shell.fileInput.files[0]);
        if (!payload) {
          return;
        }
        const importedValues = typeof options.normalizeImport === "function"
          ? options.normalizeImport(payload, defaults, context)
          : normalizeImportedValues(payload, defaults);
        applyValues(importedValues);
        renderPanel();
        setOpen(false);
        if (typeof options.notify === "function") {
          options.notify("字段配置已导入并应用到当前页面。");
        }
      } catch (error) {
        if (typeof options.notify === "function") {
          options.notify("导入失败，请检查 JSON 格式是否正确。", "warning");
        }
      } finally {
        shell.fileInput.value = "";
      }
    }

    openButton.addEventListener("click", () => setOpen(true));
    [shell.backdrop, shell.closeButton, shell.cancelButton].forEach((element) => {
      element.addEventListener("click", () => setOpen(false));
    });

    shell.saveButton.addEventListener("click", () => {
      applyValues(collectDraftValues());
      setOpen(false);
      if (typeof options.notify === "function") {
        options.notify("字段配置已保存并应用到当前页面。");
      }
    });

    shell.resetButton.addEventListener("click", () => {
      applyValues(defaults);
      renderPanel();
      if (typeof options.notify === "function") {
        options.notify("字段配置已恢复默认。");
      }
    });

    shell.exportButton.addEventListener("click", () => {
      const payload = typeof options.exportPayload === "function"
        ? options.exportPayload(state.values, context)
        : {
          pageKey,
          values: state.values
        };
      runtime.exportJson(options.exportFileName || `${pageKey}.json`, payload);
    });

    shell.importButton.addEventListener("click", () => {
      shell.fileInput.click();
    });
    shell.fileInput.addEventListener("change", handleImport);

    shell.form.addEventListener("scroll", () => {
      runtime.syncActiveSection({
        navContainer: shell.nav,
        formContainer: shell.form,
        onActiveChange: (sectionId) => {
          state.activeSectionId = sectionId;
        }
      });
    });

    global.document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && shell.drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });

    applyValues(state.values, false);

    return {
      open: () => setOpen(true),
      close: () => setOpen(false),
      getValues: () => ({ ...state.values }),
      apply: (values) => applyValues(values)
    };
  }

  global.PageConfigHelper = {
    init
  };
})(window);
