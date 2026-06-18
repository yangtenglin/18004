import { useEffect } from 'react';
import { useStore } from '../store/index.js';
import {
  Truck,
  MapPin,
  DollarSign,
  AlertTriangle,
  Calendar,
  TrendingUp,
  Star
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { dashboardStats, fetchAllData, loading } = useStore();

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  if (loading && !dashboardStats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const stats = [
    {
      label: '今日排班',
      value: dashboardStats?.todaySchedules || 0,
      icon: Calendar,
      color: 'from-primary-500 to-amber-500',
      bgColor: 'bg-primary-50',
      textColor: 'text-primary-600'
    },
    {
      label: '运营车辆',
      value: dashboardStats?.activeVehicles || 0,
      icon: Truck,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      label: '本周营收',
      value: `¥${dashboardStats?.weeklyRevenue?.toLocaleString() || 0}`,
      icon: DollarSign,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600'
    },
    {
      label: '库存预警',
      value: dashboardStats?.lowStockItems || 0,
      icon: AlertTriangle,
      color: dashboardStats?.lowStockItems ? 'from-red-500 to-rose-500' : 'from-stone-400 to-stone-500',
      bgColor: dashboardStats?.lowStockItems ? 'bg-red-50' : 'bg-stone-50',
      textColor: dashboardStats?.lowStockItems ? 'text-red-600' : 'text-stone-500',
      pulse: dashboardStats?.lowStockItems ? true : false
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl text-stone-800 mb-1">总览仪表盘</h1>
        <p className="text-stone-500">欢迎回来，查看今日运营概况</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="card overflow-hidden animate-slide-in-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`h-1 bg-gradient-to-r ${stat.color}`}></div>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-stone-500 text-sm">{stat.label}</p>
                  <p className={`text-3xl font-bold mt-2 ${stat.textColor} ${stat.pulse ? 'animate-pulse-slow' : ''}`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="card-header flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              近7日营收趋势
            </span>
          </div>
          <div className="p-5">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardStats?.weeklyTrend || []}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#FED7AA" />
                  <XAxis dataKey="date" stroke="#78716C" fontSize={12} />
                  <YAxis stroke="#78716C" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #FED7AA',
                      borderRadius: '8px',
                      color: '#78350F'
                    }}
                    formatter={(value: number) => [`¥${value.toLocaleString()}`, '营收']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#F97316"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="card-header flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            热门停靠点
          </div>
          <div className="p-5">
            {dashboardStats?.topLocation ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary-400 to-amber-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-xl text-stone-800 mb-1">
                  {dashboardStats.topLocation.name}
                </h3>
                <p className="text-stone-500 text-sm mb-4">本周热门停靠点</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-3xl font-bold text-primary-600">
                    {dashboardStats.topLocation.count}
                  </span>
                  <span className="text-stone-500">次排班</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-stone-400">
                <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无排班数据</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
