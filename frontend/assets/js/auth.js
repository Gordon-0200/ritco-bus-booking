function initAuthPage(kind) {
  const form = document.querySelector("[data-auth-form]");
  if (!form) return;
  const roleField = form.querySelector("[name='role']");
  const helper = document.querySelector("[data-auth-helper]");

  const updateHelper = () => {
    if (!helper || kind !== "login") return;
    helper.textContent = roleField?.value === "ADMIN"
      ? "Default admin login: admin@ritco.rw / admin123"
      : "Use the passenger account you created during registration.";
  };

  updateHelper();
  roleField?.addEventListener("change", updateHelper);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector("button");
    const role = form.querySelector("[name='role']")?.value || "PASSENGER";

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Please wait...";

      const user = kind === "register"
        ? await registerUser(form.elements.name.value, form.elements.email.value, form.elements.password.value)
        : await loginUser(form.elements.email.value, form.elements.password.value, role);

      location.href = user.role === "ADMIN" ? "../admin/dashboard.html" : "../passenger/dashboard.html";
    } catch (error) {
      const message = document.querySelector("[data-auth-error]");
      if (message) {
        message.textContent = error.message || "Authentication failed. Check that the backend is running and your account exists.";
      }
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = kind === "register" ? "Register" : "Login";
    }
  });
}
