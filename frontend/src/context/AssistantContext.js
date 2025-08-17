import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useToast } from '../hooks/use-toast';
import { apiService } from '../services/apiClient';
import { useAuth } from './AuthContext';

const AssistantContext = createContext();

export const useAssistant = () => {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error('useAssistant must be used within an AssistantProvider');
  }
  return context;
};

export const AssistantProvider = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [checkInInterval, setCheckInInterval] = useState(30); // minutes
  const [lastCheckIn, setLastCheckIn] = useState(null);
  const [assistantMessages, setAssistantMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  // Load conversation history when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadConversationHistory();
    } else {
      setAssistantMessages([]);
    }
  }, [isAuthenticated]);

  const loadConversationHistory = async () => {
    try {
      const conversations = await apiService.getConversations(20);
      
      // Convert API format to UI format
      const messages = conversations.map(conv => ({
        id: conv.id,
        type: conv.message_type,
        content: conv.message_type === 'user' ? conv.message : conv.response,
        timestamp: new Date(conv.created_at),
        priority: 'normal'
      })).reverse(); // Reverse to show oldest first

      // Add initial message if no conversations exist
      if (messages.length === 0) {
        const initialMessage = {
          id: 'initial',
          type: 'assistant',
          content: 'Good morning! I\'m your personal digital butler. How may I assist you today?',
          timestamp: new Date(),
          priority: 'normal'
        };
        setAssistantMessages([initialMessage]);
      } else {
        setAssistantMessages(messages);
      }
    } catch (error) {
      console.error('Failed to load conversation history:', error);
      // Show initial message on error
      const initialMessage = {
        id: 'initial',
        type: 'assistant',
        content: 'Good morning! I\'m your personal digital butler. How may I assist you today?',
        timestamp: new Date(),
        priority: 'normal'
      };
      setAssistantMessages([initialMessage]);
    }
  };

  // Proactive check-in system
  useEffect(() => {
    if (!isActive || !isAuthenticated) return;

    const checkInTimer = setInterval(() => {
      initiateCheckIn();
    }, checkInInterval * 60 * 1000); // Convert minutes to milliseconds

    return () => clearInterval(checkInTimer);
  }, [isActive, checkInInterval, isAuthenticated]);

  const initiateCheckIn = useCallback(() => {
    const now = new Date();
    setLastCheckIn(now);
    
    const checkInMessage = {
      id: Date.now(),
      type: 'assistant',
      content: `Hello! It's ${now.toLocaleTimeString()}. How are things going? Do you need any assistance with your current tasks?`,
      timestamp: now,
      priority: 'check-in',
      requiresResponse: true
    };
    
    setAssistantMessages(prev => [...prev, checkInMessage]);
    
    toast({
      title: "Assistant Check-in",
      description: "Your digital butler is checking in on you",
      duration: 5000,
    });

    // Auto-voice if enabled
    if (voiceEnabled) {
      speakText(checkInMessage.content);
    }
  }, [toast, voiceEnabled, isAuthenticated]);

  const sendMessage = useCallback(async (content, type = 'user') => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to chat with your assistant",
        variant: "destructive"
      });
      return null;
    }

    const userMessage = {
      id: Date.now(),
      type,
      content,
      timestamp: new Date(),
      priority: 'normal'
    };
    
    setAssistantMessages(prev => [...prev, userMessage]);
    
    // Send message to AI if it's a user message
    if (type === 'user') {
      setIsLoading(true);
      try {
        const response = await apiService.sendMessage(content);
        
        const assistantMessage = {
          id: response.id,
          type: 'assistant',
          content: response.response,
          timestamp: new Date(response.created_at),
          priority: 'normal'
        };
        
        setAssistantMessages(prev => [...prev, assistantMessage]);
        
        if (voiceEnabled) {
          speakText(response.response);
        }
      } catch (error) {
        console.error('Failed to send message:', error);
        
        const errorMessage = {
          id: Date.now() + 1,
          type: 'assistant',
          content: 'I apologize, but I\'m having trouble processing your request right now. Please try again in a moment.',
          timestamp: new Date(),
          priority: 'error'
        };
        
        setAssistantMessages(prev => [...prev, errorMessage]);
        
        toast({
          title: "Message Failed",
          description: "Unable to send message to assistant",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    }
    
    return userMessage;
  }, [voiceEnabled, isAuthenticated, toast]);

  const generateAssistantResponse = (userInput) => {
    const input = userInput.toLowerCase();
    
    // Mock intelligent responses based on keywords
    if (input.includes('plan') || input.includes('schedule')) {
      return "I'll help you plan your day. Based on your current projects, I suggest focusing on the quarterly report this morning and reviewing the presentation files after lunch.";
    } else if (input.includes('file') || input.includes('document')) {
      return "I can see you have 3 active documents in your workspace. Would you like me to open the most recently modified file or help you organize them by project?";
    } else if (input.includes('notification') || input.includes('alert')) {
      return "You have 7 unread notifications. 3 are high priority emails, 2 calendar reminders, and 2 system updates. Shall I prioritize them for you?";
    } else if (input.includes('status') || input.includes('report')) {
      return "Here's your current status: 2 tasks completed today, 4 pending. Next deadline is tomorrow at 3 PM for the client presentation. You're on track with your weekly goals.";
    } else if (input.includes('remind') || input.includes('remember')) {
      return "I'll remember that for you. I've added it to your personal notes and will remind you at the appropriate time.";
    } else {
      return "I understand. I'm here to help with planning, file management, notifications, or any other assistance you need. Just let me know how I can support you.";
    }
  };

  const speakText = useCallback((text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    // Try to use a professional voice
    const voices = window.speechSynthesis.getVoices();
    const professionalVoice = voices.find(voice => 
      voice.name.includes('Female') || voice.name.includes('Karen') || voice.name.includes('Samantha')
    );
    if (professionalVoice) {
      utterance.voice = professionalVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  const startListening = useCallback(() => {
    if (!window.webkitSpeechRecognition && !window.SpeechRecognition) {
      toast({
        title: "Speech Recognition Unavailable",
        description: "Your browser doesn't support speech recognition",
        variant: "destructive"
      });
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
      setIsListening(true);
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      sendMessage(transcript, 'user');
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.start();
  }, [sendMessage, toast]);

  const activateAssistant = useCallback(() => {
    setIsActive(true);
    toast({
      title: "Digital Butler Activated",
      description: `I'll check in every ${checkInInterval} minutes`,
    });
  }, [checkInInterval, toast]);

  const deactivateAssistant = useCallback(() => {
    setIsActive(false);
    toast({
      title: "Digital Butler Deactivated",
      description: "I'll be here when you need me",
    });
  }, [toast]);

  const value = {
    isActive,
    setIsActive,
    checkInInterval,
    setCheckInInterval,
    lastCheckIn,
    assistantMessages,
    setAssistantMessages,
    isListening,
    voiceEnabled,
    setVoiceEnabled,
    sendMessage,
    speakText,
    startListening,
    activateAssistant,
    deactivateAssistant,
    initiateCheckIn
  };

  return (
    <AssistantContext.Provider value={value}>
      {children}
    </AssistantContext.Provider>
  );
};