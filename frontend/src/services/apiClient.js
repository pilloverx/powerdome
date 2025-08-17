import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: API,
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Dashboard APIs
  async getDashboardStats() {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  },

  async getRecentFiles(limit = 5) {
    const response = await apiClient.get('/dashboard/recent-files', {
      params: { limit }
    });
    return response.data;
  },

  async generateVoiceReport(options = {}) {
    const response = await apiClient.post('/dashboard/voice-report', {
      include_tasks: true,
      include_notifications: true,
      include_files: true,
      include_projects: true,
      ...options
    });
    return response.data;
  },

  // Assistant APIs
  async sendMessage(message) {
    const response = await apiClient.post('/assistant/chat', {
      message,
      message_type: 'user'
    });
    return response.data;
  },

  async getConversations(limit = 50) {
    const response = await apiClient.get('/assistant/conversations', {
      params: { limit }
    });
    return response.data;
  },

  // File Management APIs
  async uploadFile(file, projectId = null) {
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) {
      formData.append('project_id', projectId);
    }

    const response = await apiClient.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log('Upload progress:', progress);
        // You can dispatch a custom event here for progress tracking
      }
    });
    return response.data;
  },

  async getFiles(filters = {}) {
    const response = await apiClient.get('/files', {
      params: filters
    });
    return response.data;
  },

  async downloadFile(fileId) {
    const response = await apiClient.get(`/files/${fileId}/download`, {
      responseType: 'blob'
    });
    return response;
  },

  async deleteFile(fileId) {
    const response = await apiClient.delete(`/files/${fileId}`);
    return response.data;
  },

  // Notification APIs
  async getNotifications(filters = {}) {
    const response = await apiClient.get('/notifications', {
      params: filters
    });
    return response.data;
  },

  async createNotification(notificationData) {
    const response = await apiClient.post('/notifications', notificationData);
    return response.data;
  },

  async markNotificationRead(notificationId) {
    const response = await apiClient.put(`/notifications/${notificationId}/read`);
    return response.data;
  },

  async markAllNotificationsRead() {
    const response = await apiClient.put('/notifications/mark-all-read');
    return response.data;
  },

  async deleteNotification(notificationId) {
    const response = await apiClient.delete(`/notifications/${notificationId}`);
    return response.data;
  },

  async getNotificationSummary() {
    const response = await apiClient.get('/notifications/summary');
    return response.data;
  },

  // Project Management APIs
  async getProjects(statusFilter = null) {
    const params = {};
    if (statusFilter) {
      params.status_filter = statusFilter;
    }
    
    const response = await apiClient.get('/projects', { params });
    return response.data;
  },

  async createProject(projectData) {
    const response = await apiClient.post('/projects', projectData);
    return response.data;
  },

  async updateProject(projectId, projectData) {
    const response = await apiClient.put(`/projects/${projectId}`, projectData);
    return response.data;
  },

  async deleteProject(projectId) {
    const response = await apiClient.delete(`/projects/${projectId}`);
    return response.data;
  },

  // Task Management APIs
  async getTasks(filters = {}) {
    const response = await apiClient.get('/tasks', {
      params: filters
    });
    return response.data;
  },

  async createTask(taskData) {
    const response = await apiClient.post('/tasks', taskData);
    return response.data;
  },

  async updateTask(taskId, taskData) {
    const response = await apiClient.put(`/tasks/${taskId}`, taskData);
    return response.data;
  },

  async deleteTask(taskId) {
    const response = await apiClient.delete(`/tasks/${taskId}`);
    return response.data;
  }
};

export default apiClient;