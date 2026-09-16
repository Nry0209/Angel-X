import { api } from "@/lib/api";
export const getMyConnections = () => api.get("/connections/mine").then((r) => r.data);
export const getAllConnections = (status) => api.get("/connections/all", { params: status ? { status } : {} }).then((r) => r.data);
export const createConnectionRequest = (target, reason) => api.post("/connections", { target, reason }).then((r) => r.data);
export const approveConnection = (id) => api.put(`/connections/${id}/approve`).then((r) => r.data);
export const rejectConnection = (id) => api.put(`/connections/${id}/reject`).then((r) => r.data);
