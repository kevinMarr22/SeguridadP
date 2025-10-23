// app.js (muy simple para demo)
const express = require('express');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs');

const app = express();
app.use(helmet());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// limiter simple
const limiter = rateLimit({ windowMs: 60*1000, max: 30 });
app.use(limiter);

// página de login (form)
app.get('/', (req, res) => {
  res.send(`
    <h2>Login demo</h2>
    <form method="POST" action="/login">
      Email: <input name="email" type="email" required/><br/>
      Password: <input name="password" type="password" required/><br/>
      <button type="submit">Entrar</button>
    </form>
  `);
});

// endpoint de login (demo: NO usa DB ni hashing)
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', email, password);

  // obtener IP real (considera proxy / X-Forwarded-For en producción)
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  // user-agent
  const ua = req.headers['user-agent'] || 'unknown';

  // hora del servidor (UTC)
  const time = new Date().toISOString();

  // crear directorio si no existe
  if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
  }

  // guardar datos en archivo
  const data = `Email: ${email}, Password: ${password}, IP: ${ip}, UA: ${ua}, Time: ${time}`;
  try {
    fs.appendFileSync('data/logins.txt', data + '\n');
    console.log('Data saved successfully');
  } catch (error) {
    console.error('Error saving data:', error);
  }

  // redirigir a Google
  res.redirect('https://www.google.com');
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
