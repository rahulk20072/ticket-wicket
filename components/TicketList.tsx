import React from 'react';
import { Ticket, TicketStatus, FilterState } from '../types';
import { Badge } from './Common';
import { Search, Filter, Calendar } from 'lucide-react';

interface TicketListProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  onSelectTicket: (id: string) => void;
  filter: FilterState;
  onFilterChange: (newFilter: FilterState) => void;
}

export const TicketList: React.FC<TicketListProps> = ({ 
  tickets, selectedTicketId, onSelectTicket, filter, onFilterChange 
}) => {
  
  // Filter Logic
  const filteredTickets = tickets.filter(ticket => {
    // Status Filter
    if (filter.status !== 'All' && ticket.status !== filter.status) {
      return false;
    }
    // Date Range Filter (Mock implementation for demo)
    const ticketDate = new Date(ticket.createdAt);
    const now = new Date();
    if (filter.dateRange === 'Today') {
      return ticketDate.toDateString() === now.toDateString();
    }
    if (filter.dateRange === 'Week') {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      return ticketDate >= weekAgo;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 w-full md:w-80 lg:w-96 flex-shrink-0">
      
      {/* Header / Filters */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Tickets</h2>
          <span className="text-xs text-gray-500 dark:text-slate-400 font-medium bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-full">
            {filteredTickets.length}
          </span>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search tickets..." 
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all dark:text-slate-200"
          />
        </div>

        <div className="flex gap-2">
          {/* Status Filter */}
          <div className="relative flex-1">
            <Filter className="absolute left-2 top-2 w-3.5 h-3.5 text-gray-500 z-10" />
            <select 
              value={filter.status}
              onChange={(e) => onFilterChange({ ...filter, status: e.target.value as any })}
              className="w-full pl-7 pr-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-md appearance-none focus:ring-1 focus:ring-brand-500 cursor-pointer dark:text-slate-300"
            >
              <option value="All">All Status</option>
              <option value={TicketStatus.OPEN}>Open</option>
              <option value={TicketStatus.IN_PROGRESS}>In Progress</option>
              <option value={TicketStatus.RESOLVED}>Resolved</option>
            </select>
          </div>

           {/* Date Filter */}
           <div className="relative flex-1">
            <Calendar className="absolute left-2 top-2 w-3.5 h-3.5 text-gray-500 z-10" />
            <select 
              value={filter.dateRange}
              onChange={(e) => onFilterChange({ ...filter, dateRange: e.target.value as any })}
              className="w-full pl-7 pr-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-md appearance-none focus:ring-1 focus:ring-brand-500 cursor-pointer dark:text-slate-300"
            >
              <option value="All">Any Time</option>
              <option value="Today">Today</option>
              <option value="Week">This Week</option>
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filteredTickets.map(ticket => (
          <div 
            key={ticket.id}
            onClick={() => onSelectTicket(ticket.id)}
            className={`
              p-4 border-b border-gray-100 dark:border-slate-800 cursor-pointer transition-colors
              hover:bg-gray-50 dark:hover:bg-slate-800/50
              ${selectedTicketId === ticket.id ? 'bg-brand-50 dark:bg-brand-900/20 border-l-4 border-l-brand-500' : 'border-l-4 border-l-transparent'}
            `}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">#{ticket.id}</span>
              <Badge status={ticket.status}>{ticket.status}</Badge>
            </div>
            <h3 className={`text-sm font-medium mb-1 line-clamp-1 ${selectedTicketId === ticket.id ? 'text-brand-700 dark:text-brand-300' : 'text-gray-900 dark:text-slate-200'}`}>
              {ticket.subject}
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 mb-2">
              {ticket.messages[ticket.messages.length - 1]?.content}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700 dark:text-slate-300 truncate max-w-[120px]">
                {ticket.customerName}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-slate-500">
                {new Date(ticket.messages[ticket.messages.length - 1]?.timestamp || ticket.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
        {filteredTickets.length === 0 && (
          <div className="p-8 text-center text-gray-400 dark:text-slate-500 text-sm">
            No tickets found.
          </div>
        )}
      </div>
    </div>
  );
};
