import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir frontend
app.use(express.static(path.join(__dirname, "public")));

// Base de datos simulada
const users = new Map();
const phones = new Set();

// Regex servidor
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^\d{10}$/;
const passRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const nameRe = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{1,40}$/;

function validateRegister(body) {
  const errors = {};

  // Obligatorios
  if (!body.nombre || body.nombre.trim().length < 3)
    errors.nombre = "Nombre mínimo 3 caracteres.";

  if (!body.email) errors.email = "Correo obligatorio.";
  if (!body.telefono) errors.telefono = "Teléfono obligatorio.";
  if (!body.password) errors.password = "Contraseña obligatoria.";
  if (!body.password2) errors.password2 = "Confirma contraseña.";
  if (body.terminos !== true)
    errors.terminos = "Debes aceptar términos.";

  // Formato
  if (body.email && !emailRe.test(body.email))
    errors.email = "Correo inválido.";

  if (body.telefono && !phoneRe.test(body.telefono))
    errors.telefono = "Teléfono inválido.";

  if (body.password && !passRe.test(body.password))
    errors.password = "Contraseña débil.";

  if (!nameRe.test(body.nombre))
  errors.nombre = "El nombre no debe contener números y máximo 40 caracteres.";

  // Coherencia
  if (body.password !== body.password2)
    errors.password2 = "Las contraseñas no coinciden.";

  // Datos únicos
  if (users.has(body.email)) errors.email = "Correo ya registrado.";
  if (phones.has(body.telefono))
    errors.telefono = "Teléfono ya registrado.";

  // Honeypot
  if (body.website && body.website.trim().length > 0)
    errors.website = "Actividad sospechosa.";

  // Captcha
  if (body.captcha !== body.captchaExpected)
    errors.captcha = "Captcha incorrecto.";

  return errors;
}

app.post("/api/register", (req, res) => {
  const body = req.body || {};

  body.email = (body.email || "").trim().toLowerCase();
  body.telefono = (body.telefono || "").trim();

  const errors = validateRegister(body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: "Validación fallida",
      errors
    });
  }

  users.set(body.email, {
    nombre: body.nombre,
    email: body.email,
    telefono: body.telefono
  });

  phones.add(body.telefono);

  return res.status(201).json({
    message: "Usuario registrado correctamente"
  });
});

app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});