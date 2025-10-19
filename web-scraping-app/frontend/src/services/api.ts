import axios from "axios";

const API_BASE_URL = "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  register: (data: {
    email: string;
    password: string;
    name: string;
    role: string;
  }) => api.post("/auth/register", data),
  getProfile: () => api.get("/auth/me"),
};

export const jobsAPI = {
  getJobs: (params?: { page?: number; limit?: number }) =>
    api.get("/scraping/jobs", { params }),
  getJob: (id: string) => api.get(`/scraping/jobs/${id}`),
  createJob: (data: any) => api.post("/scraping/jobs", data),
  updateJob: (id: string, data: any) => api.put(`/scraping/jobs/${id}`, data),
  deleteJob: (id: string) => api.delete(`/scraping/jobs/${id}`),
  cancelJob: (id: string) => api.post(`/scraping/jobs/${id}/cancel`),
  rerunJob: (id: string) => api.post(`/scraping/jobs/${id}/rerun`),
  getJobResults: (id: string, params?: { page?: number; limit?: number }) =>
    api.get(`/scraping/jobs/${id}/results`, { params }),
  getJobsStats: () => api.get("/scraping/jobs/stats"),
};

export default api;
