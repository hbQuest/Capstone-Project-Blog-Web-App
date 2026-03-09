import express from "express";
import bodyParser from "body-parser";

const app = express();
// Grab the port from the cloud provider, or use 3000 locally
const PORT = process.env.PORT || 3000;

// This array acts as our User Database!
const users = [
  { email: "buumeo@gmail.com", password: "buumeo" },
  { email: "test@gmail.com", password: "12345" }
];
// This array will hold all of our blog post objects
let blogPosts = [];

// This will remember who is currently using the app
let activeUser = null;

app.use(express.static("public"));

app.use(bodyParser.urlencoded({ extended: true }));


app.get("/", (req, res) => {
  res.render("index.ejs", { email: activeUser });
});

app.get("/about", (req, res) => {
  res.render("about.ejs", { email: activeUser });
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/logout", (req, res) => {
  // 1. Clear the server's memory so nobody is logged in anymore
  activeUser = null;

  // 2. Render the login page (and pass the now-empty email variable)
  res.render("login.ejs", { email: activeUser });
});

app.get("/signup", (req, res) => {
  res.render("signup.ejs");
});

app.post("/signup", (req, res) => {
  // 1. Catch the data from the form
  const newEmail = req.body.email;
  const newPassword = req.body.password;

  // 2. Safety Check: Make sure the email isn't already in our array!
  const userExists = users.find(user => user.email === newEmail);

  if (userExists) {
    // If the user already exists, you can just send them to the login page
    res.render("login.ejs", { email: activeUser });
  } else {
    // 3. If it's a new user, push them into our database!
    users.push({
      email: newEmail,
      password: newPassword
    });

    // 4. Automatically log them in by setting our memory variable
    activeUser = newEmail;

    // 5. Send them straight to the blog page so they can start reading/writing
    res.redirect("/blog");
  }
});

app.get("/donate", (req, res) => {
  res.render("donate.ejs", { email: activeUser });
});

app.get("/faq", (req, res) => {
  res.render("faq.ejs", { email: activeUser });
});

app.get("/write", (req, res) => {
  // Check if our memory variable has a user in it
  if (activeUser) {
    // They are logged in! Send them to the writing form.
    res.render("write.ejs", { email: activeUser });
  } else {
    // They are NOT logged in! Send them to the signup page.
    res.render("login.ejs");
  }
});

app.get("/post", (req, res) => {
  // Check if our memory variable has a user in it
  if (activeUser) {
    // They are logged in! Send them to the writing form.
    res.render("post.ejs", { posts: blogPosts, email: activeUser });
  } else {
    // They are NOT logged in! Send them to the signup page.
    res.render("login.ejs");
  }
});

// 1. When a user just clicks the "Blog" link to view posts
app.get("/blog", (req, res) => {
  // Send the entire array of posts to the EJS file
  res.render("blog.ejs", { posts: blogPosts, email: activeUser });
});


// 2. When you click "Publish" on your writing form
app.post("/submit-post", (req, res) => {
  // Grab the form data and generate the date
  const newTitle = req.body.title;
  const newContent = req.body.content;
  const postDate = new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric"
  });

  // Bundle the title, content, and date together into one JavaScript Object
  const newPost = {
    id: Date.now().toString(),
    title: newTitle,
    content: newContent,
    date: postDate,
    author: activeUser
  };

  // Push that new object into our array
  blogPosts.unshift(newPost);

  // Render the blog page and pass the updated array!
  res.render("blog.ejs", { posts: blogPosts, email: activeUser});
});

app.post("/blog", (req, res) => {
  const inputEmail = req.body.email;
  const inputPassword = req.body.password;

  // Search our users array
  const validUser = users.find(user => user.email === inputEmail && user.password === inputPassword);

  if (validUser) {
    // SUCCESS! Save their email to the server's memory
    activeUser = validUser.email; 
    
    // Render the blog page
    res.render("blog.ejs", { email: activeUser, posts: blogPosts });
  } else {
    res.render("login.ejs");
  }
});

// 1. Route to SHOW the edit page
app.get("/view/:id", (req, res) => {
  // Grab the ID from the URL
  const requestedId = req.params.id; 
  
  // Search our array to find the post with that exact ID
  const postToEdit = blogPosts.find(post => post.id === requestedId);
  
  // Render the edit page and pass that specific post to it
  res.render("view.ejs", { email: activeUser, posts: postToEdit , otherP: blogPosts});
});

// 1. Route to SHOW the edit page
app.get("/edit/:id", (req, res) => {
  // Grab the ID from the URL
  const requestedId = req.params.id; 
  
  // Search our array to find the post with that exact ID
  const postToEdit = blogPosts.find(post => post.id === requestedId);
  
  // Render the edit page and pass that specific post to it
  res.render("edit.ejs", { posts: postToEdit });
});

// 2. Route to SAVE the changes
app.post("/update/:id", (req, res) => {
  const requestedId = req.params.id;
  
  // Find exactly where this post lives in the array (its index number)
  const postIndex = blogPosts.findIndex(post => post.id === requestedId);
  
  // If we found it, update the title and content with the new typed data!
  if (postIndex !== -1) {
    blogPosts[postIndex].title = req.body.title;
    blogPosts[postIndex].content = req.body.content;
  }
  
  // Once saved, redirect the user back to the main posts page
  res.redirect("/post");
});


app.post("/delete/:id", (req, res) => {
  const requestedId = req.params.id;
  
  // Keep all posts where the ID does NOT match the requested ID
  blogPosts = blogPosts.filter(post => post.id !== requestedId);
  
  // Send the user back to the updated posts page
  res.redirect("/post");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});