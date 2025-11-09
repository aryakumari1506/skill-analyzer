import axios from "axios";

const BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:5000";

// Create an Axios instance
export const api = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// --- Interceptor for JWT Token ---
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Changed from access_token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("userType");
      console.warn("Authentication failed or token expired");
    }
    
    if (!error.response) {
      error.message = "Network error - please check your connection";
    }
    
    console.error('Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// --- Auth Endpoints ---
// ...existing imports and setup...

export const login = async (credentials) => {
  try {
    console.log('Login attempt with:', credentials);
    
    const response = await api.post('/api/auth/login', credentials);
    console.log('Server response:', response.data);

    // Match the server's response format
    if (response.data.ok && response.data.access_token) {
      // Store auth data
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('userType', response.data.user.userType);
      localStorage.setItem('email', response.data.user.email);
      
      return {
        status: 'success',
        data: {
          token: response.data.access_token,
          user: response.data.user
        }
      };
    } else {
      throw new Error('Invalid response format from server');
    }
  } catch (error) {
    console.error('Login error:', error.response?.data || error.message);
    throw error;
  }
};

export const signup = async (payload) => {
  try {
    const response = await api.post("/api/auth/signup", payload);
    console.log('Signup response:', response);
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userType', response.data.userType);
      localStorage.setItem('email', payload.email);
    }
    
    return response;
  } catch (error) {
    console.error('Signup error:', error.response?.data || error.message);
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userType");
  localStorage.removeItem("email");
};

export const getCurrentUser = () => api.get("/api/auth/me");

// --- Skills Endpoints ---
export const listSkills = () => api.get("/api/skills");
export const addSkill = (payload) => api.post("/api/skills/add", payload);
export const removeSkill = (payload) => api.post("/api/skills/remove", payload);
export const getSkillSuggestions = (query) => 
  api.get(`/api/skills/suggestions?query=${encodeURIComponent(query)}`);
export const getAllSkills = () => api.get("/api/skills/all");
export const mapSkill = (payload) => api.post("/api/skills/map", payload);

// --- Resume Endpoints ---
export const uploadResume = (formData) =>
  api.post("/api/resume/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });

// --- Analysis Endpoints ---
export const evaluateSkills = (payload) => 
  api.post("/api/analysis/evaluate", payload);
export const getAnalysisHistory = () => api.get("/api/history");
export const analyzeATSScore = (payload) =>
  api.post("/api/ats/analyze", payload);

// --- Job Related Endpoints ---
export const searchJobs = (skills) =>
  api.post("/api/jobs/search", { skills });
export const getJobOutlook = (job_title) =>
  api.post("/api/job_outlook", { job_title });
export const postJob = (jobData) => 
  api.post('/api/jobs', jobData);
export const getJobs = () => 
  api.get('/api/jobs');

// --- Utility Endpoints ---
export const ping = () => api.get("/api/ping");

export default {
  // Auth
  signup,
  login,
  logout,
  getCurrentUser,
  
  // Skills
  listSkills,
  addSkill,
  removeSkill,
  getSkillSuggestions,
  getAllSkills,
  mapSkill,
  
  // Resume
  uploadResume,
  
  // Analysis
  evaluateSkills,
  getAnalysisHistory,
  analyzeATSScore,
  
  // Jobs
  searchJobs,
  getJobOutlook,
  postJob,
  getJobs,
  
  // Utility
  ping,
};

