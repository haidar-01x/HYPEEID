(() => {
  "use strict";

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function newCaptcha() {
    const a = randInt(2, 9);
    const b = randInt(1, 9);
    const add = Math.random() < 0.65;
    return {
      text: add ? `${a} + ${b} = ?` : `${a} × ${b} = ?`,
      answer: add ? (a + b) : (a * b),
    };
  }

  function init(form) {
    const qEl = form.querySelector("[data-captcha-q]");
    const aEl = form.querySelector("[data-captcha-a]");
    const msgEl = form.querySelector("[data-captcha-msg]");
    const submitBtn = form.querySelector("[data-submit]");
    const refreshBtn = form.querySelector("[data-captcha-refresh]");

    if (!qEl || !aEl || !submitBtn) {
      console.warn("Captcha init failed. Missing elements:", { qEl, aEl, submitBtn });
      return;
    }

    let current = newCaptcha();
    qEl.textContent = current.text;

    // Start disabled
    submitBtn.disabled = true;

    function setMsg(text, ok) {
      if (!msgEl) return;
      msgEl.textContent = text || "";
      msgEl.className = ok ? "mt-2 text-sm text-green-600" : "mt-2 text-sm text-red-600";
    }

    aEl.addEventListener("input", () => {
      const raw = String(aEl.value || "").trim();
      const val = Number(raw);

      if (!raw || !Number.isFinite(val)) {
        submitBtn.disabled = true;
        setMsg(raw ? "Please enter a number." : "", false);
        return;
      }

      if (val === current.answer) {
        submitBtn.disabled = false;
        setMsg("✅ Correct. You can submit now.", true);
      } else {
        submitBtn.disabled = true;
        setMsg("❌ Not correct yet.", false);
      }
    });

    if (refreshBtn) {
      refreshBtn.addEventListener("click", (e) => {
        e.preventDefault();
        current = newCaptcha();
        qEl.textContent = current.text;
        aEl.value = "";
        submitBtn.disabled = true;
        setMsg("", false);
      });
    }

    console.log("Captcha ready:", current.text); // Debug
  }

  function boot() {
    const forms = document.querySelectorAll("form.js-registration-form[data-captcha='true']");
    console.log("Found forms:", forms.length); // Debug
    forms.forEach(init);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
