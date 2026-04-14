(function initPageFeedbackHelper(global) {
  function queryOne(selector, root) {
    return (root || global.document).querySelector(selector);
  }

  function normalizeClassName(className) {
    return String(className || "").trim().replace(/\s+/g, " ");
  }

  function mergeClassNames(baseClassName, extraClassNames) {
    const classNames = new Set(
      `${baseClassName || ""} ${extraClassNames || ""}`.trim().split(/\s+/).filter(Boolean)
    );
    return Array.from(classNames).join(" ");
  }

  function init(options = {}) {
    const element = options.element || queryOne(options.selector || "#pageFeedback", options.root);
    if (!element) {
      throw new Error("PageFeedbackHelper could not find the feedback element.");
    }

    const baseClassName = normalizeClassName(options.baseClassName || element.className);
    const visibleClassName = options.visibleClassName || "is-visible";
    const toneClassNames = {
      warning: options.warningClassName || "is-warning",
      ...(options.toneClassNames || {})
    };
    const defaultAutoHideDuration = Math.max(0, Number(options.autoHideDuration || 0));
    const defaultClearTextOnHide = options.clearTextOnHide !== false;

    const state = {
      timerId: 0
    };

    function clearTimer() {
      global.clearTimeout(state.timerId);
      state.timerId = 0;
    }

    function hide(overrideOptions = {}) {
      clearTimer();
      const shouldClearText = overrideOptions.clearTextOnHide ?? defaultClearTextOnHide;
      if (shouldClearText) {
        element.textContent = "";
      }
      element.className = baseClassName;
    }

    function show(message, tone = "success", overrideOptions = {}) {
      clearTimer();

      const nextMessage = message == null ? "" : String(message);
      if (!nextMessage) {
        hide(overrideOptions);
        return;
      }

      const toneClassName = toneClassNames[tone] || "";
      const extraClassName = mergeClassNames(visibleClassName, mergeClassNames(toneClassName, overrideOptions.extraClassName));
      const autoHideDuration = overrideOptions.autoHideDuration === undefined
        ? defaultAutoHideDuration
        : Math.max(0, Number(overrideOptions.autoHideDuration || 0));

      element.textContent = nextMessage;
      element.className = mergeClassNames(baseClassName, extraClassName);

      if (autoHideDuration > 0) {
        state.timerId = global.setTimeout(() => {
          hide(overrideOptions);
        }, autoHideDuration);
      }
    }

    return {
      element,
      hide,
      show,
      showWarning(message, overrideOptions) {
        show(message, "warning", overrideOptions);
      }
    };
  }

  global.PageFeedbackHelper = {
    init
  };
})(window);
