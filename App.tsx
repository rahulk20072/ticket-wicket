import React, { useState } from 'react';
import { TicketList } from './components/TicketList';
import { TicketDetail } from './components/TicketDetail';
import { Dashboard } from './components/Dashboard';
import { ThemeToggle, Button } from './components/Common';
import { Ticket, TicketStatus, FilterState, Message, Priority } from './types';
import { Inbox, LayoutDashboard, Ticket as TicketIcon, LogOut } from 'lucide-react';

// --- Mock Data ---
const initialTickets: Ticket[] = [
  {
    id: '1024',
    subject: 'Cannot access my account',
    customerName: 'Alice Johnson',
    customerEmail: 'alice@example.com',
    status: TicketStatus.OPEN,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    tags: ['Login', 'Bug'],
    messages: [
      {
        id: 'm1',
        ticketId: '1024',
        senderId: 'customer',
        content: "Hi, I'm trying to login but I keep getting a 500 error. Can you help?",
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1025',
    subject: 'Billing question regarding invoice #992',
    customerName: 'Bob Smith',
    customerEmail: 'bob@enterprise.co',
    status: TicketStatus.IN_PROGRESS,
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    tags: ['Billing'],
    messages: [
      {
        id: 'm1',
        ticketId: '1025',
        senderId: 'customer',
        content: "I was charged twice for the last month. Please refund.",
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1025',
        senderId: 'agent',
        content: "Hi Bob, I'm checking your transaction history now. One moment.",
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        isInternal: true,
      }
    ]
  },
  {
    id: '1026',
    subject: 'Feature request: Dark mode',
    customerName: 'Charlie Davis',
    customerEmail: 'charlie@devs.io',
    status: TicketStatus.RESOLVED,
    priority: Priority.LOW,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    tags: ['Feature'],
    messages: [
      {
        id: 'm1',
        ticketId: '1026',
        senderId: 'customer',
        content: "Love the app! When are you adding dark mode?",
        timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1026',
        senderId: 'agent',
        content: "Hi Charlie! Good news, we just released it today! Check your settings.",
        timestamp: new Date(Date.now() - 86400000 * 4).toISOString(),
        isInternal: true,
      },
       {
        id: 'm3',
        ticketId: '1026',
        senderId: 'customer',
        content: "Awesome, works perfectly. Thanks!",
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
        isInternal: false,
      }
    ]
  }
];

type ViewMode = 'inbox' | 'dashboard';

export default function App() {
  const [view, setView] = useState<ViewMode>('inbox');
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(initialTickets[0].id);
  const [filter, setFilter] = useState<FilterState>({ status: 'All', dateRange: 'All' });

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || null;

  const handleUpdateStatus = (ticketId: string, status: TicketStatus) => {
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
  };

  const handleSendMessage = (ticketId: string, content: string) => {
    const newMessage: Message = {
      id: `m-${Date.now()}`,
      ticketId,
      senderId: 'agent',
      content,
      timestamp: new Date().toISOString(),
      isInternal: false,
    };

    setTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        // Automatically set status to In Progress if currently Open
        const newStatus = t.status === TicketStatus.OPEN ? TicketStatus.IN_PROGRESS : t.status;
        return {
          ...t,
          status: newStatus,
          messages: [...t.messages, newMessage]
        };
      }
      return t;
    }));
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-gray-100 font-sans">
      
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 flex-shrink-0 z-30">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-1.5 rounded-lg">
                <TicketIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-brand-400">
              TicketWicket
            </span>
          </div>

          <nav className="flex items-center gap-1">
            <Button 
              variant={view === 'inbox' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setView('inbox')}
              className={view === 'inbox' ? "bg-gray-100 dark:bg-slate-800 border-transparent" : ""}
            >
              <Inbox className="w-4 h-4 mr-2" />
              Inbox
            </Button>
            <Button 
              variant={view === 'dashboard' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setView('dashboard')}
              className={view === 'dashboard' ? "bg-gray-100 dark:bg-slate-800 border-transparent" : ""}
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="h-8 w-[1px] bg-gray-200 dark:bg-slate-800 mx-1"></div>
          <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/50 flex items-center justify-center text-brand-700 dark:text-brand-300 font-medium text-xs border border-brand-200 dark:border-brand-800">
                  JD
              </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {view === 'inbox' ? (
          <div className="flex h-full w-full">
            <TicketList 
              tickets={tickets} 
              selectedTicketId={selectedTicketId} 
              onSelectTicket={setSelectedTicketId}
              filter={filter}
              onFilterChange={setFilter}
            />
            {selectedTicket ? (
              <TicketDetail 
                ticket={selectedTicket} 
                onUpdateStatus={handleUpdateStatus}
                onSendMessage={handleSendMessage}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 text-gray-400">
                <Inbox className="w-16 h-16 mb-4 opacity-20" />
                <p>Select a ticket to view details</p>
              </div>
            )}
          </div>
        ) : (
          <Dashboard tickets={tickets} />
        )}
      </main>

    </div>
  );
}
