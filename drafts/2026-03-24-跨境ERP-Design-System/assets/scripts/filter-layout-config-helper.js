(function initFilterLayoutConfigHelper(global) {
  function queryOne(selector, root) {
    return (root || global.document).querySelector(selector);
  }

  function clampInteger(value, options = {}) {
    const min = Number(options.min ?? 1);
    const max = Number(options.max ?? 12);
    const fallback = Number(options.fallback ?? min);
    const parsed = Number.parseInt(value, 10);

    if (!Number.isFinite(parsed)) {
      return fallback;
    }

    return Math.min(max, Math.max(min, parsed));
  }

  function readCssVar(element, propertyName) {
    if (!element) {
      return "";
    }

    const inlineValue = element.style.getPropertyValue(propertyName).trim();
    if (inlineValue) {
      return inlineValue;
    }

    return global.getComputedStyle(element).getPropertyValue(propertyName).trim();
  }

  function getFieldElement(fieldConfig) {
    return queryOne(fieldConfig.selector);
  }

  function inferFieldSpan(fieldConfig) {
    const element = getFieldElement(fieldConfig);
    if (!element) {
      return clampInteger(fieldConfig.defaultSpan, { min: 1, max: 4, fallback: 1 });
    }

    const cssVarValue = readCssVar(element, "--field-span");
    if (cssVarValue) {
      return clampInteger(cssVarValue, { min: 1, max: 4, fallback: fieldConfig.defaultSpan || 1 });
    }

    const matchedClass = Array.from(element.classList).find((className) => /^is-span-\d+$/.test(className));
    if (matchedClass) {
      return clampInteger(matchedClass.replace("is-span-", ""), { min: 1, max: 4, fallback: fieldConfig.defaultSpan || 1 });
    }

    return clampInteger(fieldConfig.defaultSpan, { min: 1, max: 4, fallback: 1 });
  }

  function create(options = {}) {
    const grid = queryOne(options.gridSelector || ".filter-grid", options.root);
    if (!grid) {
      throw new Error("FilterLayoutConfigHelper could not find the filter grid.");
    }

    const fieldConfigs = (options.fields || []).map((field) => ({
      ...field,
      selector: field.selector || `[data-filter-field="${field.key}"]`,
      defaultSpan: clampInteger(field.defaultSpan, { min: 1, max: 4, fallback: 1 })
    }));

    let frameId = 0;
    function scheduleLayoutChange() {
      if (frameId || typeof options.onLayoutChange !== "function") {
        return;
      }
      frameId = global.requestAnimationFrame(() => {
        frameId = 0;
        options.onLayoutChange();
      });
    }

    function readColumnValue(propertyName, fallback) {
      return clampInteger(readCssVar(grid, propertyName), {
        min: 1,
        max: 12,
        fallback
      });
    }

    function createColumnField(key, label, propertyName, fallback) {
      return {
        key,
        label,
        inputType: "number",
        apply(value) {
          grid.style.setProperty(propertyName, String(clampInteger(value, {
            min: 1,
            max: 12,
            fallback
          })));
          scheduleLayoutChange();
        },
        read() {
          return readColumnValue(propertyName, fallback);
        }
      };
    }

    function createSpanField(fieldConfig) {
      const maxSpan = Number(fieldConfig.maxSpan || options.maxSpan || 4);
      return {
        key: `filterLayout__span__${fieldConfig.key}`,
        label: `${fieldConfig.label}占列数`,
        inputType: "number",
        apply(value) {
          const element = getFieldElement(fieldConfig);
          if (!element) {
            return;
          }
          element.style.setProperty("--field-span", String(clampInteger(value, {
            min: 1,
            max: maxSpan,
            fallback: fieldConfig.defaultSpan
          })));
          scheduleLayoutChange();
        },
        read() {
          return inferFieldSpan(fieldConfig);
        }
      };
    }

    const layoutFields = [
      createColumnField("filterLayout__columns", "桌面端每行字段数", "--filter-columns", 6),
      createColumnField("filterLayout__columnsMd", "中等宽度每行字段数", "--filter-columns-md", 3)
    ];

    if (options.includeMobileColumns) {
      layoutFields.push(
        createColumnField("filterLayout__columnsSm", "窄屏每行字段数", "--filter-columns-sm", 1)
      );
    }

    const spanFields = fieldConfigs.map(createSpanField);

    const sections = [
      {
        id: options.layoutSectionId || "filter-layout-grid",
        title: options.layoutSectionTitle || "筛选布局",
        description: options.layoutSectionDescription || "控制每行显示几个筛选项。",
        fields: layoutFields
      }
    ];

    if (spanFields.length) {
      sections.push({
        id: options.spanSectionId || "filter-layout-fields",
        title: options.spanSectionTitle || "筛选字段宽度",
        description: options.spanSectionDescription || "控制单个筛选字段占几列。",
        fields: spanFields
      });
    }

    function getDefaultValues() {
      const values = {};
      sections.forEach((section) => {
        section.fields.forEach((field) => {
          values[field.key] = typeof field.read === "function" ? field.read() : "";
        });
      });
      return values;
    }

    function getValuesFromPayload(payload) {
      const source = payload && typeof payload === "object" && !Array.isArray(payload)
        ? (payload.filterLayout && typeof payload.filterLayout === "object" ? payload.filterLayout : {})
        : {};
      const columnSource = source.columns && typeof source.columns === "object" ? source.columns : {};
      const spanSource = source.spans && typeof source.spans === "object" ? source.spans : {};
      const defaults = getDefaultValues();

      return {
        ...defaults,
        filterLayout__columns: clampInteger(columnSource.desktop, { min: 1, max: 12, fallback: defaults.filterLayout__columns }),
        filterLayout__columnsMd: clampInteger(columnSource.tablet, { min: 1, max: 12, fallback: defaults.filterLayout__columnsMd }),
        filterLayout__columnsSm: clampInteger(columnSource.mobile, { min: 1, max: 12, fallback: defaults.filterLayout__columnsSm || 1 }),
        ...fieldConfigs.reduce((result, fieldConfig) => {
          result[`filterLayout__span__${fieldConfig.key}`] = clampInteger(spanSource[fieldConfig.key], {
            min: 1,
            max: Number(fieldConfig.maxSpan || options.maxSpan || 4),
            fallback: defaults[`filterLayout__span__${fieldConfig.key}`]
          });
          return result;
        }, {})
      };
    }

    function buildPayload(values) {
      const defaults = getDefaultValues();
      return {
        columns: {
          desktop: clampInteger(values.filterLayout__columns, { min: 1, max: 12, fallback: defaults.filterLayout__columns }),
          tablet: clampInteger(values.filterLayout__columnsMd, { min: 1, max: 12, fallback: defaults.filterLayout__columnsMd }),
          mobile: clampInteger(values.filterLayout__columnsSm, { min: 1, max: 12, fallback: defaults.filterLayout__columnsSm || 1 })
        },
        spans: fieldConfigs.reduce((result, fieldConfig) => {
          result[fieldConfig.key] = clampInteger(values[`filterLayout__span__${fieldConfig.key}`], {
            min: 1,
            max: Number(fieldConfig.maxSpan || options.maxSpan || 4),
            fallback: defaults[`filterLayout__span__${fieldConfig.key}`]
          });
          return result;
        }, {})
      };
    }

    function applyValues(values) {
      sections.forEach((section) => {
        section.fields.forEach((field) => {
          if (typeof field.apply === "function") {
            field.apply(values[field.key]);
          }
        });
      });
    }

    return {
      sections,
      getDefaultValues,
      getValuesFromPayload,
      buildPayload,
      applyValues
    };
  }

  global.FilterLayoutConfigHelper = {
    create
  };
})(window);
