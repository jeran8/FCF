// /public/js/auth-ui.js
document.addEventListener("DOMContentLoaded", () => {
  const loginLi = document.getElementById("loginLi");
  const loginBtn = document.getElementById("loginBtn");
  const accountLi = document.getElementById("accountLi");
  const accountChip = document.getElementById("accountChip");
  const accountName = document.getElementById("accountName");
  const accountMenu = document.getElementById("accountMenu");
  const logoutBtn = document.getElementById("logoutBtn");

  const loginModal = document.getElementById("loginModal");
  const closeLogin = document.getElementById("closeLogin");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginMsg = document.getElementById("loginMsg");

  const show = (el) => el && el.classList.remove("hidden");
  const hide = (el) => el && el.classList.add("hidden");
  const toggle = (el) => el && el.classList.toggle("hidden");

  function displayName(u) {
    return (u && (u.name || (u.email && u.email.split("@")[0]))) || "Account";
  }

  async function getMe() {
    try {
      const r = await fetch("/api/me", { credentials: "same-origin" });
      const j = await r.json();
      return j.ok ? j.user : null;
    } catch {
      return null;
    }
  }

  function renderLoggedOut() {
    show(loginLi);
    hide(accountLi);
  }

  function renderLoggedIn(user) {
    if (accountName) accountName.textContent = displayName(user);
    hide(loginLi);
    show(accountLi);
  }

  // Login modal open/close
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      loginMsg.textContent = "";
      loginEmail.value = "";
      loginPassword.value = "";
      loginModal.classList.remove("hidden");
      loginModal.classList.add("flex");
      loginEmail.focus();
    });
  }
  if (closeLogin && loginModal) {
    const close = () => {
      loginModal.classList.add("hidden");
      loginModal.classList.remove("flex");
    };
    closeLogin.addEventListener("click", close);
    loginModal.addEventListener("click", (e) => {
      if (e.target === loginModal) close();
    });
  }

  // Handle login submit
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginMsg.textContent = "Signing in…";
      loginMsg.className = "text-sm text-center mt-2 text-gray-300";
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: loginEmail.value.trim(),
            password: loginPassword.value,
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          loginMsg.textContent = "Welcome!";
          loginMsg.className = "text-sm text-center mt-2 text-green-400";
          setTimeout(async () => {
            loginModal.classList.add("hidden");
            loginModal.classList.remove("flex");
            const u = await getMe();
            u ? renderLoggedIn(u) : renderLoggedOut();
          }, 300);
        } else {
          loginMsg.textContent = data.message || "Login failed.";
          loginMsg.className = "text-sm text-center mt-2 text-amber-300";
        }
      } catch (err) {
        loginMsg.textContent = "Network error. Try again.";
        loginMsg.className = "text-sm text-center mt-2 text-red-400";
      }
    });
  }

  // Account dropdown + logout
  if (accountChip && accountMenu) {
    accountChip.addEventListener("click", () => toggle(accountMenu));
    document.addEventListener("click", (e) => {
      if (!accountLi.contains(e.target)) accountMenu.classList.add("hidden");
    });
  }
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetch("/api/logout", { method: "POST" });
      } finally {
        renderLoggedOut();
      }
    });
  }

  // Initial render
  getMe().then((u) => (u ? renderLoggedIn(u) : renderLoggedOut()));
});
