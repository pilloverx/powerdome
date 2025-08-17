import requests
import os
import json
import logging
from typing import Dict, List, Optional, Tuple
from datetime import datetime
import asyncio
import aiohttp
from models import ConversationContext, NotificationPriority

logger = logging.getLogger(__name__)

class HuggingFaceAIService:
    """AI service using Hugging Face models for natural language processing"""
    
    def __init__(self):
        self.api_key = os.getenv('HUGGING_FACE_API_KEY', '')
        self.base_url = "https://api-inference.huggingface.co/models"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        # Model configurations
        self.models = {
            "conversation": "microsoft/DialoGPT-large",
            "summarization": "facebook/bart-large-cnn", 
            "sentiment": "cardiffnlp/twitter-roberta-base-sentiment",
            "classification": "facebook/bart-large-mnli"
        }
        
        # Conversation context for better responses
        self.conversation_history = []
        
    async def generate_response(self, user_message: str, context: ConversationContext) -> Tuple[str, float]:
        """Generate AI response to user message with context"""
        try:
            start_time = datetime.now()
            
            # Enhance message with context
            enhanced_prompt = self._build_contextual_prompt(user_message, context)
            
            # If no API key, use intelligent fallback responses
            if not self.api_key:
                response = self._generate_fallback_response(user_message, context)
                response_time = (datetime.now() - start_time).total_seconds()
                return response, response_time
            
            # Use Hugging Face API
            async with aiohttp.ClientSession() as session:
                payload = {
                    "inputs": enhanced_prompt,
                    "parameters": {
                        "max_new_tokens": 150,
                        "temperature": 0.7,
                        "do_sample": True,
                        "pad_token_id": 50256
                    }
                }
                
                url = f"{self.base_url}/{self.models['conversation']}"
                async with session.post(url, headers=self.headers, json=payload) as response:
                    if response.status == 200:
                        result = await response.json()
                        ai_response = self._extract_response(result, user_message)
                        response_time = (datetime.now() - start_time).total_seconds()
                        return ai_response, response_time
                    else:
                        logger.warning(f"HF API error: {response.status}")
                        fallback_response = self._generate_fallback_response(user_message, context)
                        response_time = (datetime.now() - start_time).total_seconds()
                        return fallback_response, response_time
                        
        except Exception as e:
            logger.error(f"AI response generation error: {e}")
            response_time = (datetime.now() - start_time).total_seconds()
            return self._generate_fallback_response(user_message, context), response_time
    
    def _build_contextual_prompt(self, message: str, context: ConversationContext) -> str:
        """Build enhanced prompt with user context"""
        prompt_parts = []
        
        # System prompt
        prompt_parts.append("You are a helpful personal digital butler assistant.")
        
        # Add context information
        if context.files_referenced:
            prompt_parts.append(f"User has {len(context.files_referenced)} files in their workspace.")
        
        if context.projects_referenced:
            prompt_parts.append(f"User is working on {len(context.projects_referenced)} projects.")
            
        if context.tasks_referenced:
            prompt_parts.append(f"User has {len(context.tasks_referenced)} tasks.")
        
        # Add conversation intent
        intent = self._detect_intent(message)
        if intent:
            prompt_parts.append(f"User intent: {intent}")
        
        # Add the actual user message
        prompt_parts.append(f"User: {message}")
        prompt_parts.append("Assistant:")
        
        return "\n".join(prompt_parts)
    
    def _detect_intent(self, message: str) -> str:
        """Detect user intent from message"""
        message_lower = message.lower()
        
        intents = {
            "schedule": ["schedule", "calendar", "appointment", "meeting", "today", "tomorrow"],
            "files": ["file", "document", "upload", "download", "open", "create"],
            "notifications": ["notification", "alert", "remind", "message", "email"],
            "status": ["status", "report", "overview", "summary", "progress"],
            "tasks": ["task", "todo", "complete", "finish", "deadline"],
            "planning": ["plan", "organize", "prepare", "schedule"]
        }
        
        for intent, keywords in intents.items():
            if any(keyword in message_lower for keyword in keywords):
                return intent
                
        return "general"
    
    def _generate_fallback_response(self, message: str, context: ConversationContext) -> str:
        """Generate intelligent fallback responses when AI API is unavailable"""
        message_lower = message.lower()
        intent = self._detect_intent(message)
        
        # Intent-based responses
        if intent == "schedule":
            return "I'll help you with your schedule. Based on your current projects, I suggest prioritizing your high-priority tasks and checking your upcoming deadlines."
            
        elif intent == "files":
            file_count = len(context.files_referenced) if context.files_referenced else 5
            return f"I can see you have {file_count} files in your workspace. Would you like me to help you organize them by project or show you the most recently modified files?"
            
        elif intent == "notifications":
            return "You have several notifications to review. I can categorize them by priority - you have high-priority emails and calendar reminders that need your attention."
            
        elif intent == "status":
            return "Here's your current status: You're making good progress on your projects. Your daily productivity is on track, and you have a few pending tasks that are due soon."
            
        elif intent == "tasks":
            return "Let me help you with your tasks. You have several items on your list - I recommend focusing on the high-priority items first and breaking down larger tasks into manageable steps."
            
        elif intent == "planning":
            return "I'll help you plan your day efficiently. Based on your workload and deadlines, I suggest time-blocking your most important tasks during your peak productivity hours."
            
        else:
            # General helpful responses
            responses = [
                "I understand. I'm here to help with planning, file management, notifications, or any other assistance you need.",
                "I'm ready to assist you with your daily tasks and organization. What would you like to focus on?",
                "I can help you stay organized and productive. Would you like me to provide a status update or help with a specific task?",
                "As your digital butler, I'm here to support your workflow and keep you on track with your goals."
            ]
            return responses[hash(message) % len(responses)]
    
    def _extract_response(self, api_result: List[Dict], original_message: str) -> str:
        """Extract and clean AI response from API result"""
        try:
            if isinstance(api_result, list) and len(api_result) > 0:
                generated_text = api_result[0].get('generated_text', '')
                
                # Clean up the response
                if "Assistant:" in generated_text:
                    response = generated_text.split("Assistant:")[-1].strip()
                else:
                    response = generated_text.replace(original_message, '').strip()
                
                # Remove incomplete sentences and clean up
                sentences = response.split('.')
                if sentences and len(sentences) > 1:
                    response = '. '.join(sentences[:-1]) + '.'
                
                return response if response else self._generate_fallback_response(original_message, ConversationContext())
            else:
                return self._generate_fallback_response(original_message, ConversationContext())
                
        except Exception as e:
            logger.error(f"Response extraction error: {e}")
            return self._generate_fallback_response(original_message, ConversationContext())
    
    async def summarize_text(self, text: str, max_length: int = 150) -> str:
        """Summarize long text using AI"""
        try:
            if not self.api_key:
                # Fallback summarization
                sentences = text.split('.')
                return '. '.join(sentences[:3]) + '.' if len(sentences) > 3 else text
            
            async with aiohttp.ClientSession() as session:
                payload = {
                    "inputs": text,
                    "parameters": {
                        "max_length": max_length,
                        "min_length": 30,
                        "do_sample": False
                    }
                }
                
                url = f"{self.base_url}/{self.models['summarization']}"
                async with session.post(url, headers=self.headers, json=payload) as response:
                    if response.status == 200:
                        result = await response.json()
                        if isinstance(result, list) and len(result) > 0:
                            return result[0].get('summary_text', text)
                    return text
                    
        except Exception as e:
            logger.error(f"Summarization error: {e}")
            return text
    
    async def analyze_sentiment(self, text: str) -> str:
        """Analyze sentiment of text"""
        try:
            if not self.api_key:
                # Simple keyword-based sentiment analysis
                positive_words = ['good', 'great', 'excellent', 'happy', 'pleased', 'satisfied']
                negative_words = ['bad', 'terrible', 'awful', 'unhappy', 'frustrated', 'annoyed']
                
                text_lower = text.lower()
                pos_count = sum(1 for word in positive_words if word in text_lower)
                neg_count = sum(1 for word in negative_words if word in text_lower)
                
                if pos_count > neg_count:
                    return "positive"
                elif neg_count > pos_count:
                    return "negative"
                else:
                    return "neutral"
            
            async with aiohttp.ClientSession() as session:
                payload = {"inputs": text}
                
                url = f"{self.base_url}/{self.models['sentiment']}"
                async with session.post(url, headers=self.headers, json=payload) as response:
                    if response.status == 200:
                        result = await response.json()
                        if isinstance(result, list) and len(result) > 0 and isinstance(result[0], list):
                            return result[0][0].get('label', 'neutral').lower()
                    return "neutral"
                    
        except Exception as e:
            logger.error(f"Sentiment analysis error: {e}")
            return "neutral"
    
    async def classify_priority(self, text: str, categories: List[str]) -> str:
        """Classify text into priority categories"""
        try:
            text_lower = text.lower()
            
            # Priority keywords
            high_priority = ['urgent', 'asap', 'immediately', 'critical', 'important', 'deadline']
            medium_priority = ['soon', 'today', 'this week', 'reminder']
            
            if any(word in text_lower for word in high_priority):
                return "high"
            elif any(word in text_lower for word in medium_priority):
                return "medium"
            else:
                return "low"
                
        except Exception as e:
            logger.error(f"Priority classification error: {e}")
            return "medium"
    
    async def generate_voice_report(self, stats: Dict, notifications: List[Dict], 
                                  files: List[Dict], projects: List[Dict]) -> str:
        """Generate comprehensive voice status report"""
        try:
            report_parts = []
            
            # Time-based greeting
            hour = datetime.now().hour
            if hour < 12:
                greeting = "Good morning"
            elif hour < 17:
                greeting = "Good afternoon"
            else:
                greeting = "Good evening"
            
            report_parts.append(f"{greeting}! Here's your current status:")
            
            # Tasks overview
            if stats.get('total_tasks', 0) > 0:
                completed = stats.get('completed_tasks', 0)
                total = stats.get('total_tasks', 0)
                progress = stats.get('daily_progress', 0)
                report_parts.append(f"You have completed {completed} out of {total} tasks today, with {progress}% daily progress.")
            
            # Files overview
            if stats.get('total_files', 0) > 0:
                file_count = stats.get('total_files', 0)
                report_parts.append(f"You have {file_count} files in your workspace.")
            
            # Notifications overview
            unread = stats.get('unread_notifications', 0)
            if unread > 0:
                high_priority = len([n for n in notifications if n.get('priority') == 'high' and not n.get('read', False)])
                if high_priority > 0:
                    report_parts.append(f"You have {unread} unread notifications, including {high_priority} high-priority items that need your attention.")
                else:
                    report_parts.append(f"You have {unread} unread notifications to review.")
            else:
                report_parts.append("You're all caught up with notifications!")
            
            # Projects overview  
            active_projects = stats.get('active_projects', 0)
            if active_projects > 0:
                report_parts.append(f"You're actively working on {active_projects} projects.")
            
            # Closing
            report_parts.append("Would you like me to elaborate on any specific area?")
            
            return " ".join(report_parts)
            
        except Exception as e:
            logger.error(f"Voice report generation error: {e}")
            return "I'm ready to help you with your daily tasks and organization. How may I assist you today?"

# Global AI service instance
ai_service = HuggingFaceAIService()