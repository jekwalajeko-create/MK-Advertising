import React, { useState, useEffect, useRef } from 'react';
import { mockDatabase } from '../firebase';
import { AppUser, ChatMessage, ChatThread } from '../types';
import { Send, MessageSquare, Clock, User, Shield, Sparkles, CheckCheck } from 'lucide-react';

interface ChatProps {
  currentUser: AppUser;
}

export default function InboxAndChat({ currentUser }: ChatProps) {
  const isAgencyStaff = currentUser.role !== 'client';

  // State
  const [settings, setSettings] = useState(() => mockDatabase.getSettings());
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load threads
  useEffect(() => {
    const syncData = () => {
      setSettings(mockDatabase.getSettings());
      const allThreads = mockDatabase.getChatThreads();
      setThreads(allThreads);

      if (!isAgencyStaff) {
        // For clients, their thread matches thread_clientUid
        const clientThreadId = `thread_${currentUser.uid}`;
        setActiveThreadId(clientThreadId);
        setMessages(mockDatabase.getChatMessages(clientThreadId));
      } else if (activeThreadId) {
        // If agency staff has selected a thread, reload the messages
        setMessages(mockDatabase.getChatMessages(activeThreadId));
      }
    };

    // Initial load
    syncData();

    // Subscribe to Firestore update events in real-time
    const unsub = mockDatabase.subscribe(() => {
      syncData();
    });

    return unsub;
  }, [currentUser, activeThreadId, isAgencyStaff]);

  // Handle active thread selection for staff
  useEffect(() => {
    if (activeThreadId) {
      setMessages(mockDatabase.getChatMessages(activeThreadId));
      mockDatabase.resetUnreadCount(activeThreadId);
    }
  }, [activeThreadId]);

  // Keep messages scrolled bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeThreadId) return;

    let targetClientUid = currentUser.uid;
    // If we are staff, extract clientUid from threadId
    if (isAgencyStaff) {
      const activeThread = threads.find(t => t.id === activeThreadId);
      if (activeThread) {
        targetClientUid = activeThread.clientUid;
      }
    }

    mockDatabase.addChatMessage(
      activeThreadId,
      targetClientUid,
      currentUser.uid,
      currentUser.name,
      text.trim()
    );

    setText('');
  };

  const getActiveThreadClientName = () => {
    if (!activeThreadId) return '';
    const activeT = threads.find(t => t.id === activeThreadId);
    return activeT ? activeT.clientName : 'Client Workspace';
  };

  return (
    <div className="liquid-glass rounded overflow-hidden flex flex-col h-[600px]" id="live-chat-viewport">
      
      {/* Upper Status Line */}
      <div className="bg-black/30 border-b border-[#D4AF37]/15 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-[#D4AF37] flex items-center justify-center bg-black">
            <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div>
            <h3 className="font-serif-gold text-sm tracking-widest text-[#D4AF37] font-bold uppercase">
              {isAgencyStaff ? 'AUREUM COMMUNICATIONS HARBOR' : 'AUREUM SUPPORT CHAT'}
            </h3>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">
              {isAgencyStaff ? 'Direct Real-Time Client Channels' : 'Art direction support • Live Synchronized'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
          <span className="text-[9px] font-mono uppercase text-gray-400 tracking-widest">Live Gateway</span>
        </div>
      </div>

      {/* Main Core split viewport */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFTSIDE THREADS LIST (STAFF ONLY) */}
        {isAgencyStaff && (
          <div className="w-72 bg-black/20 border-r border-[#D4AF37]/15 overflow-y-auto flex flex-col">
            <div className="p-3 bg-black/40 border-b border-[#D4AF37]/10">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">
                Active Client Lines ({threads.length})
              </span>
            </div>
            {threads.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-xs font-mono">
                No active briefing chats registered.
              </div>
            ) : (
              <div className="flex flex-col">
                {threads.map((thr) => {
                  const isActive = thr.id === activeThreadId;
                  return (
                    <div
                      key={thr.id}
                      onClick={() => setActiveThreadId(thr.id)}
                      className={`p-4 border-b border-[#D4AF37]/10 cursor-pointer text-left transition-all ${
                        isActive 
                          ? 'bg-[#D4AF37]/10 border-l-2 border-l-[#D4AF37]' 
                          : 'hover:bg-[#121212]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs uppercase tracking-wider text-gray-200 font-serif-gold font-semibold">
                          {thr.clientName}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500">
                          {new Date(thr.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 truncate max-w-[200px]" title={thr.lastMessage}>
                        {thr.lastMessage}
                      </p>
                      {thr.unreadCount > 0 && !isActive && (
                        <div className="mt-2 text-right">
                          <span className="bg-[#D4AF37] text-black font-semibold font-mono text-[9px] px-2 py-0.5 rounded-full">
                            {thr.unreadCount} Unread
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* RIGHTSIDE ACTIVE CHAT */}
        <div className="flex-1 flex flex-col bg-transparent relative">
          
          {activeThreadId ? (
            <>
              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8">
                    <Sparkles className="w-6 h-6 text-[#D4AF37] mb-3 animate-pulse" />
                    <p className="text-xs font-mono uppercase text-gray-400 tracking-wider">
                      Initial Contact Room
                    </p>
                    <p className="text-[10px] text-gray-600 font-sans max-w-sm mt-1">
                      Type your directive comments below to alert {settings.siteName || 'MK'} professionals immediately.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg) => {
                      const isSystem = msg.senderId === 'system';
                      const isMe = msg.senderId === currentUser.uid;
                      
                      if (isSystem) {
                        return (
                          <div key={msg.id} className="flex justify-center my-2">
                            <div className="border border-[#D4AF37]/20 bg-[#121212] px-4 py-2 rounded text-center max-w-md">
                              <p className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider mb-0.5">
                                {settings.siteName || 'MK'} Studio Notification
                              </p>
                              <p className="text-[11px] text-gray-400 font-sans">{msg.text}</p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div 
                          key={msg.id} 
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[70%] rounded p-4 ${
                            isMe 
                              ? 'bg-[#121212] border border-[#D4AF37]/35 text-white' 
                              : 'bg-[#1a1a1a] border border-[#D4AF37]/10 text-gray-200'
                          }`}>
                            <div className="flex items-center gap-2 mb-1 border-b border-white/5 pb-1">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] font-semibold">
                                {msg.senderName} 
                              </span>
                              {!isMe && (
                                <span className="text-[8px] bg-[#D4AF37] text-black font-semibold font-mono uppercase px-1 rounded">
                                  Staff
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-sans leading-relaxed break-words">{msg.text}</p>
                            <div className="text-right mt-1.5 flex items-center justify-end gap-1">
                              <span className="text-[8px] font-mono text-gray-500">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {isMe && <CheckCheck className="w-3 h-3 text-[#D4AF37]" />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSend} className="p-4 bg-black/30 border-t border-[#D4AF37]/15 flex gap-3">
                <input
                  type="text"
                  placeholder={isAgencyStaff ? `Type a reply to ${getActiveThreadClientName()}...` : "Discuss design objectives here..."}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 bg-[#121212] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded px-4 py-3 text-sm text-white outline-none "
                  id="chat-text-input"
                />
                <button
                  type="submit"
                  className="bg-[#D4AF37] text-black hover:bg-gold-light rounded px-5 flex items-center justify-center transition-all hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] duration-300"
                  id="chat-send-btn"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <MessageSquare className="w-10 h-10 text-gray-700 mb-4" />
              <p className="text-xs font-mono uppercase text-gray-500 tracking-widest">
                No active room selected
              </p>
              <p className="text-xs text-gray-600 font-sans max-w-xs mt-2 leading-relaxed">
                Choose an active client thread from the communications harbor panel to load active conversations.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
