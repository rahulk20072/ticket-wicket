import React from 'react';
import { Ticket, TicketStatus } from '../types';
import { Card } from './Common';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { Ticket as TicketIcon, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface DashboardProps {
  tickets: Ticket[];
}

export const Dashboard: React.FC<DashboardProps> = ({ tickets }) => {
  // Compute metrics
  const total = tickets.length;
  const open = tickets.filter(t => t.status === TicketStatus.OPEN).length;
  const inProgress = tickets.filter(t => t.status === TicketStatus.IN_PROGRESS).length;
  const resolved = tickets.filter(t => t.status === TicketStatus.RESOLVED).length;

  // Mock historical data generation for the chart
  // In a real app, this would come from the backend. Here we simulate a distribution.
  const chartData = [
    { name: 'Mon', Open: 4, InProgress: 2, Resolved: 5 },
    { name: 'Tue', Open: 3, InProgress: 5, Resolved: 3 },
    { name: 'Wed', Open: 6, InProgress: 4, Resolved: 6 },
    { name: 'Thu', Open: 2, InProgress: 6, Resolved: 8 },
    { name: 'Fri', Open: 5, InProgress: 3, Resolved: 4 },
    { name: 'Sat', Open: 1, InProgress: 1, Resolved: 2 },
    { name: 'Sun', Open: open, InProgress: inProgress, Resolved: resolved }, // Show current state for today
  ];

  const StatCard = ({ title, count, icon: Icon, color }: any) => (
    <Card className="p-6 flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{count}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </Card>
  );

  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
          <p className="text-gray-500 dark:text-slate-400">Overview of support performance and ticket status.</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Tickets" 
            count={total} 
            icon={TicketIcon} 
            color="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400" 
          />
          <StatCard 
            title="Open" 
            count={open} 
            icon={AlertCircle} 
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" 
          />
          <StatCard 
            title="In Progress" 
            count={inProgress} 
            icon={Clock} 
            color="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400" 
          />
          <StatCard 
            title="Resolved" 
            count={resolved} 
            icon={CheckCircle2} 
            color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400" 
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 p-6 min-h-[400px] flex flex-col">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Ticket Volume & Status (Last 7 Days)</h3>
                <div className="flex-1 w-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                            <XAxis 
                              dataKey="name" 
                              stroke="#64748b" 
                              fontSize={12} 
                              tickLine={false} 
                              axisLine={false} 
                            />
                            <YAxis 
                              stroke="#64748b" 
                              fontSize={12} 
                              tickLine={false} 
                              axisLine={false} 
                            />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                    borderRadius: '8px', 
                                    border: 'none', 
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                                }}
                                cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="Open" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                            <Bar dataKey="InProgress" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                            <Bar dataKey="Resolved" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Stats</h3>
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600 dark:text-slate-400">Resolution Rate</span>
                            <span className="font-medium text-gray-900 dark:text-white">{total > 0 ? Math.round((resolved/total)*100) : 0}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2">
                            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${total > 0 ? (resolved/total)*100 : 0}%` }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600 dark:text-slate-400">Backlog (Open)</span>
                            <span className="font-medium text-gray-900 dark:text-white">{total > 0 ? Math.round((open/total)*100) : 0}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${total > 0 ? (open/total)*100 : 0}%` }}></div>
                        </div>
                    </div>
                     <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg mt-8">
                        <h4 className="text-indigo-900 dark:text-indigo-200 font-medium text-sm mb-2">Team Efficiency</h4>
                        <p className="text-xs text-indigo-700 dark:text-indigo-400">
                           Average response time is <span className="font-bold">2.4 hours</span> this week, which is 15% faster than last week.
                        </p>
                    </div>
                </div>
            </Card>
        </div>
      </div>
    </div>
  );
};
