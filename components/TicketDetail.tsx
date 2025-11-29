import React, { useState, useRef, useEffect } from 'react';
import { Ticket, Message, TicketStatus } from '../types';
import { generateTicketReply } from '../services/geminiService';
import { Button, Badge } from './Common';
import { Send, Sparkles, User, Clock, ChevronDown } from 'lucide-react';

interface TicketDetailProps {
  ticket: Ticket;
  onUpdateStatus: (ticketId: string, status: TicketStatus) => void;
  onSendMessage: (ticketId: string, content: string) => void;
}

export const TicketDetail: React.FC<TicketDetailProps> = ({ 
  ticket, onUpdateStatus, onSendMessage 
}) => {
  const [replyText, setReplyText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [ticket.messages]);

  const handleSend = () => {
    if (!replyText.trim()) return;
    onSendMessage(ticket.id, replyText);
    setReplyText('');
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    const suggestion = await generateTicketReply(ticket);
    setReplyText(suggestion);
    setIsGenerating(false);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 flex-1 overflow-hidden relative">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-950 sticky top-0 z-20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{ticket.subject}</h1>
            <Badge priority={ticket.priority}>{ticket.priority}</Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-slate-400 flex items-center gap-2">
            <User className="w-3 h-3" /> {ticket.customerName} &bull; <span className="text-xs">{ticket.customerEmail}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <select
              value={ticket.status}
              onChange={(e) => onUpdateStatus(ticket.id, e.target.value as TicketStatus)}
              className="appearance-none bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 py-2 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <option value={TicketStatus.OPEN}>Open</option>
              <option value={TicketStatus.IN_PROGRESS}>In Progress</option>
              <option value={TicketStatus.RESOLVED}>Resolved</option>
            </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-slate-400">
               <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50 dark:bg-slate-950/50">
        <div className="flex justify-center">
            <span className="text-xs text-gray-400 dark:text-slate-600 bg-gray-100 dark:bg-slate-900 px-3 py-1 rounded-full border border-gray-200 dark:border-slate-800">
                Ticket created on {new Date(ticket.createdAt).toLocaleDateString()}
            </span>
        </div>

        {ticket.messages.map((msg) => {
          const isAgent = msg.senderId === 'agent';
          return (
            <div key={msg.id} className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex flex-col max-w-[80%] ${isAgent ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1 px-1">
                   <span className="text-xs font-semibold text-gray-600 dark:text-slate-400">
                     {isAgent ? 'Support Agent' : ticket.customerName}
                   </span>
                   <span className="text-[10px] text-gray-400 dark:text-slate-500">
                     {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </span>
                </div>
                <div 
                  className={`
                    px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${isAgent 
                      ? 'bg-brand-600 text-white rounded-br-none' 
                      : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 border border-gray-100 dark:border-slate-700 rounded-bl-none'
                    }
                  `}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer Area */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 z-20">
        <div className="relative rounded-xl border border-gray-300 dark:border-slate-700 shadow-sm focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all bg-white dark:bg-slate-950">
          
          {/* AI Toolbar */}
          <div className="flex items-center justify-between px-2 py-2 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 rounded-t-xl">
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400 ml-2">Reply to customer</span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleGenerateAI} 
              loading={isGenerating}
              className="text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI Suggestion
            </Button>
          </div>

          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Type your reply here..."
            className="w-full p-3 min-h-[100px] max-h-[300px] resize-none focus:outline-none text-sm text-gray-800 dark:text-slate-200 bg-transparent"
          />
          
          <div className="flex justify-end p-2">
            <Button 
              onClick={handleSend} 
              disabled={!replyText.trim()}
              className="shadow-md"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Reply
            </Button>
          </div>
        </div>
        <p className="text-xs text-center text-gray-400 dark:text-slate-600 mt-2">
            Sending a reply will automatically change status to <strong>In Progress</strong>.
        </p>
      </div>
    </div>
  );
};
