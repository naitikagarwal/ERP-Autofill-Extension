// content.js — Save + Autofill ONLY (NO submit, NO auto-login)
(() => {
  function nativeSet(el, value) {
    const proto = Object.getPrototypeOf(el);
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) desc.set.call(el, value);
    else el.value = value;

    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function showToast(text) {
    let t = document.getElementById("erp-autofill-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "erp-autofill-toast";
      Object.assign(t.style, {
        position: "fixed",
        bottom: "90px",
        right: "16px",
        zIndex: 999999,
        background: "rgba(0,0,0,0.85)",
        color: "white",
        padding: "8px 12px",
        borderRadius: "6px",
        fontSize: "13px",
        fontFamily: "Arial"
      });
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.style.opacity = "1";
    setTimeout(() => (t.style.opacity = "0"), 1800);
  }

  function injectSaveButton() {
    if (document.getElementById("erp-save-btn")) return;

    const btn = document.createElement("button");
    btn.id = "erp-save-btn";
    btn.textContent = "Save ERP creds";

    Object.assign(btn.style, {
      position: "fixed",
      bottom: "18px",
      right: "16px",
      zIndex: 999999,
      padding: "10px 14px",
      borderRadius: "8px",
      border: "none",
      background: "#0b5fff",
      color: "#fff",
      fontSize: "14px",
      cursor: "pointer",
      boxShadow: "0 6px 18px rgba(0,0,0,0.25)"
    });

    btn.onclick = () => {
      const user = document.querySelector("#user_id")?.value || "";
      const pass = document.querySelector("#password")?.value || "";
      const sec  = document.querySelector("#answer")?.value || "";

      if (!user || !pass) {
        showToast("Enter ID & password first");
        return;
      }

      chrome.storage.sync.set(
        { userid: user, password: pass, security: sec || "" },
        () => showToast("Credentials saved ✅")
      );
    };

    document.body.appendChild(btn);
  }

  function autofillFromStorage() {
    chrome.storage.sync.get(
      ["userid", "password", "security"],
      (data) => {
        const user = document.querySelector("#user_id");
        const pass = document.querySelector("#password");
        const sec  = document.querySelector("#answer");

        if (user && data.userid && !user.value)
          nativeSet(user, data.userid);

        if (pass && data.password && !pass.value)
          nativeSet(pass, data.password);

        if (sec && data.security && !sec.value)
          nativeSet(sec, data.security);
      }
    );
  }

  // Wait until ERP inputs appear
  let tries = 0;
  const interval = setInterval(() => {
    const user = document.querySelector("#user_id");
    const pass = document.querySelector("#password");

    if (user && pass) {
      injectSaveButton();
      autofillFromStorage();
    }

    tries++;
    if (tries > 40) clearInterval(interval);
  }, 300);
})();
