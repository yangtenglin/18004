import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/index.js';
import {
  Package,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit2,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import type { InventoryItem, PurchaseSuggestion } from '../../shared/types.js';

export function InventoryCenter() {
  const {
    inventory, sales, fetchInventory, fetchSales, updateInventory, generateForecast, fetchMenu
  } = useStore();
  const [weekOffset, setWeekOffset] = useState(0);
  const [forecast, setForecast] = useState<{ items: InventoryItem[]; suggestions: PurchaseSuggestion[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '肉类' as InventoryItem['category'],
    currentStock: 0,
    unit: 'kg',
    minStock: 10,
    pricePerUnit: 0,
    expiryDate: ''
  });

  const weekStart = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay() || 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek + 1 + weekOffset * 7);
    return monday.toISOString().split('T')[0];
  }, [weekOffset]);

  useEffect(() => {
    fetchInventory();
    fetchSales();
    fetchMenu();
  }, [fetchInventory, fetchSales, fetchMenu]);

  useEffect(() => {
    const loadForecast = async () => {
      setLoading(true);
      try {
        const data = await generateForecast(weekStart);
        setForecast(data);
      } catch (error) {
        console.error('Failed to load forecast:', error);
      } finally {
        setLoading(false);
      }
    };
    loadForecast();
  }, [weekStart, generateForecast]);

  const lowStockItems = inventory.filter(item => item.currentStock <= item.minStock);
  const stockValue = inventory.reduce((sum, item) => sum + item.currentStock * item.pricePerUnit, 0);

  const salesTrend = useMemo(() => {
    const last4Weeks = [];
    for (let i = 3; i >= 0; i--) {
      const weekStartDate = new Date(weekStart);
      weekStartDate.setDate(weekStartDate.getDate() - i * 7);
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);

      const weekSales = sales.filter(s => {
        const saleDate = new Date(s.date);
        return saleDate >= weekStartDate && saleDate <= weekEndDate;
      });

      last4Weeks.push({
        name: `第${4 - i}周`,
        销售额: weekSales.reduce((sum, s) => sum + s.totalAmount, 0),
        销量: weekSales.reduce((sum, s) => sum + s.itemsSold, 0)
      });
    }
    return last4Weeks;
  }, [sales, weekStart]);

  const openModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        category: item.category,
        currentStock: item.currentStock,
        unit: item.unit,
        minStock: item.minStock,
        pricePerUnit: item.pricePerUnit,
        expiryDate: item.expiryDate || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: '肉类',
        currentStock: 0,
        unit: 'kg',
        minStock: 10,
        pricePerUnit: 0,
        expiryDate: ''
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      await updateInventory(editingItem.id, formData);
    }
    setShowModal(false);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      '肉类': 'bg-red-100 text-red-700',
      '蔬菜': 'bg-green-100 text-green-700',
      '主食': 'bg-amber-100 text-amber-700',
      '调料': 'bg-purple-100 text-purple-700',
      '包装': 'bg-blue-100 text-blue-700',
      '饮品': 'bg-cyan-100 text-cyan-700',
      '其他': 'bg-stone-100 text-stone-700'
    };
    return colors[category] || colors['其他'];
  };

  const getStockStatus = (item: InventoryItem) => {
    const ratio = item.currentStock / item.minStock;
    if (ratio <= 0.5) return { text: '紧急缺货', color: 'text-red-600', bg: 'bg-red-100' };
    if (ratio <= 1) return { text: '库存不足', color: 'text-amber-600', bg: 'bg-amber-100' };
    return { text: '库存充足', color: 'text-green-600', bg: 'bg-green-100' };
  };

  const refreshForecast = async () => {
    setLoading(true);
    const data = await generateForecast(weekStart);
    setForecast(data);
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-stone-800 mb-1">库存预估中心</h1>
          <p className="text-stone-500">智能分析销售数据，预估原料需求，优化库存管理</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="p-2 rounded-lg border border-stone-200 hover:bg-stone-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="px-4 py-2 bg-white rounded-lg border border-stone-200 text-sm font-medium">
            {weekStart.replace(/-/g, '/')} 开始的一周
          </div>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="p-2 rounded-lg border border-stone-200 hover:bg-stone-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            onClick={refreshForecast}
            disabled={loading}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            刷新预估
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="text-stone-500 text-sm">库存品类</p>
                <p className="text-2xl font-bold text-stone-800">{inventory.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-stone-500 text-sm">库存总值</p>
                <p className="text-2xl font-bold text-stone-800">¥{stockValue.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-stone-500 text-sm">库存预警</p>
                <p className="text-2xl font-bold text-stone-800">{lowStockItems.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-stone-500 text-sm">预估采购</p>
                <p className="text-2xl font-bold text-stone-800">
                  ¥{forecast?.suggestions.reduce((sum, s) => sum + s.estimatedCost, 0).toFixed(2) || '0.00'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="card-header flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              当前库存
            </span>
            <button
              onClick={() => openModal()}
              className="text-white/80 hover:text-white text-sm flex items-center gap-1 bg-white/20 px-3 py-1 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              添加原料
            </button>
          </div>
          <div className="divide-y divide-stone-100 max-h-[400px] overflow-y-auto scrollbar-thin">
            {inventory.map((item, index) => {
              const status = getStockStatus(item);
              return (
                <div
                  key={item.id}
                  className="p-4 hover:bg-stone-50 transition-colors animate-slide-in-up"
                  style={{ animationDelay: `${index * 0.03}s` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </div>
                      <div>
                        <h4 className="font-medium text-stone-800">{item.name}</h4>
                        <p className="text-xs text-stone-500">
                          安全库存：{item.minStock} {item.unit}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-stone-800">
                          {item.currentStock}
                          <span className="text-sm font-normal text-stone-500"> {item.unit}</span>
                        </p>
                        <p className="text-xs text-stone-500">¥{item.pricePerUnit}/{item.unit}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                        {status.text}
                      </span>
                      <button
                        onClick={() => openModal(item)}
                        className="p-2 text-stone-400 hover:text-primary-600 rounded hover:bg-stone-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="card-header flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              库存预警
            </div>
            <div className="p-4 max-h-[200px] overflow-y-auto scrollbar-thin divide-y divide-stone-100">
              {lowStockItems.length === 0 ? (
                <p className="text-center text-stone-400 py-4 text-sm">
                  所有原料库存充足
                </p>
              ) : (
                lowStockItems.map(item => (
                  <div key={item.id} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-stone-800">{item.name}</span>
                        <p className="text-xs text-red-600">
                          仅剩 {item.currentStock} {item.unit} / 最低 {item.minStock} {item.unit}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="card-header flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              采购建议
            </div>
            <div className="p-4 max-h-[200px] overflow-y-auto scrollbar-thin divide-y divide-stone-100">
              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-6 h-6 text-stone-400 animate-spin mx-auto mb-2" />
                  <p className="text-stone-400 text-sm">正在生成预估中...</p>
                </div>
              ) : !forecast || forecast.suggestions.length === 0 ? (
                <p className="text-center text-stone-400 py-4 text-sm">
                  暂无采购需求
                </p>
              ) : (
                forecast.suggestions.map(suggestion => (
                  <div key={suggestion.itemId} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-stone-800">{suggestion.itemName}</span>
                        <p className="text-xs text-stone-500">
                          建议采购 {suggestion.suggestedQuantity} {suggestion.unit}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-primary-600">
                        ¥{suggestion.estimatedCost.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="card-header flex items-center gap-2">
          <Clock className="w-5 h-5" />
          销售趋势
        </div>
        <div className="p-5">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="name" stroke="#78716c" fontSize={12} />
                <YAxis stroke="#78716c" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1917',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="销售额"
                  stroke="#F97316"
                  strokeWidth={3}
                  dot={{ fill: '#F97316', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="销量"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-slide-in-up">
            <div className="card-header flex items-center justify-between rounded-t-2xl">
              <span className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                {editingItem ? '编辑原料' : '添加原料'}
              </span>
              <button
                onClick={() => setShowModal(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  原料名称
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例如：鸡胸肉"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    分类
                  </label>
                  <select
                    className="input-field"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as InventoryItem['category'] })}
                  >
                    <option value="肉类">肉类</option>
                    <option value="蔬菜">蔬菜</option>
                    <option value="主食">主食</option>
                    <option value="调料">调料</option>
                    <option value="包装">包装</option>
                    <option value="饮品">饮品</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    单位
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="kg / 个 / 箱"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    当前库存
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={formData.currentStock}
                    onChange={e => setFormData({ ...formData, currentStock: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    安全库存
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={formData.minStock}
                    onChange={e => setFormData({ ...formData, minStock: parseFloat(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    单价（元）
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={formData.pricePerUnit}
                    onChange={e => setFormData({ ...formData, pricePerUnit: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    保质期至
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.expiryDate}
                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" />
                  {editingItem ? '保存修改' : '添加原料'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
