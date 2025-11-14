import axios from 'axios';

// Sesuaikan URL ini dengan backend Laravel Anda
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false, // Penting untuk otentikasi (nanti)
});

export default apiClient;