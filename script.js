(() => {
  const outputEl = document.getElementById('output');
  const previewEl = document.getElementById('preview');
  const keys = document.getElementById('keys');
  
  let exprJS = '';
  let display = '0';
  let lastInput = 'start';

  function updateScreen() {
    previewEl.textContent = buildPreview();
    outputEl.textContent = display;
  }

  function buildPreview() {
    const pretty = exprJS.replace(/\*/g, '×').replace(/\//g, '÷');
    if (lastInput === 'number') {
      return (pretty || '') + display;
    }
    return pretty;
  }

  function roundResult(n) {
    if (!Number.isFinite(n)) return n;
    if (Math.abs(n) < 1e12 && Math.abs(n) > 1e-12) {
      return Math.round((n + Number.EPSILON) * 1e12) / 1e12;
    }
    return n;
  }

  function sanitizeAndEval(expr) {
    if (!/^[0-9+\-*/().\s]*$/.test(expr)) {
      throw new Error('Invalid characters');
    }
    const result = Function(`"use strict"; return (${expr})`)();
    if (!Number.isFinite(result)) throw new Error('Math error');
    return result;
  }

  function clearAll() {
    exprJS = '';
    display = '0';
    lastInput = 'start';
    updateScreen();
  }

  function backspace() {
    if (lastInput === 'number') {
      if (display.length > 1) {
        display = display.slice(0, -1);
      } else {
        display = '0';
        lastInput = 'start';
      }
    } else if (lastInput === 'operator') {
      if (exprJS.length) exprJS = exprJS.slice(0, -1);
      display = '0';
      lastInput = exprJS ? 'number' : 'start';
    } else {
      display = '0';
      lastInput = 'start';
    }
    updateScreen();
  }

  function togglePlusMinus() {
    if (lastInput === 'operator' || lastInput === 'start') return;
    if (display === '0') return;
    display = display.startsWith('-') ? display.slice(1) : '-' + display;
    lastInput = 'number';
    updateScreen();
  }

  function applyPercent() {
    if (lastInput !== 'number') return;
    const num = parseFloat(display);
    if (!Number.isFinite(num)) return;
    display = String(roundResult(num / 100));
    lastInput = 'number';
    updateScreen();
  }

  function pressNumber(digit) {
    if (lastInput === 'equals') {
      exprJS = '';
      display = digit;
      lastInput = 'number';
      updateScreen();
      return;
    }

    if (lastInput === 'operator' || display === '0') {
      display = digit;
    } else {
      display = display + digit;
    }
    lastInput = 'number';
    updateScreen();
  }

  function pressDot() {
    if (lastInput === 'equals') {
      exprJS = '';
      display = '0.';
      lastInput = 'number';
      updateScreen();
      return;
    }
    if (!display.includes('.')) {
      if (lastInput === 'operator') display = '0.';
      else display += '.';
      lastInput = 'number';
      updateScreen();
    }
  }

  function pressOperator(opSymbol) {
    const map = { '+': '+', '-': '-', '×': '*', '÷': '/', '*': '*', '/': '/' };
    const jsOp = map[opSymbol] ?? opSymbol;

    if (lastInput === 'start') {
      if (jsOp === '-') {
        display = '-';
        lastInput = 'number';
        updateScreen();
      }
      return;
    }

    if (lastInput === 'operator') {
      exprJS = exprJS.slice(0, -1) + jsOp;
    } else if (lastInput === 'number') {
      exprJS = exprJS + display + jsOp;
    } else if (lastInput === 'equals') {
      exprJS = display + jsOp;
    }

    display = opSymbol;
    lastInput = 'operator';
    updateScreen();
  }

  function evaluate() {
    try {
      let toEval = exprJS;
      if (lastInput === 'number') {
        toEval = exprJS + display;
      } else if (lastInput === 'operator') {
        toEval = exprJS.slice(0, -1);
      } else if (lastInput === 'equals') {
        toEval = display;
      }

      if (!toEval || toEval.trim() === '') return;

      const result = sanitizeAndEval(toEval);
      display = String(roundResult(result));
      exprJS = '';
      lastInput = 'equals';
      updateScreen();
    } catch (err) {
      display = 'Error';
      exprJS = '';
      lastInput = 'start';
      updateScreen();
    }
  }
  
  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const val = btn.dataset.value;
    const act = btn.dataset.action;

    if (val) {
      if ('0123456789'.includes(val)) pressNumber(val);
      else if (val === '.') pressDot();
      else pressOperator(val);
      return;
    }

    if (act) {
      if (act === 'clear') clearAll();
      else if (act === 'backspace') backspace();
      else if (act === 'plusminus') togglePlusMinus();
      else if (act === 'percent') applyPercent();
      else if (act === 'equals') evaluate();
    }
  });
  
  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') { pressNumber(e.key); e.preventDefault(); return; }
    if (e.key === '.' || e.key === ',') { pressDot(); e.preventDefault(); return; }
    if (e.key === 'Enter' || e.key === '=') { evaluate(); e.preventDefault(); return; }
    if (e.key === 'Backspace') { backspace(); e.preventDefault(); return; }
    if (e.key === 'Escape') { clearAll(); e.preventDefault(); return; }
    
    if (e.key === '+') { pressOperator('+'); e.preventDefault(); return; }
    if (e.key === '-') { pressOperator('-'); e.preventDefault(); return; }
    if (e.key === '*') { pressOperator('×'); e.preventDefault(); return; }
    if (e.key === '/') { pressOperator('÷'); e.preventDefault(); return; }
  });
  
  clearAll();
})();