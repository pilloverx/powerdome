from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from enum import Enum
import uuid

# Enums for consistent data types
class NotificationType(str, Enum):
    EMAIL = "email"
    CALENDAR = "calendar" 
    TASK = "task"
    SYSTEM = "system"
    FILE = "file"
    TEAM = "team"

class NotificationPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class ProjectStatus(str, Enum):
    PLANNING = "planning"
    ACTIVE = "active"
    COMPLETED = "completed"
    OVERDUE = "overdue"

class MessageType(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"

# Base Models
class BaseDocument(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# User Models
class AssistantSettings(BaseModel):
    assistant_name: str = "Digital Butler"
    proactive_mode: bool = True
    check_in_interval: int = 30  # minutes
    voice_enabled: bool = True
    voice_volume: int = 80
    speech_rate: int = 90
    voice_gender: str = "female"
    smart_suggestions: bool = True
    
class NotificationSettings(BaseModel):
    email_notifications: bool = True
    push_notifications: bool = True
    calendar_reminders: bool = True
    task_deadlines: bool = True
    quiet_hours_enabled: bool = True
    quiet_start: str = "22:00"
    quiet_end: str = "07:00"

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    assistant_settings: Optional[AssistantSettings] = None
    notification_settings: Optional[NotificationSettings] = None

class User(BaseDocument):
    email: EmailStr
    name: str
    password_hash: str
    assistant_settings: AssistantSettings = Field(default_factory=AssistantSettings)
    notification_settings: NotificationSettings = Field(default_factory=NotificationSettings)
    last_login: Optional[datetime] = None
    is_active: bool = True

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    name: str
    assistant_settings: AssistantSettings
    notification_settings: NotificationSettings
    last_login: Optional[datetime]
    created_at: datetime

# File Models
class FileMetadata(BaseModel):
    width: Optional[int] = None
    height: Optional[int] = None
    duration: Optional[float] = None  # for videos/audio
    pages: Optional[int] = None  # for PDFs
    ai_summary: Optional[str] = None
    ai_tags: List[str] = Field(default_factory=list)

class FileCreate(BaseModel):
    filename: str
    original_name: str
    file_type: str
    file_size: int
    project_id: Optional[str] = None

class File(BaseDocument):
    user_id: str
    project_id: Optional[str] = None
    filename: str  # stored filename
    original_name: str  # user's original filename
    file_type: str
    file_size: int
    storage_path: str
    metadata: FileMetadata = Field(default_factory=FileMetadata)
    last_accessed: Optional[datetime] = None
    upload_progress: float = 100.0  # percentage

class FileResponse(BaseModel):
    id: str
    filename: str
    original_name: str
    file_type: str
    file_size: int
    project_id: Optional[str]
    metadata: FileMetadata
    last_accessed: Optional[datetime]
    upload_progress: float
    created_at: datetime
    updated_at: datetime

# Conversation Models
class ConversationContext(BaseModel):
    files_referenced: List[str] = Field(default_factory=list)
    projects_referenced: List[str] = Field(default_factory=list)
    tasks_referenced: List[str] = Field(default_factory=list)
    intent: Optional[str] = None
    sentiment: Optional[str] = None

class ConversationCreate(BaseModel):
    message: str
    message_type: MessageType = MessageType.USER

class Conversation(BaseDocument):
    user_id: str
    message: str
    response: Optional[str] = None
    message_type: MessageType
    context: ConversationContext = Field(default_factory=ConversationContext)
    response_time: Optional[float] = None  # AI response time in seconds
    requires_response: bool = True

class ConversationResponse(BaseModel):
    id: str
    message: str
    response: Optional[str]
    message_type: MessageType
    context: ConversationContext
    created_at: datetime
    response_time: Optional[float]

# Notification Models  
class NotificationCreate(BaseModel):
    title: str
    content: str
    type: NotificationType
    priority: NotificationPriority = NotificationPriority.MEDIUM
    action_url: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class Notification(BaseDocument):
    user_id: str
    title: str
    content: str
    type: NotificationType
    priority: NotificationPriority
    read: bool = False
    action_url: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    read_at: Optional[datetime] = None

class NotificationResponse(BaseModel):
    id: str
    title: str
    content: str
    type: NotificationType
    priority: NotificationPriority
    read: bool
    action_url: Optional[str]
    metadata: Optional[Dict[str, Any]]
    created_at: datetime
    read_at: Optional[datetime]

# Project Models
class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    status: ProjectStatus = ProjectStatus.PLANNING
    deadline: Optional[datetime] = None
    team_members: List[str] = Field(default_factory=list)

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ProjectStatus] = None
    progress: Optional[int] = None  # 0-100
    deadline: Optional[datetime] = None
    team_members: Optional[List[str]] = None

class Project(BaseDocument):
    user_id: str
    name: str
    description: Optional[str] = None
    status: ProjectStatus
    progress: int = 0  # 0-100
    deadline: Optional[datetime] = None
    team_members: List[str] = Field(default_factory=list)
    file_count: int = 0
    task_count: int = 0
    completed_tasks: int = 0

class ProjectResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    status: ProjectStatus
    progress: int
    deadline: Optional[datetime]
    team_members: List[str]
    file_count: int
    task_count: int
    completed_tasks: int
    created_at: datetime
    updated_at: datetime

# Task Models
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    project_id: Optional[str] = None
    priority: NotificationPriority = NotificationPriority.MEDIUM
    due_date: Optional[datetime] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[NotificationPriority] = None
    due_date: Optional[datetime] = None
    completed: Optional[bool] = None

class Task(BaseDocument):
    user_id: str
    project_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    priority: NotificationPriority
    completed: bool = False
    due_date: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    project_id: Optional[str]
    priority: NotificationPriority
    completed: bool
    due_date: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

# Dashboard Models
class DashboardStats(BaseModel):
    total_tasks: int
    completed_tasks: int
    total_files: int
    total_notifications: int
    unread_notifications: int
    active_projects: int
    daily_progress: int  # 0-100 percentage

class VoiceReportRequest(BaseModel):
    include_tasks: bool = True
    include_notifications: bool = True
    include_files: bool = True
    include_projects: bool = True

class VoiceReportResponse(BaseModel):
    report_text: str
    summary_points: List[str]
    priority_items: List[str]