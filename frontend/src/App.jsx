import React from "react";
import { useEffect, useState } from 'react';
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  getDownloadUrl,
} from './api';

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await fetchDocuments();
      setDocuments(data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      setMessage('Only PDF files are allowed.');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    setMessage('');
    setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setMessage('Please select a PDF file to upload.');
      return;
    }

    try {
      setLoading(true);
      setMessage('Uploading...');
      await uploadDocument(selectedFile);
      setMessage('File uploaded successfully!');
      setSelectedFile(null);
      e.target.reset();
      await loadDocuments();
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Upload failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      setLoading(true);
      await deleteDocument(id);
      setMessage('Document deleted successfully');
      await loadDocuments();
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Delete failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Patient Medical Document Portal</h1>

      <form onSubmit={handleUpload} style={styles.form}>
        <label style={styles.label}>
          Upload PDF:
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            style={styles.input}
          />
        </label>
        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Please wait...' : 'Upload'}
        </button>
      </form>

      {message && <p style={styles.message}>{message}</p>}

      <h2 style={styles.subtitle}>Uploaded Documents</h2>
      {loading && documents.length === 0 && <p>Loading documents...</p>}
      {documents.length === 0 && !loading && <p>No documents uploaded yet.</p>}

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>ID</th>
            <th style={styles.th}>Filename</th>
            <th style={styles.th}>Size (KB)</th>
            <th style={styles.th}>Uploaded At</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id}>
              <td style={styles.td}>{doc.id}</td>
              <td style={styles.td}>{doc.filename}</td>
              <td style={styles.td}>{(doc.filesize / 1024).toFixed(2)}</td>
              <td style={styles.td}>
                {new Date(doc.created_at).toLocaleString()}
              </td>
              <td style={styles.td}>
                <a
                  href={getDownloadUrl(doc.id)}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.link}
                >
                  Download
                </a>
                <button
                  onClick={() => handleDelete(doc.id)}
                  style={styles.deleteButton}
                  disabled={loading}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  title: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  subtitle: {
    marginTop: '30px',
    marginBottom: '10px',
  },
  form: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    marginBottom: '15px',
    flexWrap: 'wrap',
  },
  label: {
    fontWeight: '500',
  },
  input: {
    marginLeft: '8px',
  },
  button: {
    padding: '8px 16px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#2563eb',
    color: 'white',
    fontWeight: '600',
  },
  message: {
    marginTop: '5px',
    color: '#2563eb',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '10px',
  },
  th: {
    borderBottom: '1px solid #e5e7eb',
    textAlign: 'left',
    padding: '8px',
    fontSize: '14px',
  },
  td: {
    borderBottom: '1px solid #f3f4f6',
    padding: '8px',
    fontSize: '14px',
  },
  link: {
    marginRight: '8px',
    textDecoration: 'none',
    color: '#10b981',
    fontWeight: '500',
  },
  deleteButton: {
    padding: '4px 8px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#ef4444',
    color: 'white',
    fontSize: '12px',
  },
};

export default App;
