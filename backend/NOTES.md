# Project Notes

## Important Notes

1. **Security**: Replace JWT and session secrets with secure random values before production deployment. The current secrets in `server.js` are placeholders.

2. **User Storage**: This project uses an in-memory user store for lab purposes. Users will be lost when the server restarts. For production:
   - Add a `data/users.json` file for persistent storage, OR
   - Connect to a database (MongoDB, PostgreSQL, etc.)

3. **Screenshots**: When testing with Postman, use the exact screenshot filenames specified in README.md:
   - 1-getallbooks.png
   - 2-getbooksbyISBN.png
   - 3-getbooksbyauthor.png
   - 4-getbooksbytitle.png
   - 5-getbookreview.png
   - 6-register.png
   - 7-login.png
   - 8-reviewadded.png
   - 9-deletereview.png

4. **Submission**: Push the entire project to your GitHub repository and submit the repository URL for Task 14.

## Testing Checklist

- [ ] Server starts successfully (`npm start`)
- [ ] All books endpoints work (GET all, by ISBN, author, title)
- [ ] User registration works
- [ ] User login works (session and JWT)
- [ ] Authenticated review endpoints work (add/modify/delete)
- [ ] Client script runs successfully (`node client/node_client.js`)
- [ ] All Postman screenshots are captured with correct names

## Common Issues

1. **Port already in use**: Change PORT in server.js if 3000 is already in use
2. **Module not found**: Run `npm install` in the backend directory
3. **Authentication fails**: Make sure to include Authorization header or use session cookies
4. **Books not found**: Check that data/books.json exists and has valid JSON
