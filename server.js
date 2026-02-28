
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');
const app = express();
const port = process.env.PORT || 1988;
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const ua = require('universal-analytics');
const visitor = ua('G-EBRK010M3G'); // înlocuiește cu Tracking ID-ul tău
const redirects = require('./redirects.json');
const axios = require('axios');
const flash = require('connect-flash');
const useragent = require('useragent');
//const fetch = require('node-fetch');


// Setează EJS ca motor de șabloane
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views')); // Asigură-te că fișierul login.ejs este în folderul "views"

// Middleware pentru sesiuni
app.use(session({
  secret: 'secretKey',
  resave: false,
  saveUninitialized: false,
}));

// Middleware pentru flash messages
app.use(flash());

// Middleware pentru Passport
app.use(passport.initialize());
app.use(passport.session());

// Middleware-uri necesare
app.use(express.static('public'));
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// Middleware pentru mesaje flash
app.use((req, res, next) => {
  res.locals.successMessage = req.flash('success');
  res.locals.errorMessage = req.flash('error');
  next();
});

// Middleware pentru a face mesajele flash disponibile în toate șabloanele
app.use((req, res, next) => {
  res.locals.messages = req.flash();
  next();
});

// Inițializăm lowdb cu fișierul redirects.json
const adapter = new FileSync('redirects.json');
const db = low(adapter);

// Setăm valorile inițiale (dacă nu există deja)
db.defaults({ redirects: {} }).write();


// Ruta principală - trimite pagina HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Middleware pentru validarea corpului cererii
function validateRedirectRequest(req, res, next) {
  const { route, url } = req.body;
  
  if (!route || !url) {
    return res.status(400).json({ message: 'Parametrii "route" și "url" sunt necesari.' });
  }
  
  next();
}

// Endpoint pentru a obține toate redirecționările
app.get('/redirects', (req, res) => {
  const redirects = db.get('redirects').value();
  res.json(redirects);
});

// Endpoint pentru a adăuga noi redirecționări
app.post('/add-redirect', validateRedirectRequest, (req, res) => {
  console.log("Date primite:", req.body); // Verifică structura datelor primite
  const { redirectName, route, url, password, expirationDate, accessLimit } = req.body;
  const createdAt = new Date().toISOString();

  // Verificăm dacă ruta există deja
  if (db.has(`redirects.${route}`).value()) {
    return res.status(400).json({ message: 'Ruta există deja.' });
  }

  // Setăm valoarea default pentru redirectName dacă nu este specificat
  const redirectNameValue = redirectName || "Fără nume";

  // Adăugăm redirecționarea cu limitarea accesărilor
  db.set(`redirects.${route}`, {
    redirectName: redirectNameValue,
    url,
    password,
    expirationDate,
    accessLimit: accessLimit || null, // setăm limita de accesare dacă există
    visits: 0,
    createdAt
  }).write();

  res.json({ message: 'Redirecționare adăugată cu succes.' });
});


// Endpoint pentru a șterge o redirecționare
app.delete('/delete-redirect/:route', (req, res) => {
  const { route } = req.params;
  
  if (!db.has(`redirects.${route}`).value()) {
    return res.status(404).json({ message: `Redirecționarea pentru ruta ${route} nu a fost găsită.` });
  }

  db.unset(`redirects.${route}`).write();
  res.json({ message: `Redirecționarea pentru ruta ${route} a fost ștearsă.` });
});


// Editare redirectionari
app.post('/edit-redirect', (req, res) => {
  const { newRedirectName, route, newUrl, newPassword, newExpirationDate, newAccessLimit } = req.body;
  
  // Verifică dacă redirecționarea există în baza de date
  const redirect = db.get(`redirects.${route}`).value();
  if (!redirect) {
    return res.status(404).json({ message: 'Redirecționarea nu a fost găsită.' });
  }

  // Actualizăm redirecționarea cu datele noi
  const updatedCreatedAt = new Date().toISOString();
  const updatedRedirect = {
    ...redirect,
    redirectName: newRedirectName || redirect.redirectName,
    url: newUrl || redirect.url,
    password: newPassword !== undefined ? newPassword : redirect.password,
    expirationDate: newExpirationDate || redirect.expirationDate,
    accessLimit: newAccessLimit !== undefined ? newAccessLimit : redirect.accessLimit,
    visitCount: redirect.visitCount || 0, // Păstrăm contorul de vizite curent
    createdAt: updatedCreatedAt
};

  // Actualizează redirect-ul
  db.set(`redirects.${route}`, updatedRedirect).write();
  res.json({ message: `Redirecționarea pentru ruta ${route} a fost actualizată.` });
});


// cod QR
  const QRCode = require('qrcode');

// Ruta pentru generarea codului QR
app.get('/generate-qr/:route', (req, res) => {
  const route = req.params.route;
  const redirectData = db.get(`redirects.${route}`).value();

  if (!redirectData) {
    return res.status(404).json({ message: 'Redirecționarea nu a fost găsită.' });
  }

  const redirectUrl = `https://qr-link.glitch.me/${route}`; // URL-ul pentru care generăm codul QR
  
  // Generăm codul QR
  QRCode.toDataURL(redirectUrl, (err, url) => {
    if (err) {
      return res.status(500).json({ message: 'Eroare la generarea codului QR.' });
    }

    // Trimitem codul QR ca imagine în base64
    res.json({ qrCodeUrl: url });
  });
});

