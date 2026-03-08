import express from "express";
import bodyParser from "body-parser";

const app = express();
// Grab the port from the cloud provider, or use 3000 locally
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

app.use(bodyParser.urlencoded({ extended: true }));


app.get("/", (req, res) => {
  res.render("index.ejs");
});

app.get("/about", (req, res) => {
  res.render("about.ejs");
});

app.get("/blog", (req, res) => {
  res.render("blog.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/signup", (req, res) => {
  res.render("signup.ejs");
});

app.get("/donate", (req, res) => {
  res.render("donate.ejs");
});

app.get("/faq", (req, res) => {
  res.render("faq.ejs");
});

app.post("/blog", (req, res) => {
  const name = req.body["email"];
  const pass = req.body["password"];
  if (name === "buumeo@gmail.com" && pass === "buumeo") {
    res.render("blog.ejs", {email: name});
  } else {
    res.render("login.ejs");
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});