# Design Document – Patient Portal PDF Management

## 1. Tech Stack Choices

**Frontend:** React (Vite)  
**Backend:** Node.js with Express  
**Database:** SQLite  
**File Upload:** multer

## Architecture Overview

Frontend (React) calls backend (Express) APIs:
- POST /documents/upload
- GET  /documents
- GET  /documents/:id
- DELETE /documents/:id

Files stored under `backend/uploads` and metadata in SQLite `data.db`.
