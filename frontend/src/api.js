import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

export async function fetchDocuments() {
  const res = await fetch(`${API_BASE_URL}/documents`);
  if (!res.ok) throw new Error('Failed to fetch documents');
  return res.json();
}

// upload file with progress callback (progress: 0..100)
export async function uploadDocument(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await axios.post(`${API_BASE_URL}/documents/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return res.data;
}

export async function deleteDocument(id) {
  const res = await fetch(`${API_BASE_URL}/documents/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Delete failed');
  }
  return res.json();
}

export function getDownloadUrl(id) {
  return `${API_BASE_URL}/documents/${id}`;
}
