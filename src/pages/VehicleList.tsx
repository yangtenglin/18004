import { useState, useEffect } from 'react';
import { useStore } from '../store/index.js';
import {
  Truck,
  Plus,
  Edit2,
  Trash2,
  Phone,
  User,
  Calendar,
  Settings,
  X,
  Check
} from 'lucide-react';
import type { Vehicle } from '../../shared/types.js';

const statusLabels: Record<string, { label: string; className: string }> = {
  active: { label: '运营中', className: 'badge-success' },
  maintenance: { label: '维护中', className: 'badge-warning' },
  inactive: { label: '停运', className: 'badge-danger' }
};

const typeLabels: Record<string, string> = {
  truck: '大型餐车',
  trailer: '拖挂式餐车',
  cart: '移动小吃车'
};

export function VehicleList() {
  const { vehicles, fetchVehicles, createVehicle, updateVehicle, deleteVehicle } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState({
    plateNumber: '',
    name: '',
    type: 'truck' as Vehicle['type'],
    equipment: '' as string | string[],
    licenseExpiry: '',
    status: 'active' as Vehicle['status'],
    operator: '',
    phone: '',
    color: '#F97316'
  });

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const openModal = (vehicle?: Vehicle) => {
    if (vehicle) {
      setEditingVehicle(vehicle);
      setFormData({
        plateNumber: vehicle.plateNumber,
        name: vehicle.name,
        type: vehicle.type,
        equipment: vehicle.equipment.join(', '),
        licenseExpiry: vehicle.licenseExpiry,
        status: vehicle.status,
        operator: vehicle.operator,
        phone: vehicle.phone,
        color: vehicle.color
      });
    } else {
      setEditingVehicle(null);
      setFormData({
        plateNumber: '',
        name: '',
        type: 'truck',
        equipment: '',
        licenseExpiry: '',
        status: 'active',
        operator: '',
        phone: '',
        color: '#F97316'
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const equipment = Array.isArray(formData.equipment)
      ? formData.equipment
      : formData.equipment.split(',').map(s => s.trim()).filter(Boolean);

    const data = { ...formData, equipment };

    if (editingVehicle) {
      await updateVehicle(editingVehicle.id, data);
    } else {
      await createVehicle(data);
    }
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这辆餐车吗？')) {
      await deleteVehicle(id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-stone-800 mb-1">车辆档案</h1>
          <p className="text-stone-500">管理您的餐车队伍和设备信息</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          添加餐车
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle, index) => (
          <div
            key={vehicle.id}
            className="card overflow-hidden animate-slide-in-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="card-header flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                {vehicle.name}
              </span>
              <span className={`badge ${statusLabels[vehicle.status].className}`}>
                <span className={`status-dot status-${vehicle.status}`}></span>
                {statusLabels[vehicle.status].label}
              </span>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-center py-3 bg-gradient-to-r from-primary-50 to-amber-50 rounded-lg">
                <p className="font-display text-2xl text-primary-700 tracking-wider">
                  {vehicle.plateNumber}
                </p>
                <p className="text-stone-500 text-sm">{typeLabels[vehicle.type]}</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-stone-600">
                  <User className="w-4 h-4 text-primary-500" />
                  <span>负责人：{vehicle.operator}</span>
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Phone className="w-4 h-4 text-primary-500" />
                  <span>联系电话：{vehicle.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Calendar className="w-4 h-4 text-primary-500" />
                  <span>年检到期：{vehicle.licenseExpiry}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-stone-600 text-sm mb-2">
                  <Settings className="w-4 h-4 text-primary-500" />
                  <span>设备清单</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {vehicle.equipment.map(eq => (
                    <span
                      key={eq}
                      className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-stone-100">
                <button
                  onClick={() => openModal(vehicle)}
                  className="flex-1 btn-secondary text-sm py-1.5 flex items-center justify-center gap-1"
                >
                  <Edit2 className="w-4 h-4" />
                  编辑
                </button>
                <button
                  onClick={() => handleDelete(vehicle.id)}
                  className="btn-danger text-sm py-1.5 px-3 flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {vehicles.length === 0 && (
        <div className="text-center py-16 text-stone-400">
          <Truck className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">暂无餐车数据</p>
          <p className="text-sm">点击右上角按钮添加您的第一辆餐车</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-slide-in-up">
            <div className="card-header flex items-center justify-between rounded-t-2xl">
              <span className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                {editingVehicle ? '编辑餐车' : '添加餐车'}
              </span>
              <button
                onClick={() => setShowModal(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    车牌号
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.plateNumber}
                    onChange={e => setFormData({ ...formData, plateNumber: e.target.value })}
                    placeholder="例如：京A·88888"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    车辆名称
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="例如：香辣霸王餐车"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    车辆类型
                  </label>
                  <select
                    className="input-field"
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as Vehicle['type'] })}
                  >
                    <option value="truck">大型餐车</option>
                    <option value="trailer">拖挂式餐车</option>
                    <option value="cart">移动小吃车</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    运营状态
                  </label>
                  <select
                    className="input-field"
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as Vehicle['status'] })}
                  >
                    <option value="active">运营中</option>
                    <option value="maintenance">维护中</option>
                    <option value="inactive">停运</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  设备清单（用逗号分隔）
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.equipment as string}
                  onChange={e => setFormData({ ...formData, equipment: e.target.value })}
                  placeholder="例如：油炸锅, 烧烤架, 冷藏柜"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  年检到期日
                </label>
                <input
                  type="date"
                  className="input-field"
                  value={formData.licenseExpiry}
                  onChange={e => setFormData({ ...formData, licenseExpiry: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  车辆颜色
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    className="w-12 h-12 rounded-lg cursor-pointer border-2 border-stone-200"
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input-field flex-1"
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                    placeholder="#F97316"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    负责人
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.operator}
                    onChange={e => setFormData({ ...formData, operator: e.target.value })}
                    placeholder="例如：张师傅"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    联系电话
                  </label>
                  <input
                    type="tel"
                    className="input-field"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="例如：13800138000"
                    required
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
                  {editingVehicle ? '保存修改' : '添加餐车'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
