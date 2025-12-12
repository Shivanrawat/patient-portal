# Patient Portal – Medical Document Management

A simple full-stack application where patients can upload, view, download, and delete their medical documents (PDFs).

## Features

- Upload PDF files (prescriptions, reports, etc.)
- List all uploaded documents
- Download a document
- Delete a document
- Stores files on disk and metadata in SQLite

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js, Express
- **Database:** SQLite
- **File Upload:** multer

## Local Setup

See the `design.md` for design notes. To run locally:

1. Open two terminals.
2. Run backend:
   ```
   cd patient-portal/backend
   npm install
   npm run dev
   ```
3. Run frontend:
   ```
   cd patient-portal/frontend
   npm install
   npm run dev
   ```
4. Open the frontend URL (usually http://localhost:5173).
