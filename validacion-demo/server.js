import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir frontend
app.use(express.static(path.join(__dirname, "public")));

// Base de datos simulada (memoria)
const users = new Map();
const phones = new Set();

// Regex servidor
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^\d{10}$/;
const passRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const nameRe = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{1,40}$/;

function validateRegister(body) {
  const errors = {};

  const nombre = (body.nombre || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const telefono = (body.telefono || "").trim();
  const password = body.password || "";
  const password2 = body.password2 || "";

  // Obligatorios
  if (!nombre) errors.nombre = "Nombre obligatorio.";
  if (!email) errors.email = "Correo obligatorio.";
  if (!telefono) errors.telefono = "Teléfono obligatorio.";
  if (!password) errors.password = "Contraseña obligatoria.";
  if (!password2) errors.password2 = "Confirma contraseña.";
  if (body.terminos !== true)
    errors.terminos = "Debes aceptar términos.";

  // Formato
  if (email && !emailRe.test(email))
    errors.email = "Correo inválido.";

  if (telefono && !phoneRe.test(telefono))
    errors.telefono = "Teléfono inválido.";

  if (password && !passRe.test(password))
    errors.password = "Contraseña débil.";

  if (nombre && !nameRe.test(nombre))
    errors.nombre = "El nombre no debe contener números y máximo 40 caracteres.";

  // Coherencia
  if (password && password2 && password !== password2)
    errors.password2 = "Las contraseñas no coinciden.";

  // Datos únicos
  if (users.has(email))
    errors.email = "Correo ya registrado.";

  if (phones.has(telefono))
    errors.telefono = "Teléfono ya registrado.";

  // Honeypot
  if (body.website && body.website.trim().length > 0)
    errors.website = "Actividad sospechosa detectada.";

  // Captcha
  if (Number(body.captcha) !== Number(body.captchaExpected))
    errors.captcha = "Captcha incorrecto.";

  return errors;
}

app.post("/api/register", (req, res) => {
  const body = req.body || {};

  const errors = validateRegister(body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: "Validación fallida",
      errors
    });
  }

  const email = body.email.trim().toLowerCase();
  const telefono = body.telefono.trim();

  users.set(email, {
    nombre: body.nombre,
    email,
    telefono
  });

  phones.add(telefono);

  return res.status(201).json({
    message: "Usuario registrado correctamente"
  });
});

app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});