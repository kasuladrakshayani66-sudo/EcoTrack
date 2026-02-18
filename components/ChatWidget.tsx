
import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage, WasteRequest } from '../types';
import { storageService } from '../services/storage';
import { chatbotService } from '../services/chatbot';

interface ChatWidgetProps {
  user: User;
  requests: WasteRequest[];
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ user, requests }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fix: Await the promise from getChats()
  // Property 'filter' does not exist on type 'Promise<ChatMessage[]>'.
  useEffect(() => {
    const fetchChats = async () => {
      const allChats = await storageService.getChats();
      const userChats = allChats.filter(c => c.userId === user.id);
      
      if (userChats.length === 0) {
        const welcome = {
          id: 'welcome',
          userId: user.id,
          sender: 'bot' as const,
          text: `Hi ${user.name}! 🌿 I'm your SmartCity Assistant. How can I help with your waste pickup today?`,
          timestamp: new Date().toISOString(),
          isRead: true
        };
        setMessages([welcome]);
      } else {
        setMessages(userChats);
      }
    };

    if (isOpen) {
      fetchChats();
    }
  }, [user.id, user.name, isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages, isBotThinking]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      userId: user.id,
      sender: 'user',
      text: inputText,
      timestamp: new Date().toISOString(),
      isRead: true
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    await storageService.saveChatMessage(userMsg);
    setInputText('');

    // Trigger AI Bot
    setIsBotThinking(true);
    const replyText = await chatbotService.getReply(inputText, requests);
    
    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      userId: user.id,
      sender: 'bot',
      text: replyText,
      timestamp: new Date().toISOString(),
      isRead: true
    };

    setMessages(prev => [...prev, botMsg]);
    await storageService.saveChatMessage(botMsg);
    setIsBotThinking(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-emerald-500 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-transform group relative"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full animate-pulse"></span>
        </button>
      ) : (
        <div className="w-80 md:w-96 h-[500px] bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700 animate-fade-in">
          {/* Header */}
          <div className="p-5 bg-emerald-500 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🤖</div>
              <div>
                <h4 className="font-bold text-sm">SmartCity Support</h4>
                <p className="text-[10px] text-emerald-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-200 rounded-full animate-pulse"></span>
                  AI Assistant Online
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l18 18" />
              </svg>
            </button>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-900/50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-emerald-500 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-700 rounded-tl-none'
                }`}>
                  {msg.text}
                  <p className={`text-[9px] mt-1 ${msg.sender === 'user' ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            {isBotThinking && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl flex gap-1 items-center shadow-sm">
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                </div>
              </div>
            )}
          </div>

          {/* Footer Input */}
          <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex gap-2">
            <input 
              type="text" 
              placeholder="Type message..." 
              className="flex-grow px-4 py-2 bg-slate-100 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button type="submit" className="p-2 bg-emerald-500 text-white rounded-xl hover:scale-105 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
