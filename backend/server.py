from fastapi import FastAPI, APIRouter, Depends, HTTPException, UploadFile, Form, BackgroundTasks
from fastapi import File as FastAPIFile
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional, Dict, Any
import jwt
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
import asyncio
from io import BytesIO

# Import our models and services
from models import *
from ai_service import ai_service
from file_service import file_service

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'digital_butler')]

# Security setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')

# Create the main app
app = FastAPI(
    title="Personal Digital Butler API",
    description="AI-powered personal assistant with file management and task organization",
    version="1.0.0"
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Authentication utilities
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm="HS256")
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)

# Helper functions for database operations
async def update_document_timestamp(collection: str, doc_id: str):
    """Update document's updated_at timestamp"""
    await db[collection].update_one(
        {"id": doc_id},
        {"$set": {"updated_at": datetime.now(timezone.utc)}}
    )

async def build_conversation_context(user_id: str) -> ConversationContext:
    """Build context for AI conversations"""
    # Get recent files
    files = await db.files.find({"user_id": user_id}).limit(5).to_list(length=5)
    file_names = [f.get("original_name", "") for f in files]
    
    # Get active projects
    projects = await db.projects.find({"user_id": user_id, "status": "active"}).to_list(length=5)
    project_names = [p.get("name", "") for p in projects]
    
    # Get pending tasks
    tasks = await db.tasks.find({"user_id": user_id, "completed": False}).limit(3).to_list(length=3)
    task_titles = [t.get("title", "") for t in tasks]
    
    return ConversationContext(
        files_referenced=file_names,
        projects_referenced=project_names,
        tasks_referenced=task_titles
    )

# Authentication Routes
@api_router.post("/auth/register", response_model=UserResponse)
async def register_user(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    hashed_password = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=hashed_password
    )
    
    await db.users.insert_one(user.dict())
    return UserResponse(**user.dict())

