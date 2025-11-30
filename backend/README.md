# Book Review Application

A full-stack Book Review application built with Express.js, featuring JWT and Session authentication. This project demonstrates CRUD operations, authentication middleware, and asynchronous programming patterns.

## Features

- **General Users**: Can view all books and search by ISBN, Author, Title, and Reviews
- **Registered Users**: Can add, modify, and delete their own book reviews
- **Authentication**: Supports both JWT tokens and Session-based authentication
- **Async Patterns**: Demonstrates async/await with callbacks and Promises with axios

## Project Structure

```
backend/
├── server.js              # Main Express server
├── package.json           # Dependencies
├── data/
│   └── books.json        # Sample book data
├── client/
│   └── node_client.js    # Client demonstrating async patterns
└── README.md             # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

Start the server:
```bash
npm start
```

Or with auto-reload (if nodemon is installed):
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication Endpoints

#### Register a new user
- **POST** `/auth/register`
- **Body**: 
  ```json
  {
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: Returns JWT token and user info

#### Login
- **POST** `/auth/login`
- **Body**: 
  ```json
  {
    "username": "john_doe",
    "password": "password123"
  }
  ```
- **Response**: Returns JWT token and creates session

#### Logout
- **POST** `/auth/logout`
- **Response**: Destroys session

### Book Endpoints (Public)

#### Get all books
- **GET** `/books/`
- **Response**: Returns object with all books keyed by ISBN

#### Get book by ISBN
- **GET** `/books/isbn/:isbn`
- **Example**: `/books/isbn/9780140449136`
- **Response**: Returns single book object

#### Get books by author
- **GET** `/books/author/:author`
- **Example**: `/books/author/Homer`
- **Response**: Returns array of books by that author

#### Get books by title
- **GET** `/books/title/:title`
- **Example**: `/books/title/The%20Odyssey`
- **Response**: Returns array of books matching title

#### Get reviews for a book
- **GET** `/books/:isbn/review`
- **Example**: `/books/9780140449136/review`
- **Response**: Returns array of reviews

### Book Review Endpoints (Authenticated)

#### Add or modify a review
- **POST** `/books/:isbn/review`
- **Headers**: 
  - `Authorization: Bearer <jwt_token>` OR
  - Session cookie (after login)
- **Body**: 
  ```json
  {
    "review": "This is an excellent book!"
  }
  ```
- **Response**: Returns updated reviews array

#### Delete a review
- **DELETE** `/books/:isbn/review`
- **Headers**: 
  - `Authorization: Bearer <jwt_token>` OR
  - Session cookie (after login)
- **Response**: Returns updated reviews array

## Testing with Postman

### Screenshot Requirements

When testing endpoints in Postman, save screenshots with these exact filenames:

1. **1-getallbooks.png** - GET `/books/` request and response
2. **2-getbooksbyISBN.png** - GET `/books/isbn/:isbn` request and response
3. **3-getbooksbyauthor.png** - GET `/books/author/:author` request and response
4. **4-getbooksbytitle.png** - GET `/books/title/:title` request and response
5. **5-getbookreview.png** - GET `/books/:isbn/review` request and response
6. **6-register.png** - POST `/auth/register` request and response
7. **7-login.png** - POST `/auth/login` request and response
8. **8-reviewadded.png** - POST `/books/:isbn/review` (authenticated) request and response
9. **9-deletereview.png** - DELETE `/books/:isbn/review` (authenticated) request and response

### Postman Testing Steps

1. **Register a user**:
   - Method: POST
   - URL: `http://localhost:3000/auth/register`
   - Body (JSON):
     ```json
     {
       "username": "testuser",
       "email": "test@example.com",
       "password": "test123"
     }
     ```
   - Save screenshot as: **6-register.png**

2. **Login**:
   - Method: POST
   - URL: `http://localhost:3000/auth/login`
   - Body (JSON):
     ```json
     {
       "username": "testuser",
       "password": "test123"
     }
     ```
   - Copy the token from response for authenticated requests
   - Save screenshot as: **7-login.png**

3. **Get all books**:
   - Method: GET
   - URL: `http://localhost:3000/books/`
   - Save screenshot as: **1-getallbooks.png**

4. **Get book by ISBN**:
   - Method: GET
   - URL: `http://localhost:3000/books/isbn/9780140449136`
   - Save screenshot as: **2-getbooksbyISBN.png**

5. **Get books by author**:
   - Method: GET
   - URL: `http://localhost:3000/books/author/Homer`
   - Save screenshot as: **3-getbooksbyauthor.png**

6. **Get books by title**:
   - Method: GET
   - URL: `http://localhost:3000/books/title/The%20Odyssey`
   - Save screenshot as: **4-getbooksbytitle.png**

7. **Get book reviews**:
   - Method: GET
   - URL: `http://localhost:3000/books/9780140449136/review`
   - Save screenshot as: **5-getbookreview.png**

8. **Add/Modify review** (Authenticated):
   - Method: POST
   - URL: `http://localhost:3000/books/9780140449136/review`
   - Headers: `Authorization: Bearer <your_jwt_token>`
   - Body (JSON):
     ```json
     {
       "review": "A timeless classic that everyone should read!"
     }
     ```
   - Save screenshot as: **8-reviewadded.png**

9. **Delete review** (Authenticated):
   - Method: DELETE
   - URL: `http://localhost:3000/books/9780140449136/review`
   - Headers: `Authorization: Bearer <your_jwt_token>`
   - Save screenshot as: **9-deletereview.png**

## Running the Client Script (Tasks 10-13)

The client script demonstrates the required asynchronous patterns:

- **Task 10**: `getAllBooks` - async function with callback
- **Task 11**: `searchByISBN` - Promise-based
- **Task 12**: `searchByAuthor` - Promise-based
- **Task 13**: `searchByTitle` - Promise-based

To run the client script:

1. Make sure the server is running on `http://localhost:3000`
2. Run the client:
   ```bash
   node client/node_client.js
   ```

Expected output:
```
--- Task 10: getAllBooks (async callback) ---
Books keys: [ '9780140449136', '9780140445367', ... ]
Total books: 5

--- Task 11: searchByISBN (Promise) ---
Found book: The Odyssey

--- Task 12: searchByAuthor (Promise) ---
Books by Homer: [ 'The Odyssey', 'The Iliad' ]

--- Task 13: searchByTitle (Promise) ---
Books with that title: [ '9780140449136' ]
```

## Authentication Methods

This application supports two authentication methods:

1. **Session-based**: After login, session is stored in a cookie. Subsequent requests automatically use the session.

2. **JWT Token-based**: After login or registration, you receive a JWT token. Include it in requests as:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

Either method can be used for authenticated endpoints.

## Notes

- Users are stored in-memory (will be lost on server restart). For production, use a database.
- JWT and session secrets should be changed to secure random values in production.
- Books data is persisted in `data/books.json` file.

## Submission

To submit your project:

1. Push your code to a GitHub repository
2. Make sure all files are included
3. Submit the GitHub repository URL

## License

ISC
