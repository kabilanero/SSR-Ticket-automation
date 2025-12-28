const express=require('express');
const app=express();
const session=require('express-session');
const csrf=require('csurf');
const bcrypt=require('bcrypt');
const helmet=require('helmet');
const bodyparser=require('body-parser');
const path=require('path');
const fs=require('fs');
const https=require('https');
require('dotenv').config();


const { LoginPage } = require("./pages/Login");
const { DashboardPage } = require("./pages/Dashboard");
const { DetailsForm, TicketForm } = require("./pages/Details");
const cookieParser = require('cookie-parser');
const multer = require('multer');
const { SignupPage } = require('./pages/Signup');



const logFilePath = path.join(__dirname, "logs", "login-log.txt");


if (!fs.existsSync(path.dirname(logFilePath))) {
  fs.mkdirSync(path.dirname(logFilePath));
}


app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      "script-src": ["'self'", "https://cdn.jsdelivr.net"],
      "style-src": ["'self'", "https://cdn.jsdelivr.net"],
    }
  })
);

app.use(cookieParser());  // REQUIRED for CSRF


app.use(bodyparser.urlencoded({extended:false}));
app.use(bodyparser.json());
   //-------------------creating session------------
app.use(session({
    name:'sid',
    secret:'somerandomsecretkey',
    resave:false,
    saveUninitialized:false,
    cookie:{
        maxAge:1000*60*60*2,
        httpOnly:true,
        sameSite:'lax',
        secure:false
    }
}))

// -------------------csrf protection middleware------------
const upload = multer({ dest: 'uploads/' });

const csrfProtection=csrf();


// --------------Hashing password function--

// const users = [];
const tickets=[];


// (async () => {
//   const hash = await bcrypt.hash("pass123", 10);

//   users.push({
//     username: "admin",
//     password: hash
//   });

// })();
const usersFilePath = path.join(__dirname, "data", "users.json");

// Ensure data directory exists
if (!fs.existsSync(path.dirname(usersFilePath))) {
  fs.mkdirSync(path.dirname(usersFilePath), { recursive: true });
}

// Load users from file
function loadUsers() {
  try {
    const data = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return []; // Return empty array if file doesn't exist
  }
}

// Save users to file
function saveUsers(users) {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
}



// login required
const auth = (req, res, next) => {
  if (!req.session.user) return res.redirect("/login");
  next();
};

// admin only
const admin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== "admin")
    return res.send(page("Access Denied", `<div class="alert alert-warning">Admins only</div><a href="/dashboard" class="btn btn-primary">Dashboard</a>`));
  next();
};




// --------------Auth middleware------------
const requireLogin = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}


// -------HTML helpers----------

function page(title, body) {
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>${title}</title>

<link 
href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
rel="stylesheet">

</head>

<body class="bg-light">

<div class="container mt-5">
${body}
</div>

</body>
</html>`;
}

app.get('/', (req, res) => {
  const fullPage = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Ticketing System</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>
    <body class="d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div class="container text-center"> ">
        <h1>Welcome to the Ticketing System</h1>
        <p>Raise your ticket here for us</p>
        <a href="/login" class="btn btn-primary">Login</a>
        <a href="/signup" class="btn btn-primary">Signup</a>
        
      </div>
    </body>
    </html>
  `;
  res.send(fullPage);
});

// SIGNUP
app.get("/signup",csrfProtection, (req, res) =>
  res.send(page("Signup", SignupPage(req.csrfToken())))
);

app.post("/signup", csrfProtection, async (req, res) => {
  const { username, password, role } = req.body;
  
  // Load existing users
  const users = loadUsers();
  
  // Check if user exists
  if (users.find(u => u.username === username)) {
    return res.send(page("Error", `<div class="alert alert-danger">Username already exists!</div><a href="/signup" class="btn btn-primary">Back</a>`));
  }
  
  const hash = await bcrypt.hash(password, 10);
  const newUser = { username, password: hash, role };
  
  users.push(newUser);
  saveUsers(users); // Save to file
  
  console.log(`New user created: ${username} (${role})`);
  res.redirect("/login");
});


app.get("/login", csrfProtection, (req, res) => {
  res.send(page("Login", LoginPage(req.csrfToken())));
});

app.post("/login", csrfProtection, async (req, res) => {
  const { username, password } = req.body;
  
  // Load users from file
  const users = loadUsers();
  const user = users.find(u => u.username === username);
  
  if (!user) return res.send(page("Error", `<div class="alert alert-danger">Invalid login</div><a href="/login" class="btn btn-primary">Back</a>`));
  
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.send(page("Error", `<div class="alert alert-danger">Invalid login</div><a href="/login" class="btn btn-primary">Back</a>`));
  
  // Store full user data in session (including role)
  req.session.user = { username: user.username, role: user.role };
  res.redirect("/dashboard");
});



app.get("/dashboard", requireLogin, (req, res) => {
  res.send(page("Dashboard", DashboardPage(req.session.user.username)));
});


app.get("/submit-ticket", requireLogin,  csrfProtection,
 (req, res) => {
  res.send(page("Raise Ticket", TicketForm(req.csrfToken())));
});

app.post(
  "/submit-ticket",
  requireLogin,
  upload.single("issuePhoto"),
  csrfProtection,
  async (req, res) => {
    try {
      const {
        employeeId,
        employeeName,
        department,
        systemName,
        area,
        priority,
        description
      } = req.body;

      const newTicket = {
        id: Date.now().toString().slice(-8),
        employeeId,
        employeeName,
        department,
        systemName: systemName || "N/A",
        area,
        priority,
        description,
        photo: req.file ? req.file.filename : null,
        status: "open",
        createdBy: req.session.user.username,
        createdAt: new Date().toISOString()
      };

      tickets.push(newTicket);
const SHEET_URL = process.env.GOOGLE_SCRIPT_URL;

      // 🔥 SEND TO GOOGLE SHEET USING fetch
      const response = await fetch(SHEET_URL,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newTicket)
        }
      );

      if (!response.ok) {
        throw new Error("Sheet API Error: " + (await response.text()));
      }

      res.send(
        page(
          "Success",
          `<div class="alert alert-success">Ticket #${newTicket.id} created & saved to Google Sheet!</div>`
        )
      );
    } catch (err) {
      console.error(err);
      res.send(
        page(
          "Error",
          `<div class="alert alert-danger">Ticket saved locally but failed to sync with Google Sheet.</div>`
        )
      );
    }
  }
);

// ADMIN VIEW
app.get("/admin",csrfProtection, auth, admin, (req, res) =>
  res.send(Layout("Admin Tickets", AdminTickets(tickets)))
);

app.post("/admin/update", csrfProtection, auth, admin, (req, res) => {
  let t = tickets.find((x) => x.id === req.body.id);
  if (t) t.status = req.body.status;
  res.redirect("/admin");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});



app.listen(3000,"0.0.0.0", () => {
  console.log("Server running at http://localhost:3000");
});


