import axios from 'axios';

// En développement, l'URL est souvent localhost:3000
// Vous pouvez aussi utiliser une variable d'environnement VITE_API_URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
