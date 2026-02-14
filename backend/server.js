const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });


// ================= REGISTER ROUTE =================
app.post("/register", upload.single("payment"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    const data = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      college: req.body.college,
      sport: req.body.sport,
      file: req.file.filename,
      time: new Date().toISOString()
    };

    const filePath = path.join(__dirname, "registrations.json");

    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, "[]");
    }

    const oldData = JSON.parse(fs.readFileSync(filePath));
    oldData.push(data);
    fs.writeFileSync(filePath, JSON.stringify(oldData, null, 2));

    // ✅ SUCCESS PAGE
    res.send(`
      <html>
        <head>
          <title>Registration Successful</title>
          <style>
            body {
              font-family: Arial;
              text-align: center;
              padding: 100px;
              background-color: #f4f4f4;
            }
            .box {
              background: white;
              padding: 40px;
              border-radius: 10px;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
              display: inline-block;
            }
            h1 {
              color: green;
            }
            a {
              display: inline-block;
              margin-top: 20px;
              padding: 10px 20px;
              background: #007bff;
              color: white;
              text-decoration: none;
              border-radius: 5px;
            }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>✅ Registration Successful!</h1>
            <p>Thank you for registering for the Sports Fest.</p>
            <a href="/">Go Back Home</a>
          </div>
        </body>
      </html>
    `);

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).send("Server error");
  }
});


// ================= ADMIN ROUTE =================
app.get("/admin", (req, res) => {
  const filePath = path.join(__dirname, "registrations.json");

  if (!fs.existsSync(filePath)) {
    return res.send("<h2>No registrations yet</h2>");
  }

  const data = JSON.parse(fs.readFileSync(filePath));

  let html = `
    <h1>Sports Fest Registrations</h1>
    <table border="1" cellpadding="10">
      <tr>
        <th>Name</th>
        <th>Email</th>
        <th>Phone</th>
        <th>College</th>
        <th>Sport</th>
        <th>Payment</th>
        <th>Time</th>
      </tr>
  `;

  data.forEach(user => {
    html += `
      <tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.phone}</td>
        <td>${user.college}</td>
        <td>${user.sport}</td>
        <td><a href="/uploads/${user.file}" target="_blank">View</a></td>
        <td>${user.time}</td>
      </tr>
    `;
  });

  html += "</table>";

  res.send(html); // ✅ Admin shows table now
});


// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
