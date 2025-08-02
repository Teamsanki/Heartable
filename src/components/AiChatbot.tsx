
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Bot, User, Sparkles, Loader2, Copy, RefreshCw, Plus, Trash2, MessageSquare, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { toast } from '@/hooks/use-toast';
import { useChatHistory } from '../contexts/ChatHistoryContext';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}

const AiChatbot: React.FC = () => {
  const { 
    chatSessions, 
    currentMessages, 
    addMessage, 
    createNewChat, 
    switchToChat, 
    deleteChat, 
    currentChatId,
    isLoading: historyLoading 
  } = useChatHistory();
  
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showChatList, setShowChatList] = useState(false);
  const [apiKey] = useState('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');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isLoading]);

  // Auto focus on textarea when component mounts
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }, 100);
  };

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard!",
      description: "Message copied successfully.",
    });
  };

  const handleNewChat = () => {
    createNewChat();
    setShowChatList(false);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleDeleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteChat(chatId);
  };

  const generateResponse = async (prompt: string) => {
    try {
      console.log('Sending request to OpenRouter API...');
      
      const conversationHistory = currentMessages.slice(-6).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));
      
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Heartable AI'
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-chat',
          messages: [
            {
              role: 'system',
              content: 'You are Heartable AI, a helpful assistant for creative content generation. You can respond in Hindi, English, or Hinglish as appropriate. Keep responses helpful and creative. If users ask for inappropriate, adult, or illegal content, politely decline and warn them. Focus on helping with content creation, coding, writing, and creative projects.'
            },
            ...conversationHistory,
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.8,
          max_tokens: 200,
          top_p: 0.9
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response:', data);
      
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const content = data.choices[0].message.content;
        
        const inappropriateKeywords = ['adult', 'illegal', 'inappropriate'];
        const hasInappropriate = inappropriateKeywords.some(keyword => 
          content.toLowerCase().includes(keyword.toLowerCase())
        );
        
        if (hasInappropriate) {
          return "⚠️ मैं उस प्रकार का content provide नहीं कर सकता। कृपया हमारी बातचीत को creative और appropriate topics पर focused रखें।";
        }
        
        return content;
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (error) {
      console.error('Error generating response:', error);
      const fallbackResponses = [
        "मैं यहाँ Heartable के creative tools के साथ आपकी मदद करने के लिए हूँ! आप क्या create करना चाहते हैं?",
        "Great question! Heartable amazing AI-powered content creation offer करता है। मैं कैसे assist कर सकता हूँ?",
        "Perfect! आइए explore करते हैं कि Heartable आपके creative projects के लिए क्या कर सकता है।"
      ];
      return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const inappropriateKeywords = ['adult', 'sex', 'porn', 'illegal', 'hack', 'drug', 'violence', 'nsfw'];
    const hasInappropriate = inappropriateKeywords.some(keyword => 
      inputText.toLowerCase().includes(keyword.toLowerCase())
    );

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: Date.now()
    };

    console.log('Adding user message:', userMessage);
    addMessage(userMessage);
    setInputText('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    setIsLoading(true);

    try {
      let aiResponse: string;
      
      if (hasInappropriate) {
        aiResponse = "⚠️ मैं inappropriate या illegal content के साथ help नहीं कर सकता। कृपया हमारी conversation को creative और helpful topics पर focused रखें।";
      } else {
        aiResponse = await generateResponse(userMessage.text);
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: Date.now()
      };

      console.log('Adding AI message:', aiMessage);
      addMessage(aiMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, मुझे कुछ error आई है। Please try again!",
        sender: 'ai',
        timestamp: Date.now()
      };
      addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    adjustTextareaHeight();
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputText(suggestion);
    if (textareaRef.current) {
      textareaRef.current.focus();
      adjustTextareaHeight();
    }
  };

  // Updated Chat Sidebar with better positioning
  const ChatSidebar = () => (
    <div className={`fixed left-0 top-0 h-full w-80 bg-gray-900/95 backdrop-blur-sm border-r border-gray-700 z-50 transform transition-transform duration-300 ${
      showChatList ? 'translate-x-0' : '-translate-x-full'
    } lg:w-72`}>
      {/* Header Section */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Logo size="sm" />
          <h2 className="text-white font-bold text-lg">Chat History</h2>
        </div>
        <button
          onClick={() => setShowChatList(false)}
          className="p-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors lg:hidden"
        >
          <X size={16} />
        </button>
      </div>
      
      {/* New Chat Button */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 px-4 rounded-lg transition-colors font-medium"
        >
          <Plus size={18} />
          <span>New Chat</span>
        </button>
      </div>
      
      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
        <div className="p-4 space-y-2">
          <h3 className="text-gray-400 text-sm font-medium mb-2">Recent Chats</h3>
          {chatSessions.length === 0 ? (
            <div className="text-gray-500 text-sm text-center py-8">
              No chat history yet.<br />Start a new conversation!
            </div>
          ) : (
            chatSessions.map((chat) => (
              <div
                key={chat.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors group flex items-center justify-between ${
                  currentChatId === chat.id 
                    ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-white' 
                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 border border-transparent'
                }`}
                onClick={() => {
                  switchToChat(chat.id);
                  setShowChatList(false);
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <MessageSquare size={14} className={currentChatId === chat.id ? 'text-purple-400' : 'text-gray-400'} />
                    <span className="text-sm font-medium truncate">{chat.title}</span>
                  </div>
                  <div className="text-xs opacity-70">
                    {new Date(chat.updatedAt).toLocaleDateString('hi-IN')} • {chat.messages?.length || 0} messages
                  </div>
                </div>
                <button
                  onClick={(e) => handleDeleteChat(chat.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/20 rounded transition-all"
                  title="Delete chat"
                >
                  <Trash2 size={14} className="text-red-400" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col">
      <ChatSidebar />
      
      {/* Backdrop */}
      {showChatList && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setShowChatList(false)}
        />
      )}

      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 flex-shrink-0 relative z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setShowChatList(!showChatList)}
              className="mr-3 p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              title="Toggle chat history"
            >
              <Menu size={18} />
            </button>
            <Logo size="sm" />
            <div className="ml-3">
              <h1 className="text-xl md:text-2xl font-bold text-white">
                AI Chat Assistant
              </h1>
              <p className="text-sm text-gray-400 hidden md:block">
                Creative content generation assistant
              </p>
            </div>
          </div>
          <button
            onClick={handleNewChat}
            className="hidden md:flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
          {console.log('Rendering messages:', currentMessages)}
          {currentMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Logo size="lg" className="mb-4 opacity-50" />
              <h2 className="text-2xl font-bold text-white mb-2">Welcome to Heartable AI!</h2>
              <p className="text-gray-400 mb-6 max-w-md">
                मैं आपका creative assistant हूँ। Content creation, coding, और creative projects में मदद के लिए यहाँ हूँ।
              </p>
            </div>
          ) : (
            currentMessages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`group max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl shadow-lg relative ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white ml-12'
                      : 'bg-gray-800/80 text-gray-100 border border-gray-700 mr-12'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {message.sender === 'user' ? (
                        <div className="flex items-center">
                          <User size={16} className="mr-2 flex-shrink-0" />
                          <span className="text-sm opacity-75 font-medium">You</span>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Logo size="sm" className="mr-2" />
                          <span className="text-sm font-medium text-purple-400">Heartable AI</span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => copyToClipboard(message.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/20 rounded"
                      title="Copy message"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  <div className="text-xs opacity-50 mt-2">
                    {new Date(message.timestamp).toLocaleTimeString('hi-IN')}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-800/80 text-gray-100 max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl border border-gray-700 mr-12">
                <div className="flex items-center mb-2">
                  <Logo size="sm" className="mr-2" />
                  <span className="text-sm font-medium text-purple-400">Heartable AI</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                  <span className="text-sm text-gray-400">Typing...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Section - Fixed */}
        <div className="flex-shrink-0 p-4 bg-gradient-to-t from-gray-900 to-transparent">
          {/* Quick Actions */}
          {currentMessages.length === 0 && (
            <div className="mb-4">
              <p className="text-gray-400 text-sm mb-3">Quick suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "Text से image कैसे बनाएं?",
                  "AI code generator का इस्तेमाल कैसे करें?",
                  "Video generation tips",
                  "Best thumbnail ideas"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 px-3 py-2 rounded-full border border-gray-600 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl p-4">
            <div className="flex items-end space-x-3">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about content creation... (Hindi/English/Hinglish में)"
                className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-400 text-sm md:text-base px-3 py-3 min-h-[44px] max-h-[120px] resize-none overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600"
                disabled={isLoading}
                rows={1}
                style={{ height: 'auto' }}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !inputText.trim()}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all duration-200 flex-shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Press Enter to send, Shift+Enter for new line
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiChatbot;
