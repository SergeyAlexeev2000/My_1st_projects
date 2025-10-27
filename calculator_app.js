(() => {
  const exprEl = document.getElementById('expr');
  const resultEl = document.getElementById('result');
  const keysEl = document.getElementById('keys');

  let expression = "0";
  let justEvaluated = false;

  function updateDisplays(valuePreview = null) {
    exprEl.textContent = expression || "0";
    if (valuePreview !== null) {
      resultEl.textContent = valuePreview;
      return;
    }
    try {
      const val = safeEval(expression);
      if (Number.isFinite(val)) resultEl.textContent = formatNum(val);
    } catch {
      // keep last result, no change
    }
  }

  function formatNum(n) {
    const abs = Math.abs(n);
    if (abs !== 0 && (abs < 1e-6 || abs >= 1e12)) return n.toExponential(8);
    return String(Number(n.toPrecision(12)));
  }

  // Very small sanitizer + evaluator using Function
  function safeEval(str) {
    // Map unicode operators to JS
    let js = str
      .replace(/÷/g, "/")
      .replace(/×/g, "*")
      .replace(/−/g, "-");

    // Only allow digits, ops, whitespace, parentheses, and dots
    if (!/^[0-9+\-*/().\s]+$/.test(js)) {
      throw new Error("Invalid characters");
    }

    // Basic guard against malformed endings
    if (/[+\-*/.]$/.test(js)) js = js.slice(0, -1);

    // Evaluate
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${js});`);
    const out = fn();
    if (!Number.isFinite(out)) throw new Error("Math error");
    return out;
  }

  function insert(token) {
    if (justEvaluated && /[0-9.(]/.test(token)) {
      expression = "";
      justEvaluated = false;
    }

    if (expression === "0") {
      if (/[0-9.]/.test(token)) expression = token === "0" ? "0" : token;
      else expression += token;
    } else {
      expression += token;
    }

    // Collapse duplicated trailing operators like ++, **, etc.
    expression = expression.replace(/([+\-*/]){2,}$/,(m)=>m.slice(-1));
    // Prevent double dot in a number (lightweight)
    expression = expression.replace(/(\d*\.\d*)\./, "$1");

    updateDisplays();
  }

  function handleOperator(op) {
    if (justEvaluated) {
      justEvaluated = false;
    }
    // replace trailing operator
    if (/[+\-*/]$/.test(expression)) expression = expression.slice(0, -1);
    if (expression === "") expression = "0";
    expression += op;
    updateDisplays();
  }

  function backspace() {
    if (justEvaluated) { justEvaluated = false; }
    expression = expression.slice(0, -1) || "0";
    updateDisplays();
  }

  function clearAll() {
    expression = "0";
    justEvaluated = false;
    updateDisplays("0");
  }

  function equals() {
    try {
      const val = safeEval(expression);
      const formatted = formatNum(val);
      resultEl.textContent = formatted;
      expression = formatted; // chainable
      justEvaluated = true;
    } catch (e) {
      resultEl.textContent = "Error";
      justEvaluated = false;
    }
  }

  // Clicks
  keysEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const k = btn.dataset.key;
    if (!k) return;

    switch (k) {
      case "AC": return clearAll();
      case "BACK": return backspace();
      case "=": return equals();
      case "+": case "−": case "×": case "÷": return handleOperator(k);
      case "(": case ")": case ".": return insert(k);
      default:
        // numbers
        if (/^\d$/.test(k)) return insert(k);
    }
  });

  // Keyboard
  window.addEventListener("keydown", (e) => {
    const k = e.key;

    if (/^\d$/.test(k)) return insert(k);
    if (k === ".") return insert(".");
    if (["+", "-", "*", "/"].includes(k)) return handleOperator(k);
    if (k === "(" || k === ")") return insert(k);
    if (k === "Enter" || k === "=") return equals();
    if (k === "Backspace") return backspace();
    if (k === "Escape") return clearAll();
  });

  updateDisplays();
})();
