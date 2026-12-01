
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5289",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach the logged-in user's JWT.
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
