import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Truck,
  MapPin,
  CalendarClock,
  Package,
  UtensilsCrossed,
  Cloud,
  TrendingUp
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: '总览仪表盘', icon: LayoutDashboard },
  { path: '/vehicles', label: '车辆档案', icon: Truck },
  { path: '/locations', label: '停靠点管理', icon: MapPin },
  { path: '/schedule', label: '排班调度', icon: CalendarClock },
  { path: '/inventory', label: '库存预估', icon: Package },
];

const extensionItems = [
  { path: '/weather', label: '天气权重', icon: Cloud, disabled: true },
  { path: '/analytics', label: '评分分析', icon: TrendingUp, disabled: true },
  { path: '/simulation', label: '利润模拟', icon: UtensilsCrossed, disabled: true },
];

export function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-gradient-to-b from-stone-800 to-stone-900 text-white flex flex-col shadow-2xl fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-stone-700">
        <h1 className="font-display text-2xl text-primary-400 flex items-center gap-2">
          <UtensilsCrossed className="w-7 h-7" />
          午市游牧者
        </h1>
        <p className="text-stone-400 text-sm mt-1">餐车运营管理系统</p>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto scrollbar-thin">
        <div className="mb-6">
          <p className="text-stone-500 text-xs uppercase tracking-wider mb-3 px-3 font-medium">
            核心功能
          </p>
          <ul className="space-y-1">
            {navItems.map(item => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-600 to-amber-600 text-white shadow-lg shadow-primary-500/30'
                        : 'text-stone-300 hover:bg-stone-700/50 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-stone-500 text-xs uppercase tracking-wider mb-3 px-3 font-medium">
            扩展功能
            <span className="ml-2 text-[10px] bg-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded">
              即将推出
            </span>
          </p>
          <ul className="space-y-1">
            {extensionItems.map(item => (
              <li key={item.path}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg opacity-50 cursor-not-allowed ${
                    item.disabled ? 'text-stone-500' : 'text-stone-300 hover:bg-stone-700/50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="p-4 border-t border-stone-700">
        <div className="bg-stone-700/50 rounded-lg p-3">
          <p className="text-stone-400 text-xs mb-1">数据存储</p>
          <p className="text-stone-300 text-sm flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            本地 JSON 存储
          </p>
        </div>
      </div>
    </aside>
  );
}
