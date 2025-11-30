/*
This Node.js script demonstrates the required asynchronous styles using axios.
Tasks 10-13 are implemented here:
- Task 10: getAllBooks using async function with a callback
- Task 11: searchByISBN using Promises
- Task 12: searchByAuthor using Promises
- Task 13: searchByTitle using Promises

Run: `node client/node_client.js`
*/

const axios = require("axios");
const BASE = "http://localhost:3000/books";

// Task 10 - async function that accepts a callback (async callback style)
async function getAllBooks(callback) {
  try {
    const res = await axios.get(BASE + "/");
    callback(null, res.data);
  } catch (err) {
    callback(err);
  }
}

// Task 11 - search by ISBN using Promises
function searchByISBN(isbn) {
  return axios.get(`${BASE}/isbn/${isbn}`).then((res) => res.data);
}

// Task 12 - search by author using Promises
function searchByAuthor(author) {
  return axios
    .get(`${BASE}/author/${encodeURIComponent(author)}`)
    .then((res) => res.data);
}

// Task 13 - search by title using Promises
function searchByTitle(title) {
  return axios
    .get(`${BASE}/title/${encodeURIComponent(title)}`)
    .then((res) => res.data);
}

// Demo run
(async () => {
  console.log("--- Task 10: getAllBooks (async callback) ---");
  await getAllBooks((err, data) => {
    if (err) return console.error("Error fetching all books", err.message);
    console.log("Books keys:", Object.keys(data));
    console.log("Total books:", Object.keys(data).length);
  });

  console.log("\n--- Task 11: searchByISBN (Promise) ---");
  searchByISBN("9780140449136")
    .then((book) => console.log("Found book:", book.title))
    .catch((err) =>
      console.error(
        "ISBN search error",
        err.response ? err.response.data : err.message
      )
    );

  console.log("\n--- Task 12: searchByAuthor (Promise) ---");
  searchByAuthor("Homer")
    .then((list) =>
      console.log(
        "Books by Homer:",
        list.map((b) => b.title)
      )
    )
    .catch((err) =>
      console.error(
        "Author search error",
        err.response ? err.response.data : err.message
      )
    );

  console.log("\n--- Task 13: searchByTitle (Promise) ---");
  searchByTitle("The Odyssey")
    .then((list) =>
      console.log(
        "Books with that title:",
        list.map((b) => b.isbn)
      )
    )
    .catch((err) =>
      console.error(
        "Title search error",
        err.response ? err.response.data : err.message
      )
    );
})();
