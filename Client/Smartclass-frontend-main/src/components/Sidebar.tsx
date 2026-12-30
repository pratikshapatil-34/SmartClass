import {
  AlertTriangle,
  Building2,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/faculty', label: 'Faculty Management', icon: Users, end: false },
  { to: '/classrooms', label: 'Classroom Management', icon: Building2, end: false },
  { to: '/subjects', label: 'Subject Management', icon: GraduationCap, end: false },
  { to: '/timetable', label: 'Timetable', icon: CalendarDays, end: false },
  { to: '/conflicts', label: 'Conflict Report', icon: AlertTriangle, end: false },
  { to: '/generate', label: 'Generate Timetable', icon: Wand2, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-navy-900">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500">
          <GraduationCap className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">SmartClass</p>
          <p className="text-xs text-navy-300">Timetable Scheduler</p>
        </div>
        {onNavigate && (
          <button
            onClick={onNavigate}
            className="ml-auto rounded-lg p-1.5 text-navy-300 hover:bg-navy-800 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-navy-700 text-white'
                  : 'text-navy-200 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-navy-800 px-6 py-4">
        <p className="text-xs text-navy-300">SmartClass v1.0</p>
      </div>
    </div>
  );
}