@api_router.post("/auth/login")
async def login_user(email: str = Form(...), password: str = Form(...)):
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update last login
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"last_login": datetime.now(timezone.utc)}}
    )
    
    # Create access token
    access_token = create_access_token(data={"sub": user["id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(**user)
    }

@api_router.get("/auth/profile", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return UserResponse(**current_user.dict())

@api_router.put("/auth/profile", response_model=UserResponse)
async def update_profile(user_update: UserUpdate, current_user: User = Depends(get_current_user)):
    update_data = user_update.dict(exclude_unset=True)
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.users.update_one({"id": current_user.id}, {"$set": update_data})
    
    updated_user = await db.users.find_one({"id": current_user.id})
    return UserResponse(**updated_user)

# AI Assistant Routes
@api_router.post("/assistant/chat", response_model=ConversationResponse)
async def chat_with_assistant(
    conversation_data: ConversationCreate,
    current_user: User = Depends(get_current_user)
):
    # Build context for better AI responses
    context = await build_conversation_context(current_user.id)
    
    # Create conversation record
    conversation = Conversation(
        user_id=current_user.id,
        message=conversation_data.message,
        message_type=conversation_data.message_type,
        context=context
    )
    
    # Generate AI response
    if conversation_data.message_type == MessageType.USER:
        ai_response, response_time = await ai_service.generate_response(
            conversation_data.message, context
        )
        conversation.response = ai_response
        conversation.response_time = response_time
    
    # Save to database
    await db.conversations.insert_one(conversation.dict())
    
    return ConversationResponse(**conversation.dict())

@api_router.get("/assistant/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    limit: int = 50,
    current_user: User = Depends(get_current_user)
):
    conversations = await db.conversations.find(
        {"user_id": current_user.id}
    ).sort("created_at", -1).limit(limit).to_list(length=limit)
    
    return [ConversationResponse(**conv) for conv in conversations]

# File Management Routes
@api_router.post("/files/upload", response_model=FileResponse)
async def upload_file(
    file: UploadFile = FastAPIFile(...),
    project_id: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user)
):
    # Upload file using file service
    file_data = await file_service.upload_file(file, current_user.id, project_id)
    
    # Create file record in database
    file_record = File(
        user_id=current_user.id,
        project_id=project_id,
        **file_data
    )
    
    await db.files.insert_one(file_record.dict())
    
    # Update project file count if applicable
    if project_id:
        await db.projects.update_one(
            {"id": project_id, "user_id": current_user.id},
            {"$inc": {"file_count": 1}, "$set": {"updated_at": datetime.now(timezone.utc)}}
        )
    
    return FileResponse(**file_record.dict())

@api_router.get("/files", response_model=List[FileResponse])
async def get_files(
    project_id: Optional[str] = None,
    file_type: Optional[str] = None,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    
    if project_id:
        query["project_id"] = project_id
    if file_type:
        query["file_type"] = file_type.upper()
    
    files = await db.files.find(query).sort("created_at", -1).limit(limit).to_list(length=limit)
    return [FileResponse(**f) for f in files]

@api_router.get("/files/{file_id}/download")
async def download_file(
    file_id: str,
    current_user: User = Depends(get_current_user)
):
    # Get file record
    file_record = await db.files.find_one({"id": file_id, "user_id": current_user.id})
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    
    # Get file content
    file_content = await file_service.get_file_content(file_record["storage_path"])
    
    # Update last accessed time
    await db.files.update_one(
        {"id": file_id},
        {"$set": {"last_accessed": datetime.now(timezone.utc)}}
    )
    
    # Return file as stream
    return StreamingResponse(
        BytesIO(file_content),
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename={file_record['original_name']}"}
    )

@api_router.delete("/files/{file_id}")
async def delete_file(
    file_id: str,
    current_user: User = Depends(get_current_user)
):
    # Get file record
    file_record = await db.files.find_one({"id": file_id, "user_id": current_user.id})
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    
    # Delete physical file
    await file_service.delete_file(file_record["storage_path"])
    
    # Delete from database
    await db.files.delete_one({"id": file_id})
    
    # Update project file count if applicable
    if file_record.get("project_id"):
        await db.projects.update_one(
            {"id": file_record["project_id"], "user_id": current_user.id},
            {"$inc": {"file_count": -1}, "$set": {"updated_at": datetime.now(timezone.utc)}}
        )
    
    return {"message": "File deleted successfully"}

# Notification Routes
@api_router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(
    type_filter: Optional[NotificationType] = None,
    priority_filter: Optional[NotificationPriority] = None,
    unread_only: bool = False,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    
    if type_filter:
        query["type"] = type_filter
    if priority_filter:
        query["priority"] = priority_filter
    if unread_only:
        query["read"] = False
    
    notifications = await db.notifications.find(query).sort("created_at", -1).limit(limit).to_list(length=limit)
    return [NotificationResponse(**n) for n in notifications]

@api_router.post("/notifications", response_model=NotificationResponse)
async def create_notification(
    notification_data: NotificationCreate,
    current_user: User = Depends(get_current_user)
):
    notification = Notification(
        user_id=current_user.id,
        **notification_data.dict()
    )
    
    await db.notifications.insert_one(notification.dict())
    return NotificationResponse(**notification.dict())

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user)
):
    result = await db.notifications.update_one(
        {"id": notification_id, "user_id": current_user.id},
        {
            "$set": {
                "read": True,
                "read_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"message": "Notification marked as read"}

@api_router.put("/notifications/mark-all-read")
async def mark_all_notifications_read(current_user: User = Depends(get_current_user)):
    await db.notifications.update_many(
        {"user_id": current_user.id, "read": False},
        {
            "$set": {
                "read": True,
                "read_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    return {"message": "All notifications marked as read"}

@api_router.delete("/notifications/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user)
):
    result = await db.notifications.delete_one({"id": notification_id, "user_id": current_user.id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"message": "Notification deleted successfully"}

@api_router.get("/notifications/summary")
async def get_notification_summary(current_user: User = Depends(get_current_user)):
    # Get notification counts by type and priority
    pipeline = [
        {"$match": {"user_id": current_user.id}},
        {
            "$group": {
                "_id": {
                    "type": "$type",
                    "priority": "$priority",
                    "read": "$read"
                },
                "count": {"$sum": 1}
            }
        }
    ]
    
    results = await db.notifications.aggregate(pipeline).to_list(length=None)
    
    summary = {
        "total": 0,
        "unread": 0,
        "high_priority": 0,
        "by_type": {},
        "by_priority": {}
    }
    
    for result in results:
        count = result["count"]
        type_name = result["_id"]["type"]
        priority = result["_id"]["priority"]
        read = result["_id"]["read"]
        
        summary["total"] += count
        
        if not read:
            summary["unread"] += count
            if priority == "high":
                summary["high_priority"] += count
        
        if type_name not in summary["by_type"]:
            summary["by_type"][type_name] = 0
        summary["by_type"][type_name] += count
        
        if priority not in summary["by_priority"]:
            summary["by_priority"][priority] = 0
        summary["by_priority"][priority] += count
    
    return summary

# Project Management Routes
@api_router.get("/projects", response_model=List[ProjectResponse])
async def get_projects(
    status_filter: Optional[ProjectStatus] = None,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    if status_filter:
        query["status"] = status_filter
    
    projects = await db.projects.find(query).sort("created_at", -1).to_list(length=100)
    return [ProjectResponse(**p) for p in projects]

@api_router.post("/projects", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user)
):
    project = Project(
        user_id=current_user.id,
        **project_data.dict()
    )
    
    await db.projects.insert_one(project.dict())
    return ProjectResponse(**project.dict())

@api_router.put("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    current_user: User = Depends(get_current_user)
):
    update_data = project_update.dict(exclude_unset=True)
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    result = await db.projects.update_one(
        {"id": project_id, "user_id": current_user.id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    updated_project = await db.projects.find_one({"id": project_id})
    return ProjectResponse(**updated_project)

@api_router.delete("/projects/{project_id}")
async def delete_project(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    # Delete project files first
    await db.files.delete_many({"project_id": project_id, "user_id": current_user.id})
    
    # Delete project tasks
    await db.tasks.delete_many({"project_id": project_id, "user_id": current_user.id})
    
    # Delete project
    result = await db.projects.delete_one({"id": project_id, "user_id": current_user.id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted successfully"}

# Task Management Routes  
@api_router.get("/tasks", response_model=List[TaskResponse])
async def get_tasks(
    project_id: Optional[str] = None,
    completed: Optional[bool] = None,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    if project_id:
        query["project_id"] = project_id
    if completed is not None:
        query["completed"] = completed
    
    tasks = await db.tasks.find(query).sort("created_at", -1).to_list(length=100)
    return [TaskResponse(**t) for t in tasks]

@api_router.post("/tasks", response_model=TaskResponse)
async def create_task(
    task_data: TaskCreate,
    current_user: User = Depends(get_current_user)
):
    task = Task(
        user_id=current_user.id,
        **task_data.dict()
    )
    
    await db.tasks.insert_one(task.dict())
    
    # Update project task count if applicable
    if task.project_id:
        await db.projects.update_one(
            {"id": task.project_id, "user_id": current_user.id},
            {"$inc": {"task_count": 1}, "$set": {"updated_at": datetime.now(timezone.utc)}}
        )
    
    return TaskResponse(**task.dict())

@api_router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    task_update: TaskUpdate,
    current_user: User = Depends(get_current_user)
):
    # Get current task to check completion status change
    current_task = await db.tasks.find_one({"id": task_id, "user_id": current_user.id})
    if not current_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = task_update.dict(exclude_unset=True)
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    # Handle completion status change
    if "completed" in update_data and update_data["completed"] != current_task["completed"]:
        if update_data["completed"]:
            update_data["completed_at"] = datetime.now(timezone.utc)
            # Update project completed task count
            if current_task.get("project_id"):
                await db.projects.update_one(
                    {"id": current_task["project_id"], "user_id": current_user.id},
                    {"$inc": {"completed_tasks": 1}, "$set": {"updated_at": datetime.now(timezone.utc)}}
                )
        else:
            update_data["completed_at"] = None
            # Decrease project completed task count
            if current_task.get("project_id"):
                await db.projects.update_one(
                    {"id": current_task["project_id"], "user_id": current_user.id},
                    {"$inc": {"completed_tasks": -1}, "$set": {"updated_at": datetime.now(timezone.utc)}}
                )
    
    await db.tasks.update_one(
        {"id": task_id, "user_id": current_user.id},
        {"$set": update_data}
    )
    
    updated_task = await db.tasks.find_one({"id": task_id})
    return TaskResponse(**updated_task)

# Dashboard Routes
@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    # Get task statistics
    total_tasks = await db.tasks.count_documents({"user_id": current_user.id})
    completed_tasks = await db.tasks.count_documents({"user_id": current_user.id, "completed": True})
    
    # Get file count
    total_files = await db.files.count_documents({"user_id": current_user.id})
    
    # Get notification statistics
    total_notifications = await db.notifications.count_documents({"user_id": current_user.id})
    unread_notifications = await db.notifications.count_documents({"user_id": current_user.id, "read": False})
    
    # Get active projects count
    active_projects = await db.projects.count_documents({"user_id": current_user.id, "status": "active"})
    
    # Calculate daily progress (based on completed tasks today)
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_completed = await db.tasks.count_documents({
        "user_id": current_user.id,
        "completed": True,
        "completed_at": {"$gte": today_start}
    })
    
    today_total = await db.tasks.count_documents({
        "user_id": current_user.id,
        "created_at": {"$gte": today_start}
    })
    
    daily_progress = int((today_completed / today_total * 100)) if today_total > 0 else 0
    
    return DashboardStats(
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        total_files=total_files,
        total_notifications=total_notifications,
        unread_notifications=unread_notifications,
        active_projects=active_projects,
        daily_progress=daily_progress
    )

@api_router.get("/dashboard/recent-files", response_model=List[FileResponse])
async def get_recent_files(
    limit: int = 5,
    current_user: User = Depends(get_current_user)
):
    files = await db.files.find({"user_id": current_user.id}).sort("updated_at", -1).limit(limit).to_list(length=limit)
    return [FileResponse(**f) for f in files]

@api_router.post("/dashboard/voice-report", response_model=VoiceReportResponse)
async def generate_voice_report(
    report_request: VoiceReportRequest,
    current_user: User = Depends(get_current_user)
):
    # Get dashboard stats
    stats_data = await get_dashboard_stats(current_user)
    
    # Get notifications if requested
    notifications = []
    if report_request.include_notifications:
        notifications = await db.notifications.find({"user_id": current_user.id, "read": False}).limit(10).to_list(length=10)
    
    # Get files if requested  
    files = []
    if report_request.include_files:
        files = await db.files.find({"user_id": current_user.id}).limit(5).to_list(length=5)
    
    # Get projects if requested
    projects = []
    if report_request.include_projects:
        projects = await db.projects.find({"user_id": current_user.id, "status": "active"}).to_list(length=5)
    
    # Generate voice report using AI
    report_text = await ai_service.generate_voice_report(
        stats_data.dict(), notifications, files, projects
    )
    
    # Extract summary points
    summary_points = [
        f"Tasks: {stats_data.completed_tasks}/{stats_data.total_tasks} completed",
        f"Files: {stats_data.total_files} in workspace",
        f"Notifications: {stats_data.unread_notifications} unread",
        f"Projects: {stats_data.active_projects} active"
    ]
    
    # Extract priority items
    priority_items = []
    high_priority_notifications = [n for n in notifications if n.get("priority") == "high"]
    for notification in high_priority_notifications[:3]:
        priority_items.append(notification.get("title", ""))
    
    return VoiceReportResponse(
        report_text=report_text,
        summary_points=summary_points,
        priority_items=priority_items
    )

# Health check route
@api_router.get("/")
async def root():
    return {"message": "Personal Digital Butler API is running", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Startup event to initialize database indices
@app.on_event("startup")
async def startup_db():
    """Initialize database indices for better performance"""
    try:
        # Create indices for better query performance
        await db.users.create_index("email", unique=True)
        await db.files.create_index([("user_id", 1), ("created_at", -1)])
        await db.notifications.create_index([("user_id", 1), ("read", 1), ("created_at", -1)])
        await db.conversations.create_index([("user_id", 1), ("created_at", -1)])
        await db.projects.create_index([("user_id", 1), ("status", 1)])
        await db.tasks.create_index([("user_id", 1), ("completed", 1), ("due_date", 1)])
        
        logger.info("Database indices created successfully")
        
        # Initialize AI service
        logger.info("AI service initialized")
        
    except Exception as e:
        logger.error(f"Startup error: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    """Close database connection on shutdown"""
    try:
        client.close()
        logger.info("Database connection closed")
    except Exception as e:
        logger.error(f"Shutdown error: {e}")

# Background task for periodic cleanup
async def cleanup_orphaned_files():
    """Periodic cleanup of orphaned files"""
    try:
        # Get all file paths from database
        all_files = await db.files.find({}, {"storage_path": 1}).to_list(length=None)
        valid_paths = [f["storage_path"] for f in all_files]
        
        # Clean up orphaned files
        cleaned_count = file_service.cleanup_orphaned_files(valid_paths)
        logger.info(f"Cleaned up {cleaned_count} orphaned files")
        
    except Exception as e:
        logger.error(f"Cleanup error: {e}")

# Schedule cleanup task (you can set this up with a task scheduler)
# asyncio.create_task(cleanup_orphaned_files()) - uncomment for production

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
