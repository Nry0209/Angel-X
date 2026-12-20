import { create } from "zustand";
const STORAGE_KEY = "angelx_auth";
const normalizeUser = (user) => user ? { ...user, id: user.id || user.user_id } : null;
const loadInitial = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return { token: null, user: null };
        const stored = JSON.parse(raw);
        return { ...stored, user: normalizeUser(stored.user) };
    }
    catch {
        return { token: null, user: null };
    }
};
const persist = (token, user) => {
    if (token && user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    }
    else {
        localStorage.removeItem(STORAGE_KEY);
    }
};
const initial = loadInitial();
export const useAuthStore = create((set, get) => ({
    token: initial.token,
    user: initial.user,
    isAuthenticated: Boolean(initial.token),
    setAuth: (token, user) => {
        const normalizedUser = normalizeUser(user);
        persist(token, normalizedUser);
        set({ token, user: normalizedUser, isAuthenticated: true });
    },
    updateUser: (partial) => {
        const current = get().user;
        if (!current)
            return;
        const updated = { ...current, ...partial };
        persist(get().token, updated);
        set({ user: updated });
    },
    logout: () => {
        persist(null, null);
        set({ token: null, user: null, isAuthenticated: false });
    },
}));
