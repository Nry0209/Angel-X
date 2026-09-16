import { api } from "@/lib/api";
export const getAllStartups = () => api.get("/startups").then((r) => r.data);
export const getStartupDirectory = (filters = {}) => api.get("/startups/directory", { params: filters }).then((r) => r.data);
export const getStartupById = (id) => api.get(`/startups/${id}`).then((r) => r.data);
export const updateStartupAdmin = (id, data) => api.put(`/startups/${id}`, data).then((r) => r.data);
