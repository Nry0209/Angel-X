import axios from "axios";
import { useAuthStore } from "@/store/authStore";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
export const SERVER_BASE_URL = import.meta.env.VITE_SERVER_BASE_URL || "http://localhost:5000";
export const api = axios.create({
    baseURL: API_BASE_URL,
});
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        useAuthStore.getState().logout();
    }
    return Promise.reject(error);
});
export const fileUrl = (path) => {
    if (!path)
        return "";
    if (path.startsWith("http"))
        return path;
    return `${SERVER_BASE_URL}${path}`;
};
export const getErrorMessage = (error, fallback = "Something went wrong") => {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message || fallback;
    }
    return fallback;
};
