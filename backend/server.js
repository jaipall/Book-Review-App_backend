const express = require("express");
const session = require("express-session");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = 3000;

// JWT and session secrets (replace in production)
const JWT_SECRET = "your-jwt-secret-key-change-in-production";
const SESSION_SECRET = "your-session-secret-key-change-in-production";

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session middleware
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
  })
);

// In-memory user store (for lab purposes)
const users = [];

// Helper function to read books from JSON file
async function readBooks() {
  try {
    const data = await fs.readFile(
      path.join(__dirname, "data", "books.json"),
      "utf8"
    );
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write books to JSON file
async function writeBooks(books) {
  await fs.writeFile(
    path.join(__dirname, "data", "books.json"),
    JSON.stringify(books, null, 2),
    "utf8"
  );
}

// Middleware to verify JWT token
function verifyToken(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1] || req.query.token;

  if (!token) {
    return res.status(403).json({ message: "No token provided" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.user = decoded;
    next();
  });
}

// Middleware to check if user is authenticated (session or JWT)
function isAuthenticated(req, res, next) {
  // Check session first
  if (req.session && req.session.user) {
    req.user = req.session.user;
    return next();
  }

  // Then check JWT token
  const token = req.headers["authorization"]?.split(" ")[1] || req.query.token;
  if (token) {
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Invalid or expired token" });
      }
      req.user = decoded;
      return next();
    });
  } else {
    return res.status(401).json({ message: "Authentication required" });
  }
}

// Routes

// Authentication Routes
app.post("/auth/register", async (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password || !email) {
    return res
      .status(400)
      .json({ message: "Username, password, and email are required" });
  }

  // Check if user already exists
  const existingUser = users.find(
    (u) => u.username === username || u.email === email
  );
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = {
    id: users.length + 1,
    username,
    email,
    password: hashedPassword,
  };

  users.push(user);

  // Generate JWT token
  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.json({
    message: "User registered successfully",
    token,
    user: { id: user.id, username: user.username, email: user.email },
  });
});

app.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  // Find user
  const user = users.find((u) => u.username === username);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Create session
  req.session.user = {
    id: user.id,
    username: user.username,
    email: user.email,
  };

  // Generate JWT token
  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.json({
    message: "Login successful",
    token,
    user: { id: user.id, username: user.username, email: user.email },
  });
});

app.post("/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Error logging out" });
    }
    res.json({ message: "Logged out successfully" });
  });
});

// Book Routes

// Get all books
app.get("/books/", async (req, res) => {
  try {
    const books = await readBooks();
    const booksObject = {};
    books.forEach((book) => {
      booksObject[book.isbn] = book;
    });
    res.json(booksObject);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching books", error: error.message });
  }
});

// Get book by ISBN
app.get("/books/isbn/:isbn", async (req, res) => {
  try {
    const books = await readBooks();
    const book = books.find((b) => b.isbn === req.params.isbn);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(book);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching book", error: error.message });
  }
});

// Get books by author
app.get("/books/author/:author", async (req, res) => {
  try {
    const books = await readBooks();
    const author = decodeURIComponent(req.params.author);
    const filteredBooks = books.filter((b) =>
      b.author.toLowerCase().includes(author.toLowerCase())
    );

    if (filteredBooks.length === 0) {
      return res.status(404).json({ message: "No books found by this author" });
    }

    res.json(filteredBooks);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching books", error: error.message });
  }
});

// Get books by title
app.get("/books/title/:title", async (req, res) => {
  try {
    const books = await readBooks();
    const title = decodeURIComponent(req.params.title);
    const filteredBooks = books.filter((b) =>
      b.title.toLowerCase().includes(title.toLowerCase())
    );

    if (filteredBooks.length === 0) {
      return res
        .status(404)
        .json({ message: "No books found with this title" });
    }

    res.json(filteredBooks);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching books", error: error.message });
  }
});

// Get reviews for a book
app.get("/books/:isbn/review", async (req, res) => {
  try {
    const books = await readBooks();
    const book = books.find((b) => b.isbn === req.params.isbn);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({ reviews: book.review || [] });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching reviews", error: error.message });
  }
});

// Add or modify a review (requires authentication)
app.post("/books/:isbn/review", isAuthenticated, async (req, res) => {
  try {
    const { review } = req.body;
    const { isbn } = req.params;
    const username = req.user.username;

    if (!review) {
      return res.status(400).json({ message: "Review text is required" });
    }

    const books = await readBooks();
    const bookIndex = books.findIndex((b) => b.isbn === isbn);

    if (bookIndex === -1) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = books[bookIndex];

    // Initialize review array if it doesn't exist
    if (!book.review) {
      book.review = [];
    }

    // Check if user already has a review
    const existingReviewIndex = book.review.findIndex(
      (r) => r.username === username
    );

    if (existingReviewIndex !== -1) {
      // Modify existing review
      book.review[existingReviewIndex].review = review;
      book.review[existingReviewIndex].date = new Date().toISOString();
    } else {
      // Add new review
      book.review.push({
        username,
        review,
        date: new Date().toISOString(),
      });
    }

    await writeBooks(books);

    res.json({
      message:
        existingReviewIndex !== -1
          ? "Review modified successfully"
          : "Review added successfully",
      reviews: book.review,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error adding review", error: error.message });
  }
});

// Delete a review (requires authentication)
app.delete("/books/:isbn/review", isAuthenticated, async (req, res) => {
  try {
    const { isbn } = req.params;
    const username = req.user.username;

    const books = await readBooks();
    const bookIndex = books.findIndex((b) => b.isbn === isbn);

    if (bookIndex === -1) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = books[bookIndex];

    if (!book.review || book.review.length === 0) {
      return res.status(404).json({ message: "No reviews found" });
    }

    // Find and remove user's review
    const reviewIndex = book.review.findIndex((r) => r.username === username);

    if (reviewIndex === -1) {
      return res.status(404).json({ message: "Review not found" });
    }

    book.review.splice(reviewIndex, 1);
    await writeBooks(books);

    res.json({ message: "Review deleted", reviews: book.review });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting review", error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Available endpoints:`);
  console.log(`  GET  /books/ - Get all books`);
  console.log(`  GET  /books/isbn/:isbn - Get book by ISBN`);
  console.log(`  GET  /books/author/:author - Get books by author`);
  console.log(`  GET  /books/title/:title - Get books by title`);
  console.log(`  GET  /books/:isbn/review - Get reviews for a book`);
  console.log(`  POST /auth/register - Register a new user`);
  console.log(`  POST /auth/login - Login user`);
  console.log(`  POST /auth/logout - Logout user`);
  console.log(`  POST /books/:isbn/review - Add/modify review (authenticated)`);
  console.log(`  DELETE /books/:isbn/review - Delete review (authenticated)`);
});
