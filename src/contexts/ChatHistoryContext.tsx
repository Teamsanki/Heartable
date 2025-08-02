
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, database } from '../config/firebase';
import { ref, get, set, push, onValue } from 'firebase/database';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ChatHistoryContextType {
  chatSessions: ChatSession[];
  currentChatId: string | null;
  currentMessages: Message[];
  createNewChat: () => string;
  switchToChat: (chatId: string) => void;
  addMessage: (message: Message) => void;
  deleteChat: (chatId: string) => void;
  isLoading: boolean;
}

const ChatHistoryContext = createContext<ChatHistoryContextType | null>(null);

export const useChatHistory = () => {
  const context = useContext(ChatHistoryContext);
  if (!context) {
    throw new Error('useChatHistory must be used within ChatHistoryProvider');
  }
  return context;
};

export const ChatHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user] = useAuthState(auth);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadChatHistory();
    } else {
      setChatSessions([]);
      setCurrentChatId(null);
      setCurrentMessages([]);
    }
  }, [user]);

  const loadChatHistory = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const chatRef = ref(database, `chat_history/${user.uid}`);
      const snapshot = await get(chatRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        const sessions = Object.entries(data).map(([id, session]: [string, any]) => ({
          id,
          ...session
        })).sort((a, b) => b.updatedAt - a.updatedAt);
        
        setChatSessions(sessions);
        
        // Set current chat to the most recent one or create new if none exists
        if (sessions.length > 0) {
          const latestChat = sessions[0];
          setCurrentChatId(latestChat.id);
          setCurrentMessages(latestChat.messages || []);
        } else {
          createNewChat();
        }
      } else {
        createNewChat();
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      createNewChat();
    } finally {
      setIsLoading(false);
    }
  };

  const createNewChat = () => {
    if (!user) return '';
    
    const newChatId = Date.now().toString();
    const initialMessage: Message = {
      id: '1',
      text: 'Hello! मैं आपका Heartable AI असिस्टेंट हूँ। आज मैं आपकी content creation में कैसे मदद कर सकता हूँ?',
      sender: 'ai',
      timestamp: Date.now()
    };
    
    const newChat: ChatSession = {
      id: newChatId,
      title: 'New Chat',
      messages: [initialMessage],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    setChatSessions(prev => [newChat, ...prev]);
    setCurrentChatId(newChatId);
    setCurrentMessages([initialMessage]);
    
    saveChatToDatabase(newChat);
    return newChatId;
  };

  const switchToChat = (chatId: string) => {
    const chat = chatSessions.find(c => c.id === chatId);
    if (chat) {
      setCurrentChatId(chatId);
      setCurrentMessages(chat.messages || []);
    }
  };

  const addMessage = (message: Message) => {
    if (!user || !currentChatId) return;
    
    const updatedMessages = [...currentMessages, message];
    setCurrentMessages(updatedMessages);
    
    // Update chat session
    const updatedSessions = chatSessions.map(chat => {
      if (chat.id === currentChatId) {
        const updatedChat = {
          ...chat,
          messages: updatedMessages,
          updatedAt: Date.now(),
          title: chat.title === 'New Chat' && message.sender === 'user' 
            ? message.text.slice(0, 30) + (message.text.length > 30 ? '...' : '')
            : chat.title
        };
        saveChatToDatabase(updatedChat);
        return updatedChat;
      }
      return chat;
    });
    
    setChatSessions(updatedSessions.sort((a, b) => b.updatedAt - a.updatedAt));
  };

  const deleteChat = async (chatId: string) => {
    if (!user) return;
    
    try {
      const chatRef = ref(database, `chat_history/${user.uid}/${chatId}`);
      await set(chatRef, null);
      
      const updatedSessions = chatSessions.filter(chat => chat.id !== chatId);
      setChatSessions(updatedSessions);
      
      if (currentChatId === chatId) {
        if (updatedSessions.length > 0) {
          switchToChat(updatedSessions[0].id);
        } else {
          createNewChat();
        }
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  };

  const saveChatToDatabase = async (chat: ChatSession) => {
    if (!user) return;
    
    try {
      const chatRef = ref(database, `chat_history/${user.uid}/${chat.id}`);
      await set(chatRef, {
        title: chat.title,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt
      });
    } catch (error) {
      console.error('Error saving chat:', error);
    }
  };

  return (
    <ChatHistoryContext.Provider value={{
      chatSessions,
      currentChatId,
      currentMessages,
      createNewChat,
      switchToChat,
      addMessage,
      deleteChat,
      isLoading
    }}>
      {children}
    </ChatHistoryContext.Provider>
  );
};
