# Personal Digital Butler - Backend Integration Contracts

## API Contracts Overview

### 1. Authentication & User Management
```
POST /api/auth/register - User registration
POST /api/auth/login - User login  
GET /api/auth/profile - Get user profile
PUT /api/auth/profile - Update user profile
```

### 2. AI Assistant Integration (Hugging Face)
```
POST /api/assistant/chat - Send message to AI assistant
GET /api/assistant/conversations - Get conversation history
POST /api/assistant/voice-synthesis - Text-to-speech conversion
POST /api/assistant/voice-recognition - Speech-to-text conversion
PUT /api/assistant/settings - Update assistant settings
```

### 3. File Management & Storage
```
POST /api/files/upload - File upload with chunking support
GET /api/files - List user files with filtering
GET /api/files/:id - Get specific file details
DELETE /api/files/:id - Delete file
PUT /api/files/:id - Update file metadata
GET /api/files/:id/download - Download file
POST /api/files/analyze - AI file content analysis
```

### 4. Notification System
```
GET /api/notifications - Get user notifications
POST /api/notifications - Create notification
PUT /api/notifications/:id/read - Mark notification as read
PUT /api/notifications/mark-all-read - Mark all as read
DELETE /api/notifications/:id - Delete notification
GET /api/notifications/summary - Get notification summary for voice
```

### 5. Project Management
```
GET /api/projects - Get user projects
POST /api/projects - Create new project
PUT /api/projects/:id - Update project
DELETE /api/projects/:id - Delete project
GET /api/projects/:id/files - Get project files
POST /api/projects/:id/tasks - Add task to project
```

### 6. Dashboard & Analytics
```
GET /api/dashboard/stats - Get dashboard statistics
GET /api/dashboard/tasks - Get today's tasks
GET /api/dashboard/recent-files - Get recent files
GET /api/dashboard/events - Get upcoming events
POST /api/dashboard/voice-report - Generate voice status report
```

## Database Models

### User Model
- id, email, name, password_hash
- assistant_settings (check_in_interval, voice_enabled, etc.)
- created_at, updated_at

### Conversation Model  
- id, user_id, message, response, timestamp, message_type
- context_data (files, projects referenced)

### File Model
- id, user_id, project_id, filename, original_name, file_type, file_size
- storage_path, upload_date, last_accessed, metadata

### Notification Model
- id, user_id, title, content, type, priority, read_status
- created_at, action_url

### Project Model
- id, user_id, name, description, status, progress, deadline
- team_members, created_at, updated_at

### Task Model
- id, user_id, project_id, title, description, priority, completed
- due_date, created_at, completed_at

## Frontend Integration Points

### Mock Data Replacement:
1. **mockDashboardData** → Replace with API calls to `/api/dashboard/*`
2. **AssistantContext** → Integrate with `/api/assistant/*` endpoints
3. **File operations** → Connect to `/api/files/*` endpoints  
4. **Notification management** → Use `/api/notifications/*` endpoints

### AI Integration Features:
1. **Hugging Face Models**:
   - Text generation: `microsoft/DialoGPT-large` for conversations
   - Summarization: `facebook/bart-large-cnn` for status reports
   - Text classification: `cardiffnlp/twitter-roberta-base-sentiment` for priority detection

2. **Voice Integration**:
   - Browser Speech Synthesis API (already implemented)
   - Browser Speech Recognition API (already implemented)
   - Server-side text processing for better responses

### File System Integration:
1. **Storage Strategy**:
   - Local filesystem with organized directory structure
   - File metadata in MongoDB
   - Support for chunked uploads
   - File type validation and processing

2. **File Operations**:
   - Upload with progress tracking
   - Download with streaming
   - File preview generation  
   - AI-powered file content analysis

## Implementation Priority:
1. Database models and basic CRUD operations
2. AI assistant integration with Hugging Face
3. File upload and storage system
4. Notification system with real-time updates
5. Dashboard API with real statistics
6. Project management functionality

## Environment Variables Needed:
- `HUGGING_FACE_API_KEY` (for AI integration)
- `JWT_SECRET` (for authentication)
- `FILE_UPLOAD_PATH` (for file storage)
- `MAX_FILE_SIZE` (upload limits)