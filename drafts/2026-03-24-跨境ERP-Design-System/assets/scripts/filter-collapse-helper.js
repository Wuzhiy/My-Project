(function initFilterCollapseHelper(global) {
  function queryOne(selector, root) {
    return (root || global.document).querySelector(selector);
  }

  function queryAll(selector, root) {
    return Array.from((root || global.document).querySelectorAll(selector));
  }

  function rafThrottle(callback) {
    let frameId = 0;
    return function throttledCallback() {
      if (frameId) {
        return;
      }
      frameId = global.requestAnimationFrame(() => {
        frameId = 0;
        callback();
      });
    };
  }

  function isElementVisible(element) {
    if (!element) {
      return false;
    }

    const style = global.getComputedStyle(element);
    return !element.hidden && style.display !== "none" && style.visibility !== "hidden";
  }

  function getRowMetrics(grid, itemSelector) {
    const gridRect = grid.getBoundingClientRect();
    const rows = [];

    queryAll(itemSelector, grid).forEach((item) => {
      if (!isElementVisible(item)) {
        return;
      }

      const rect = item.getBoundingClientRect();
      if (!rect.width && !rect.height) {
        return;
      }

      const top = Math.round(rect.top - gridRect.top);
      const bottom = Math.round(rect.bottom - gridRect.top);
      const existingRow = rows.find((row) => Math.abs(row.top - top) <= 4);

      if (existingRow) {
        existingRow.top = Math.min(existingRow.top, top);
        existingRow.bottom = Math.max(existingRow.bottom, bottom);
        return;
      }

      rows.push({ top, bottom });
    });

    return rows.sort((left, right) => left.top - right.top);
  }

  function init(options = {}) {
    const root = queryOne(options.rootSelector || ".filter-card");
    const grid = queryOne(options.gridSelector || ".filter-grid", root);
    const toggle = queryOne(options.toggleSelector, root || global.document);

    if (!root || !grid || !toggle) {
      throw new Error("FilterCollapseHelper could not find root, grid, or toggle element.");
    }

    const itemSelector = options.itemSelector || ".field";
    const collapsedRows = Math.max(1, Number(options.collapsedRows || 1));
    const minRowsToEnable = Math.max(collapsedRows + 1, Number(options.minRowsToEnable || 3));
    const state = {
      expanded: !!options.defaultExpanded,
      enabled: false
    };

    grid.style.transition = options.transition || "max-height 180ms ease";

    function setExpanded(nextExpanded) {
      state.expanded = !!nextExpanded;
      if (state.expanded) {
        if (typeof options.onExpand === "function") {
          options.onExpand();
        }
      } else if (typeof options.onCollapse === "function") {
        options.onCollapse();
      }

      global.requestAnimationFrame(refresh);
    }

    function refresh() {
      const rows = getRowMetrics(grid, itemSelector);
      const shouldEnable = !!options.alwaysEnable || rows.length >= minRowsToEnable;

      if (!shouldEnable) {
        state.enabled = false;
        toggle.hidden = true;
        toggle.setAttribute("aria-expanded", "true");
        root.classList.remove("is-filter-collapsed", "is-filter-expandable");
        grid.style.maxHeight = "";
        grid.style.overflow = "";
        return;
      }

      state.enabled = true;
      toggle.hidden = false;
      root.classList.add("is-filter-expandable");

      if (state.expanded) {
        grid.style.maxHeight = "";
        grid.style.overflow = "";
        root.classList.remove("is-filter-collapsed");
        toggle.textContent = options.expandedLabel || "收起筛选";
        toggle.setAttribute("aria-expanded", "true");
        return;
      }

      const collapseTarget = rows[Math.min(collapsedRows - 1, rows.length - 1)];
      const maxHeight = Math.max(collapseTarget ? collapseTarget.bottom + 1 : 0, 0);

      grid.style.maxHeight = `${maxHeight}px`;
      grid.style.overflow = "hidden";
      root.classList.add("is-filter-collapsed");
      toggle.textContent = options.collapsedLabel || "展开更多筛选";
      toggle.setAttribute("aria-expanded", "false");
    }

    const refreshOnResize = rafThrottle(refresh);
    let resizeObserver = null;

    toggle.addEventListener("click", () => {
      setExpanded(!state.expanded);
    });

    global.addEventListener("resize", refreshOnResize);
    if (typeof global.ResizeObserver === "function") {
      resizeObserver = new global.ResizeObserver(refreshOnResize);
      resizeObserver.observe(grid);
    }

    if (state.expanded) {
      if (typeof options.onExpand === "function") {
        options.onExpand();
      }
    } else if (typeof options.onCollapse === "function") {
      options.onCollapse();
    }

    global.requestAnimationFrame(refresh);

    return {
      refresh,
      expand: () => setExpanded(true),
      collapse: () => setExpanded(false),
      destroy() {
        global.removeEventListener("resize", refreshOnResize);
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
      }
    };
  }

  global.FilterCollapseHelper = {
    init
  };
})(window);
