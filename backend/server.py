from fastapi import FastAPI, APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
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
    file: UploadFile = File(...),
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

# Include the router in the main app
app.include_router(api_router)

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
