import os
import shutil
import mimetypes
import hashlib
from pathlib import Path
from typing import Dict, List, Optional, Tuple, BinaryIO
import aiofiles
import aiofiles.os
from fastapi import UploadFile, HTTPException
from PIL import Image, UnidentifiedImageError
import pymongo.errors
import logging

logger = logging.getLogger(__name__)

class FileStorageService:
    """Service for handling file uploads, storage, and management"""
    
    def __init__(self, base_upload_path: str = "/app/uploads"):
        self.base_path = Path(base_upload_path)
        self.base_path.mkdir(exist_ok=True, parents=True)
        
        # File type configurations
        self.allowed_extensions = {
            'documents': ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.odt'],
            'images': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.webp'],
            'videos': ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'],
            'audio': ['.mp3', '.wav', '.flac', '.aac', '.ogg'],
            'spreadsheets': ['.xlsx', '.xls', '.csv', '.ods'],
            'presentations': ['.pptx', '.ppt', '.odp']
        }
        
        self.max_file_sizes = {
            'documents': 50 * 1024 * 1024,  # 50MB
            'images': 20 * 1024 * 1024,     # 20MB
            'videos': 500 * 1024 * 1024,    # 500MB
            'audio': 100 * 1024 * 1024,     # 100MB
            'spreadsheets': 25 * 1024 * 1024, # 25MB
            'presentations': 50 * 1024 * 1024  # 50MB
        }
        
    def _get_file_category(self, filename: str) -> str:
        """Determine file category based on extension"""
        ext = Path(filename).suffix.lower()
        
        for category, extensions in self.allowed_extensions.items():
            if ext in extensions:
                return category
        return 'other'
    
    def _generate_unique_filename(self, original_filename: str, user_id: str) -> str:
        """Generate unique filename to prevent conflicts"""
        # Create hash from user_id and current timestamp
        timestamp = str(int(os.path.getctime(__file__) if os.path.exists(__file__) else 0))
        hash_input = f"{user_id}_{original_filename}_{timestamp}"
        file_hash = hashlib.md5(hash_input.encode()).hexdigest()[:8]
        
        # Preserve original extension
        ext = Path(original_filename).suffix
        name = Path(original_filename).stem[:50]  # Limit name length
        
        return f"{name}_{file_hash}{ext}"
    
    def _get_user_directory(self, user_id: str) -> Path:
        """Get or create user-specific directory"""
        user_dir = self.base_path / user_id
        user_dir.mkdir(exist_ok=True)
        return user_dir
    
    async def validate_file(self, file: UploadFile) -> Tuple[bool, str, str]:
        """Validate uploaded file"""
        try:
            # Check file extension
            category = self._get_file_category(file.filename)
            if category == 'other':
                return False, "File type not allowed", category
            
            # Check file size
            content = await file.read()
            file_size = len(content)
            await file.seek(0)  # Reset file pointer
            
            max_size = self.max_file_sizes.get(category, 10 * 1024 * 1024)
            if file_size > max_size:
                return False, f"File size exceeds limit ({max_size // (1024*1024)}MB)", category
            
            return True, "Valid file", category
            
        except Exception as e:
            logger.error(f"File validation error: {e}")
            return False, "File validation failed", "unknown"
    
    async def upload_file(self, file: UploadFile, user_id: str, project_id: Optional[str] = None) -> Dict:
        """Upload and store file"""
        try:
            # Validate file
            is_valid, message, category = await self.validate_file(file)
            if not is_valid:
                raise HTTPException(status_code=400, detail=message)
            
            # Generate unique filename and paths
            unique_filename = self._generate_unique_filename(file.filename, user_id)
            user_dir = self._get_user_directory(user_id)
            
            # Create project subdirectory if specified
            if project_id:
                storage_dir = user_dir / project_id
                storage_dir.mkdir(exist_ok=True)
            else:
                storage_dir = user_dir
            
            file_path = storage_dir / unique_filename
            
            # Save file
            content = await file.read()
            async with aiofiles.open(file_path, 'wb') as f:
                await f.write(content)
            
            # Generate metadata
            metadata = await self._generate_metadata(file_path, category)
            
            return {
                'filename': unique_filename,
                'original_name': file.filename,
                'file_type': Path(file.filename).suffix[1:].upper(),
                'file_size': len(content),
                'storage_path': str(file_path),
                'category': category,
                'metadata': metadata
            }
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"File upload error: {e}")
            raise HTTPException(status_code=500, detail="File upload failed")
    
    async def _generate_metadata(self, file_path: Path, category: str) -> Dict:
        """Generate file metadata based on type"""
        metadata = {}
        
        try:
            if category == 'images':
                metadata.update(await self._analyze_image(file_path))
            elif category == 'videos':
                metadata.update(await self._analyze_video(file_path))
            elif category == 'audio':
                metadata.update(await self._analyze_audio(file_path))
            elif category == 'documents':
                metadata.update(await self._analyze_document(file_path))
                
        except Exception as e:
            logger.warning(f"Metadata generation error for {file_path}: {e}")
        
        return metadata
    
    async def _analyze_image(self, file_path: Path) -> Dict:
        """Analyze image file"""
        try:
            with Image.open(file_path) as img:
                return {
                    'width': img.width,
                    'height': img.height,
                    'format': img.format,
                    'mode': img.mode
                }
        except UnidentifiedImageError:
            return {}
        except Exception as e:
            logger.warning(f"Image analysis error: {e}")
            return {}
    
    async def _analyze_video(self, file_path: Path) -> Dict:
        """Analyze video file - basic implementation"""
        # For a full implementation, you'd use ffprobe or similar
        return {
            'duration': 0,  # Would need video processing library
            'format': file_path.suffix[1:].lower()
        }
    
    async def _analyze_audio(self, file_path: Path) -> Dict:
        """Analyze audio file - basic implementation"""
        # For a full implementation, you'd use mutagen or similar
        return {
            'duration': 0,  # Would need audio processing library
            'format': file_path.suffix[1:].lower()
        }
    
    async def _analyze_document(self, file_path: Path) -> Dict:
        """Analyze document file"""
        metadata = {'format': file_path.suffix[1:].lower()}
        
        # Basic PDF analysis
        if file_path.suffix.lower() == '.pdf':
            try:
                # Would use PyPDF2 or pdfplumber for page count
                metadata['pages'] = 1  # Placeholder
            except Exception:
                pass
        
        return metadata
    
    async def delete_file(self, file_path: str) -> bool:
        """Delete file from storage"""
        try:
            path = Path(file_path)
            if path.exists() and path.is_file():
                await aiofiles.os.remove(path)
                return True
            return False
        except Exception as e:
            logger.error(f"File deletion error: {e}")
            return False
    
    async def get_file_content(self, file_path: str) -> bytes:
        """Get file content for download"""
        try:
            async with aiofiles.open(file_path, 'rb') as f:
                return await f.read()
        except Exception as e:
            logger.error(f"File read error: {e}")
            raise HTTPException(status_code=404, detail="File not found")
    
    async def move_file(self, old_path: str, new_path: str) -> bool:
        """Move file to new location"""
        try:
            old_p = Path(old_path)
            new_p = Path(new_path)
            
            # Ensure destination directory exists
            new_p.parent.mkdir(parents=True, exist_ok=True)
            
            shutil.move(str(old_p), str(new_p))
            return True
        except Exception as e:
            logger.error(f"File move error: {e}")
            return False
    
    def get_storage_stats(self, user_id: str) -> Dict:
        """Get storage statistics for user"""
        try:
            user_dir = self._get_user_directory(user_id)
            
            total_size = 0
            file_count = 0
            
            for file_path in user_dir.rglob('*'):
                if file_path.is_file():
                    total_size += file_path.stat().st_size
                    file_count += 1
            
            return {
                'total_files': file_count,
                'total_size_bytes': total_size,
                'total_size_mb': round(total_size / (1024 * 1024), 2),
                'storage_path': str(user_dir)
            }
        except Exception as e:
            logger.error(f"Storage stats error: {e}")
            return {
                'total_files': 0,
                'total_size_bytes': 0,
                'total_size_mb': 0,
                'storage_path': ''
            }
    
    def cleanup_orphaned_files(self, valid_file_paths: List[str]) -> int:
        """Clean up orphaned files not in database"""
        try:
            cleaned_count = 0
            valid_paths_set = set(valid_file_paths)
            
            for user_dir in self.base_path.iterdir():
                if user_dir.is_dir():
                    for file_path in user_dir.rglob('*'):
                        if file_path.is_file() and str(file_path) not in valid_paths_set:
                            try:
                                file_path.unlink()
                                cleaned_count += 1
                            except Exception as e:
                                logger.warning(f"Could not delete orphaned file {file_path}: {e}")
            
            return cleaned_count
        except Exception as e:
            logger.error(f"Cleanup error: {e}")
            return 0

# Global file service instance
file_service = FileStorageService()