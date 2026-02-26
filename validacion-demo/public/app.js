const form = document.getElementById("formRegistro");
const statusEl = document.getElementById("status");

let a = 0, b = 0;

function generarCaptcha() {
  a = Math.floor(Math.random() * 9) + 1;
  b = Math.floor(Math.random() * 9) + 1;
  document.getElementById("captchaPregunta").textContent = `Verificación: ${a} + ${b} = ?`;
}
generarCaptcha();

function showError(name, msg) {
  const el = document.querySelector(`[data-error-for="${name}"]`);
  if (el) el.textContent = msg;
}

function clearErrors() {
  document.querySelectorAll(".error").forEach(e => e.textContent = "");
}

function customMessage(input) {
  if (input.validity.valueMissing)
    return "Este campo es obligatorio.";

  if (input.name === "nombre" && input.validity.patternMismatch)
    return "El nombre no debe contener números ni símbolos.";

  if (input.name === "email" && input.validity.typeMismatch)
    return "El correo no cumple el formato ejemplo@dominio.com";

  if (input.name === "telefono" && input.validity.patternMismatch)
    return "El teléfono debe tener exactamente 10 dígitos.";

  if (input.name === "password" && input.validity.patternMismatch)
    return "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.";

  return "Campo inválido.";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErrors();
  statusEl.textContent = "";

  const inputs = form.querySelectorAll("input");
  let valid = true;

  inputs.forEach(input => {
    if (input.name === "website") return;
    if (!input.checkValidity()) {
      valid = false;
      showError(input.name, customMessage(input));
    }
  });

  const password = document.getElementById("password").value;
  const password2 = document.getElementById("password2").value;

  if (password !== password2) {
    valid = false;
    showError("password2", "Las contraseñas no coinciden.");
  }

  const captcha = Number(document.getElementById("captcha").value);
  if (captcha !== a + b) {
    valid = false;
    showError("captcha", "Respuesta incorrecta.");
    generarCaptcha();
  }

  if (!valid) {
    statusEl.textContent = "Revisa los campos marcados.";
    return;
  }

  statusEl.textContent = "Cuenta creada correctamente.";
  form.reset();
  generarCaptcha();
});

/* ===== Toggle independiente ===== */
document.querySelectorAll(".toggle-password").forEach(toggle => {
  toggle.addEventListener("click", function () {
    const targetId = this.getAttribute("data-target");
    const input = document.getElementById(targetId);

    input.type = input.type === "password" ? "text" : "password";
  });
});