// Configurarea Passport
passport.use(new LocalStrategy((username, password, done) => {
  if (username === 'vaczilla' && password === '#02626169') {
    return done(null, { username: 'admin' });
  } else {
    return done(null, false);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.username);
});

passport.deserializeUser((username, done) => {
  done(null, { username: 'admin' });
});

// Ruta pentru autentificare
app.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) { return next(err); }
    if (!user) {
      req.flash('error', 'Utilizator sau parolă greșită');
      const errorMessages = req.flash('error'); // Obține mesajele imediat
      console.log('Flash message on failed login:', errorMessages);
      return res.render('login', { messages: { error: errorMessages } }); // Redă direct login.ejs cu mesajele de eroare
    }
    req.logIn(user, (err) => {
      if (err) { return next(err); }
      return res.redirect('/dashboard');
    });
  })(req, res, next);
});


// Ruta pentru dashboard 
app.get('/dashboard', ensureAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html')); // Servește fișierul dashboard.html
});


// Ruta pentru login
app.get('/login', (req, res) => {
  res.render('login', { messages: { error: req.flash('error') } });
});



//Delogare
app.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect('/login'); // După delogare, redirecționăm utilizatorul la pagina de login
  });
});

// Funcția pentru trimiterea evenimentelor către GA4
const api_secret = 'GjF2QscrR9OSsSvAX4iU';
const measurement_id = 'G-EBRK010M3G';

async function sendAnalyticsEvent(route, clientId) {
  console.log("Apelare funcție sendAnalyticsEvent");

  const payload = {
    client_id: clientId,
    non_personalized_ads: false,
    events: [
      {
        name: route,
        params: {
          "COD":"QR"
        }
      }
    ]
  };

  try {
    console.log("Trimitere cerere către GA4:", JSON.stringify(payload, null, 2));
    const response = await axios.post(
      `https://www.google-analytics.com/mp/collect?api_secret=JxB3BCDCS0WBjiPWvk6aIw&measurement_id=G-EBRK010M3G`,
       payload
    );
    console.log("Răspuns complet de la GA4:", response.data || response.status);
  } catch (error) {
    console.error("Eroare la trimiterea evenimentului către GA4:", error.response?.data || error.message);
  }
}

// Unificarea rutei `/:route` cu tracking GA4
app.get('/:route', async (req, res) => {
    const route = req.params.route;
    const redirectData = db.get(`redirects.${route}`).value();

     if (redirectData) {
        console.log(`Redirecționare găsită pentru ruta: ${route}`);
      
      

        // Trimitem evenimentul către GA4
        await sendAnalyticsEvent(route, `${req.ip}.${Date.now()}`);
      
      
        
        // Verificăm dacă linkul a expirat
       const currentDate = new Date();
       const expirationDate = redirectData.expirationDate ? new Date(redirectData.expirationDate) : null;
       if (expirationDate && currentDate > expirationDate) {
       return res.status(410).send('Acest link a expirat.');
    }

    // Verificăm dacă linkul este protejat cu parolă
       if (redirectData.password) {
       const inputPassword = req.query.password;
       if (!inputPassword || inputPassword !== redirectData.password) {
       console.log("Parola incorectă sau nespecificată");
       return res.sendFile(path.join(__dirname, 'public', 'password.html'));
      }
    }

    // Verificăm dacă s-a atins limita de accesări
       if (redirectData.accessLimit && redirectData.visits >= redirectData.accessLimit) {
       return res.status(403).send('Acest link a atins limita maximă de accesări.');
    }

    // Incrementăm numărul de vizite doar după verificarea parolei
       db.update(`redirects.${route}.visits`, n => n + 1).write();
    
    // Redirecționăm utilizatorul
       const originalQuery = req.query;
       const filteredQuery = Object.fromEntries(
       Object.entries(originalQuery).filter(([key]) => !['fbclid', 'utm_source', 'utm_medium', 'utm_campaign'].includes(key))
       );
       const queryString = new URLSearchParams(filteredQuery).toString();
       const finalUrl = queryString ? `${redirectData.url}?${queryString}` : redirectData.url;

       res.redirect(finalUrl);
       } else {
       console.log(`Redirecționare negăsită pentru ruta: ${route}`);
       res.status(404).send("Redirection not found.");
  }
});


//Actualizează rutele de login:
app.post('/login', passport.authenticate('local', {
  successRedirect: '/dashboard',
  failureRedirect: '/login',
  failureFlash: true // Poți adăuga suport pentru mesaje flash, dacă dorești
}));

//Actualizează ruta /dashboard:
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

// Middleware pentru a gestiona rute nevalide
app.use((req, res, next) => {
  console.log('Rutele nevalide:', req.originalUrl);
  res.status(404).send('Pagina nu a fost găsită');
});

// Formatare data si ora
const createdAt = new Date().toLocaleString('ro-RO', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); // Data și ora curente





// Pornim serverul
app.listen(port, () => {
  console.log(`Serverul rulează pe portul ${port}`);
});
