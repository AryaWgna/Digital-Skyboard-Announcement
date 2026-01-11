import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9001/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Flight API
export const fetchFlights = async (params?: {
    status?: string;
    date?: string;
    search?: string;
    page?: number;
    per_page?: number;
}) => {
    try {
        const response = await api.get('/flights', { params });
        return response.data;
    } catch (error) {
        console.error('Error fetching flights:', error);
        return null;
    }
};

export const fetchFlightStats = async () => {
    try {
        const response = await api.get('/flights/stats');
        return response.data;
    } catch (error) {
        console.error('Error fetching flight stats:', error);
        return null;
    }
};

export const createFlight = async (data: any) => {
    try {
        const response = await api.post('/flights', data);
        return response.data;
    } catch (error) {
        console.error('Error creating flight:', error);
        throw error;
    }
};

export const updateFlight = async (id: number, data: any) => {
    try {
        const response = await api.put(`/flights/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error updating flight:', error);
        throw error;
    }
};

export const updateFlightStatus = async (id: number, status: string) => {
    try {
        const response = await api.patch(`/flights/${id}/status`, { status });
        return response.data;
    } catch (error) {
        console.error('Error updating flight status:', error);
        throw error;
    }
};

export const deleteFlight = async (id: number) => {
    try {
        const response = await api.delete(`/flights/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting flight:', error);
        throw error;
    }
};

// Airline API
export const fetchAirlines = async (activeOnly: boolean = false) => {
    try {
        const response = await api.get('/airlines', { params: { active_only: activeOnly } });
        return response.data;
    } catch (error) {
        console.error('Error fetching airlines:', error);
        return null;
    }
};

// Settings API
export const fetchAirportInfo = async () => {
    try {
        const response = await api.get('/settings/airport-info');
        return response.data;
    } catch (error) {
        console.error('Error fetching airport info:', error);
        return null;
    }
};

export const fetchRunningText = async () => {
    try {
        const response = await api.get('/settings/running-text');
        return response.data;
    } catch (error) {
        console.error('Error fetching running text:', error);
        return null;
    }
};

// Auth API
export const login = async (email: string, password: string) => {
    try {
        const response = await api.post('/login', { email, password });
        if (response.data.success && response.data.data.token) {
            localStorage.setItem('auth_token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        return response.data;
    } catch (error) {
        console.error('Error logging in:', error);
        throw error;
    }
};

export const logout = async () => {
    try {
        await api.post('/logout');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        return { success: true };
    } catch (error) {
        console.error('Error logging out:', error);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        return { success: true };
    }
};

export const getUser = async () => {
    try {
        const response = await api.get('/me');
        return response.data;
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
};

// Promos API (public)
export const fetchPromos = async () => {
    try {
        const response = await api.get('/promos');
        return response.data;
    } catch (error) {
        console.error('Error fetching promos:', error);
        return null;
    }
};

export default api;
