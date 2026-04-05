import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard as DashboardIcon, 
  Dumbbell, 
  Utensils, 
  Moon, 
  Settings as SettingsIcon, 
  Bell, 
  Calendar, 
  Footprints, 
  Flame, 
  Droplets, 
  ChevronRight as ChevronRightIcon, 
  Plus, 
  Activity,
  User
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { HealthMetric } from './types';
import LogActivityModal from './components/LogActivityModal';

export default function App() {
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/metrics');
      const data = await res.json();
      setMetrics(data.reverse()); // Show chronological for chart
    } catch (err) {
      console.error('Failed to fetch metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const latestMetric = metrics[metrics.length - 1] || {
    steps: 0,
    water: 0,
    sleep: 0,
    date: new Date().toISOString().split('T')[0]
  };

  const chartData = metrics.slice(-7).map(m => ({
    name: new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' }),
    steps: m.steps,
  }));

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-sans text-[#191c1e] flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-64 bg-white/70 backdrop-blur-xl border-r border-slate-200 z-40">
        <div className="px-8 py-10">
          <h1 className="text-xl font-bold text-emerald-800 tracking-tight">Clinical Sanctuary</h1>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mt-1">Premium Wellness</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <NavItem icon={<DashboardIcon size={20} />} label="Dashboard" active />
          <NavItem icon={<Dumbbell size={20} />} label="Workouts" />
          <NavItem icon={<Utensils size={20} />} label="Nutrition" />
          <NavItem icon={<Moon size={20} />} label="Sleep" />
          <NavItem icon={<SettingsIcon size={20} />} label="Settings" />
        </nav>

        <div className="p-6">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full py-4 bg-gradient-to-br from-emerald-700 to-emerald-500 text-white font-bold rounded-full text-sm active:scale-95 transition-all shadow-lg shadow-emerald-900/10"
          >
            Log Activity
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        {/* Header */}
        <header className="flex justify-between items-center px-6 py-4 sticky top-0 bg-white/70 backdrop-blur-xl z-30 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Good morning, Alex!</h2>
            <p className="text-sm text-slate-500 font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Bell size={20} />
            </button>
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Calendar size={20} />
            </button>
            <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-emerald-100 bg-emerald-50 flex items-center justify-center">
              <User className="text-emerald-600" size={24} />
            </div>
          </div>
        </header>

        <main className="p-6 md:p-10 max-w-7xl mx-auto">
          {/* Metrics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <MetricCard 
              icon={<Footprints className="text-emerald-600" />} 
              label="Daily Steps" 
              value={latestMetric.steps.toLocaleString()} 
              target="/ 10,000"
              progress={(latestMetric.steps / 10000) * 100}
              color="emerald"
              trend="+12%"
            />
            <MetricCard 
              icon={<Flame className="text-orange-600" />} 
              label="Calories Burned" 
              value={(latestMetric.steps * 0.04).toFixed(0)} 
              unit="kcal"
              color="orange"
              footer="Active for 45 mins today"
            />
            <MetricCard 
              icon={<Droplets className="text-blue-600" />} 
              label="Water Intake" 
              value={(latestMetric.water / 1000).toFixed(1)} 
              target="/ 2.5L"
              progress={(latestMetric.water / 2500) * 100}
              color="blue"
              isRing
            />
            <MetricCard 
              icon={<Moon className="text-indigo-600" />} 
              label="Hours of Sleep" 
              value={`${Math.floor(latestMetric.sleep)}h ${Math.round((latestMetric.sleep % 1) * 60)}m`} 
              color="indigo"
              footer="Deep sleep: 2h 40m"
            />
          </section>

          {/* Charts & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Activity Overview</h3>
                  <p className="text-sm text-slate-500">Your performance over the last 7 days</p>
                </div>
                <select className="bg-slate-50 border-none text-xs font-bold text-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500">
                  <option>This Week</option>
                  <option>Last Week</option>
                </select>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                      dy={10}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="steps" 
                      stroke="#059669" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorSteps)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Activity</h3>
              <div className="space-y-6">
                <ActivityItem 
                  icon={<Activity size={18} className="text-emerald-600" />} 
                  title="Morning Jog - 5.2km" 
                  time="20 mins ago" 
                  bgColor="bg-emerald-50"
                />
                <ActivityItem 
                  icon={<Droplets size={18} className="text-blue-600" />} 
                  title="Drank 500ml Water" 
                  time="1 hour ago" 
                  bgColor="bg-blue-50"
                />
                <ActivityItem 
                  icon={<Dumbbell size={18} className="text-purple-600" />} 
                  title="Leg Workout" 
                  time="Today, 8:00 AM" 
                  bgColor="bg-purple-50"
                />
                <ActivityItem 
                  icon={<Moon size={18} className="text-indigo-600" />} 
                  title="Sleep Goal Reached" 
                  time="Today, 7:15 AM" 
                  bgColor="bg-indigo-50"
                />
              </div>
              <button className="w-full mt-8 py-3 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors">
                View All Activity
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Floating Action Button (Mobile) */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="md:hidden fixed bottom-8 right-6 h-16 w-16 rounded-full bg-emerald-700 text-white shadow-xl flex items-center justify-center active:scale-90 transition-transform z-50"
      >
        <Plus size={32} />
      </button>

      <LogActivityModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchMetrics}
      />
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <a 
      href="#" 
      className={cn(
        "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-150 font-headline",
        active 
          ? "text-emerald-700 font-bold border-r-4 border-emerald-600 bg-emerald-50/50" 
          : "text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/50"
      )}
    >
      {icon}
      <span className="tracking-tight">{label}</span>
    </a>
  );
}

function MetricCard({ 
  icon, 
  label, 
  value, 
  target, 
  unit, 
  progress, 
  color, 
  trend, 
  footer, 
  isRing 
}: any) {
  const colorMap: any = {
    emerald: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };

  return (
    <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-100 hover:bg-white transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2 rounded-lg", colorMap[color])}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{trend}</span>
        )}
        {isRing && (
          <div className="relative h-12 w-12">
            <svg className="h-full w-full transform -rotate-90">
              <circle className="text-slate-100" cx="24" cy="24" r="20" fill="transparent" stroke="currentColor" strokeWidth="4" />
              <circle 
                className="text-blue-500" 
                cx="24" cy="24" r="20" 
                fill="transparent" 
                stroke="currentColor" 
                strokeWidth="4" 
                strokeDasharray="125.6" 
                strokeDashoffset={125.6 - (125.6 * (progress || 0)) / 100}
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>
      
      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</h3>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</span>
        {target && <span className="text-sm text-slate-400">{target}</span>}
        {unit && <span className="text-sm text-slate-400">{unit}</span>}
      </div>

      {progress !== undefined && !isRing && (
        <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className={cn("h-full rounded-full", color === 'emerald' ? 'bg-emerald-500' : 'bg-blue-500')}
          />
        </div>
      )}

      {footer && (
        <p className={cn("mt-4 text-xs font-medium", color === 'indigo' ? 'text-indigo-600 font-bold' : 'text-slate-400 italic')}>
          {footer}
        </p>
      )}
    </div>
  );
}

function ActivityItem({ icon, title, time, bgColor }: any) {
  return (
    <div className="flex items-center gap-4 group cursor-pointer">
      <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center transition-colors group-hover:opacity-80", bgColor)}>
        {icon}
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-bold text-slate-800">{title}</h4>
        <p className="text-xs text-slate-400">{time}</p>
      </div>
      <ChevronRightIcon className="text-slate-300" size={16} />
    </div>
  );
}
