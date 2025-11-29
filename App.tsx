import React, { useState, useEffect } from 'react';
import { TicketList } from './components/TicketList';
import { TicketDetail } from './components/TicketDetail';
import { Dashboard } from './components/Dashboard';
import { ThemeToggle, Button } from './components/Common';
import { Ticket, TicketStatus, FilterState, Message, Priority } from './types';
import { Inbox, LayoutDashboard, Ticket as TicketIcon, Loader2 } from 'lucide-react';
import { supabase } from './services/supabaseClient';

// --- Mock Data (for Seeding) ---
const initialTickets: Ticket[] = [
  {
    id: '1024', // Will be replaced by UUID during seed
    subject: 'Cannot access my account',
    customerName: 'Alice Johnson',
    customerEmail: 'alice@example.com',
    status: TicketStatus.OPEN,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString(), // 12 hours ago
    tags: ['Login', 'Bug'],
    messages: [
      {
        id: 'm1',
        ticketId: '1024',
        senderId: 'customer',
        content: "Hi, I'm trying to login but I keep getting a 500 error. Can you help?",
        timestamp: new Date(Date.now() - 86400000 * 0.5).toISOString(),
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
  },
  {
    id: '1027',
    subject: 'API Rate Limiting issues',
    customerName: 'Sarah Connor',
    customerEmail: 'sarah@skynet.net',
    status: TicketStatus.OPEN,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    tags: ['API', 'Dev'],
    messages: [
      {
        id: 'm1',
        ticketId: '1027',
        senderId: 'customer',
        content: "We are hitting rate limits on the production endpoint but our dashboard shows we are under quota. This is critical.",
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1028',
    subject: 'Typo on the landing page',
    customerName: 'Gary Designer',
    customerEmail: 'gary@pixelperfect.com',
    status: TicketStatus.RESOLVED,
    priority: Priority.LOW,
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    tags: ['UI', 'Bug'],
    messages: [
      {
        id: 'm1',
        ticketId: '1028',
        senderId: 'customer',
        content: "The header says 'SaaS Platfrom' instead of 'Platform'. Just a heads up.",
        timestamp: new Date(Date.now() - 86400000 * 8).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1028',
        senderId: 'agent',
        content: "Good catch, Gary! We fixed it.",
        timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1029',
    subject: 'How do I export PDF reports?',
    customerName: 'Linda Manager',
    customerEmail: 'linda@corp.inc',
    status: TicketStatus.IN_PROGRESS,
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    tags: ['How-to', 'Support'],
    messages: [
      {
        id: 'm1',
        ticketId: '1029',
        senderId: 'customer',
        content: "I can't find the button to download the monthly report as a PDF.",
        timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1029',
        senderId: 'agent',
        content: "Internal note: The button is hidden on mobile views. Need to check if she's on mobile.",
        timestamp: new Date(Date.now() - 86400000 * 0.9).toISOString(),
        isInternal: true,
      },
      {
        id: 'm3',
        ticketId: '1029',
        senderId: 'agent',
        content: "Hi Linda, are you accessing the dashboard from a desktop or a mobile device?",
        timestamp: new Date(Date.now() - 86400000 * 0.8).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1030',
    subject: 'Account locked out after password reset',
    customerName: 'James Bond',
    customerEmail: '007@mi6.gov.uk',
    status: TicketStatus.OPEN,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
    tags: ['Security', 'Login'],
    messages: [
      {
        id: 'm1',
        ticketId: '1030',
        senderId: 'customer',
        content: "I reset my password but now it says 'Account Suspended'. I need access immediately.",
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1031',
    subject: 'Integration with Slack',
    customerName: 'Team Rocket',
    customerEmail: 'jessie@rocket.com',
    status: TicketStatus.OPEN,
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    tags: ['Feature', 'Integration'],
    messages: [
      {
        id: 'm1',
        ticketId: '1031',
        senderId: 'customer',
        content: "Do you have a native Slack integration for notifications?",
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1032',
    subject: 'Refund not received yet',
    customerName: 'Angry Andy',
    customerEmail: 'andy@mad.com',
    status: TicketStatus.IN_PROGRESS,
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    tags: ['Billing', 'Complaint'],
    messages: [
      {
        id: 'm1',
        ticketId: '1032',
        senderId: 'customer',
        content: "It's been 5 days and I don't see the money in my bank.",
        timestamp: new Date(Date.now() - 86400000 * 6).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1032',
        senderId: 'agent',
        content: "Hi Andy, banks can take up to 7-10 business days. I've attached the refund receipt for your reference.",
        timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
        isInternal: false,
      },
      {
        id: 'm3',
        ticketId: '1032',
        senderId: 'customer',
        content: "Okay, I will wait 2 more days.",
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        isInternal: false,
      }
    ]
  },
  {
    id: '1033',
    subject: 'Upgrade to Enterprise Plan',
    customerName: 'Wayne Enterprises',
    customerEmail: 'bruce@wayne.com',
    status: TicketStatus.RESOLVED,
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    tags: ['Sales', 'Upgrade'],
    messages: [
      {
        id: 'm1',
        ticketId: '1033',
        senderId: 'customer',
        content: "We need more seats. How do we upgrade?",
        timestamp: new Date(Date.now() - 86400000 * 10).toISOString(),
        isInternal: false,
      },
      {
        id: 'm2',
        ticketId: '1033',
        senderId: 'agent',
        content: "I've connected you with our sales team. They upgraded your license.",
        timestamp: new Date(Date.now() - 86400000 * 9).toISOString(),
        isInternal: false,
      }
    ]
  }
];

type ViewMode = 'inbox' | 'dashboard';

export default function App() {
  const [view, setView] = useState<ViewMode>('inbox');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterState>({ status: 'All', dateRange: 'All' });

  // Fetch tickets from Supabase
  useEffect(() => {
    fetchTickets();
  }, []);

  const seedDatabase = async () => {
    console.log("Seeding database with initial data...");
    try {
      for (const ticket of initialTickets) {
        // 1. Insert Ticket
        const { data: ticketData, error: ticketError } = await supabase
          .from('tickets')
          .insert({
            subject: ticket.subject,
            customer_name: ticket.customerName,
            customer_email: ticket.customerEmail,
            status: ticket.status,
            priority: ticket.priority,
            tags: ticket.tags,
            created_at: ticket.createdAt
          })
          .select()
          .single();

        if (ticketError) throw ticketError;
        if (!ticketData) continue;

        // 2. Insert Messages for this ticket
        const messagesToInsert = ticket.messages.map(m => ({
          ticket_id: ticketData.id, // Use the real UUID from DB
          sender_id: m.senderId,
          content: m.content,
          is_internal: m.isInternal,
          created_at: m.timestamp
        }));

        const { error: msgError } = await supabase
          .from('messages')
          .insert(messagesToInsert);

        if (msgError) throw msgError;
      }
      console.log("Seeding complete.");
      // Fetch again to update UI
      await fetchTickets(false); 
    } catch (error) {
      console.error("Error seeding database:", error);
      // If seeding fails, we show empty state or fallback
      setTickets([]);
      setIsLoading(false);
    }
  };

  const fetchTickets = async (allowSeed = true) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('tickets')
        .select(`
          *,
          messages (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const formattedTickets: Ticket[] = data.map((t: any) => ({
          id: t.id,
          subject: t.subject,
          customerName: t.customer_name,
          customerEmail: t.customer_email,
          status: t.status as TicketStatus,
          priority: t.priority as Priority,
          createdAt: t.created_at,
          tags: t.tags || [],
          messages: (t.messages || [])
            .map((m: any) => ({
              id: m.id,
              ticketId: m.ticket_id,
              senderId: m.sender_id,
              content: m.content,
              timestamp: m.created_at,
              isInternal: m.is_internal
            }))
            .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        }));
        setTickets(formattedTickets);
        if (formattedTickets.length > 0 && !selectedTicketId) {
          setSelectedTicketId(formattedTickets[0].id);
        }
        setIsLoading(false);
      } else {
        // If DB is empty and we haven't tried seeding yet, seed it.
        if (allowSeed) {
          await seedDatabase();
        } else {
          setTickets([]);
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.warn("Error connecting to Supabase. Using fallback.", error);
      // Fallback to local mock only if connection completely fails
      setTickets(initialTickets);
      setSelectedTicketId(initialTickets[0].id);
      setIsLoading(false);
    }
  };

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || null;

  const handleUpdateStatus = async (ticketId: string, status: TicketStatus) => {
    // Optimistic Update
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));

    try {
      const { error } = await supabase
        .from('tickets')
        .update({ status })
        .eq('id', ticketId);
      
      if (error) {
        console.error("Failed to update status in DB", error);
      }
    } catch (err) {
      console.error("Supabase error:", err);
    }
  };

  const handleSendMessage = async (ticketId: string, content: string) => {
    const tempId = `temp-${Date.now()}`;
    const timestamp = new Date().toISOString();
    
    const newMessage: Message = {
      id: tempId,
      ticketId,
      senderId: 'agent',
      content,
      timestamp,
      isInternal: false,
    };

    // Optimistic Update
    setTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        const newStatus = t.status === TicketStatus.OPEN ? TicketStatus.IN_PROGRESS : t.status;
        return {
          ...t,
          status: newStatus,
          messages: [...t.messages, newMessage]
        };
      }
      return t;
    }));

    try {
      // 1. Insert Message
      const { data: msgData, error: msgError } = await supabase
        .from('messages')
        .insert({
          ticket_id: ticketId,
          sender_id: 'agent',
          content: content,
          is_internal: false
        })
        .select()
        .single();

      if (msgError) throw msgError;

      // 2. Update Ticket Status if needed
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket && ticket.status === TicketStatus.OPEN) {
         await supabase
          .from('tickets')
          .update({ status: TicketStatus.IN_PROGRESS })
          .eq('id', ticketId);
      }

      // 3. Update local ID with real ID from DB
      if (msgData) {
         setTickets(prev => prev.map(t => {
            if (t.id === ticketId) {
                return {
                    ...t,
                    messages: t.messages.map(m => m.id === tempId ? { ...m, id: msgData.id } : m)
                }
            }
            return t;
         }));
      }

    } catch (err) {
      console.error("Failed to send message to Supabase", err);
    }
  };

  if (isLoading) {
      return (
          <div className="flex h-screen w-screen items-center justify-center bg-gray-50 dark:bg-slate-950">
              <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
                  <p className="text-gray-500 dark:text-slate-400 font-medium">Loading tickets...</p>
              </div>
          </div>
      )
  }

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