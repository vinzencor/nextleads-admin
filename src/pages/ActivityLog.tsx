import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Terminal, Activity, Filter } from 'lucide-react';
import { format } from 'date-fns';

interface ActivityEvent {
  id: string;
  timestamp: string;
  company_name: string;
  user_name: string;
  action: string;
  details: string;
  type: 'lead' | 'call' | 'user' | 'company' | 'system';
}

export const ActivityLog = () => {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadActivities();
    
    // Set up real-time subscription
    const subscription = supabase
      .channel('activity_log')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        handleRealtimeEvent(payload);
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (autoScroll && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [activities, autoScroll]);

  const loadActivities = async () => {
    // Load recent leads
    const { data: leads } = await supabase
      .from('leads')
      .select('*, companies(name), users(full_name)')
      .order('created_at', { ascending: false })
      .limit(50);

    // Load recent calls
    const { data: calls } = await supabase
      .from('call_logs')
      .select('*, companies(name), users(full_name), leads(name)')
      .order('created_at', { ascending: false })
      .limit(50);

    // Load recent users
    const { data: users } = await supabase
      .from('users')
      .select('*, companies(name)')
      .order('created_at', { ascending: false })
      .limit(50);

    const events: ActivityEvent[] = [];

    // Process leads
    leads?.forEach((lead: any) => {
      events.push({
        id: `lead-${lead.id}`,
        timestamp: lead.created_at,
        company_name: lead.companies?.name || 'Unknown',
        user_name: lead.users?.full_name || 'System',
        action: 'NEW_LEAD',
        details: `Created lead: ${lead.name} (${lead.source})`,
        type: 'lead',
      });
    });

    // Process calls
    calls?.forEach((call: any) => {
      events.push({
        id: `call-${call.id}`,
        timestamp: call.created_at,
        company_name: call.companies?.name || 'Unknown',
        user_name: call.users?.full_name || 'Unknown',
        action: 'CALL_MADE',
        details: `Called ${call.leads?.name || 'Unknown'} (${call.duration}s)`,
        type: 'call',
      });
    });

    // Process users
    users?.forEach((user: any) => {
      events.push({
        id: `user-${user.id}`,
        timestamp: user.created_at,
        company_name: user.companies?.name || 'Unknown',
        user_name: user.full_name,
        action: 'USER_CREATED',
        details: `New ${user.role} account created`,
        type: 'user',
      });
    });

    // Sort by timestamp
    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setActivities(events);
  };

  const handleRealtimeEvent = (payload: any) => {
    const event: ActivityEvent = {
      id: `realtime-${Date.now()}`,
      timestamp: new Date().toISOString(),
      company_name: 'Unknown',
      user_name: 'System',
      action: payload.eventType.toUpperCase(),
      details: `${payload.table} ${payload.eventType}`,
      type: 'system',
    };
    setActivities((prev) => [event, ...prev].slice(0, 100));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lead':
        return 'text-blue-400';
      case 'call':
        return 'text-green-400';
      case 'user':
        return 'text-purple-400';
      case 'company':
        return 'text-orange-400';
      case 'system':
        return 'text-gray-400';
      default:
        return 'text-white';
    }
  };

  const filteredActivities =
    filter === 'all' ? activities : activities.filter((a) => a.type === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-8 h-8" />
            Activity Log
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time system activity monitoring</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="rounded"
            />
            Auto-scroll
          </label>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('lead')}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            filter === 'lead'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Leads
        </button>
        <button
          onClick={() => setFilter('call')}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            filter === 'call'
              ? 'bg-green-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Calls
        </button>
        <button
          onClick={() => setFilter('user')}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            filter === 'user'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Users
        </button>
      </div>

      {/* Terminal */}
      <div className="bg-gray-900 rounded-xl border border-gray-700 shadow-2xl overflow-hidden">
        <div className="bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-gray-700">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-gray-400 text-sm ml-2">Activity Monitor</span>
          <span className="text-gray-500 text-xs ml-auto">{filteredActivities.length} events</span>
        </div>

        <div
          ref={terminalRef}
          className="p-4 h-[600px] overflow-y-auto font-mono text-sm"
          style={{ scrollBehavior: 'smooth' }}
        >
          {filteredActivities.map((activity) => (
            <div key={activity.id} className="mb-2 hover:bg-gray-800/50 p-2 rounded">
              <span className="text-gray-500">
                [{format(new Date(activity.timestamp), 'yyyy-MM-dd HH:mm:ss')}]
              </span>{' '}
              <span className={getTypeColor(activity.type)}>[{activity.action}]</span>{' '}
              <span className="text-yellow-400">{activity.company_name}</span> /{' '}
              <span className="text-cyan-400">{activity.user_name}</span> -{' '}
              <span className="text-white">{activity.details}</span>
            </div>
          ))}

          {filteredActivities.length === 0 && (
            <div className="text-gray-500 text-center py-12">
              <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No activity to display</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

