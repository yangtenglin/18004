import { useState, useEffect } from 'react';
import { useStore } from '../store/index.js';
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Star,
  Clock,
  Zap,
  X,
  Check,
  Navigation
} from 'lucide-react';
import type { Location } from '../../shared/types.js';

export function LocationMap() {
  const { locations, fetchLocations, createLocation, updateLocation, deleteLocation } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    lat: 39.9042,
    lng: 116.4074,
    capacity: 3,
    allowedTimeSlots: [{ start: '11:00', end: '13:00' }],
    amenities: '' as string | string[],
    rating: 4.5,
    notes: ''
  });

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const openModal = (location?: Location) => {
    if (location) {
      setEditingLocation(location);
      setFormData({
        name: location.name,
        address: location.address,
        lat: location.lat,
        lng: location.lng,
        capacity: location.capacity,
        allowedTimeSlots: location.allowedTimeSlots,
        amenities: location.amenities.join(', '),
        rating: location.rating,
        notes: location.notes
      });
    } else {
      setEditingLocation(null);
      setFormData({
        name: '',
        address: '',
        lat: 39.9042,
        lng: 116.4074,
        capacity: 3,
        allowedTimeSlots: [{ start: '11:00', end: '13:00' }],
        amenities: '',
        rating: 4.5,
        notes: ''
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amenities = Array.isArray(formData.amenities)
      ? formData.amenities
      : formData.amenities.split(',').map(s => s.trim()).filter(Boolean);

    const data = { ...formData, amenities };

    if (editingLocation) {
      await updateLocation(editingLocation.id, data);
    } else {
      await createLocation(data);
    }
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个停靠点吗？')) {
      await deleteLocation(id);
    }
  };

  const addTimeSlot = () => {
    setFormData({
      ...formData,
      allowedTimeSlots: [...formData.allowedTimeSlots, { start: '17:00', end: '19:00' }]
    });
  };

  const removeTimeSlot = (index: number) => {
    setFormData({
      ...formData,
      allowedTimeSlots: formData.allowedTimeSlots.filter((_, i) => i !== index)
    });
  };

  const updateTimeSlot = (index: number, field: 'start' | 'end', value: string) => {
    const newSlots = [...formData.allowedTimeSlots];
    newSlots[index] = { ...newSlots[index], [field]: value };
    setFormData({ ...formData, allowedTimeSlots: newSlots });
  };

  const minLat = Math.min(...locations.map(l => l.lat), 39.8);
  const maxLat = Math.max(...locations.map(l => l.lat), 40.1);
  const minLng = Math.min(...locations.map(l => l.lng), 116.2);
  const maxLng = Math.max(...locations.map(l => l.lng), 116.5);

  const mapToXY = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-stone-800 mb-1">停靠点管理</h1>
          <p className="text-stone-500">管理您的运营停靠点和预约时段</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          添加停靠点
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="card-header flex items-center gap-2">
            <Navigation className="w-5 h-5" />
            停靠点分布地图
          </div>
          <div className="p-5">
            <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-primary-100 h-96 overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                <svg width="100%" height="100%">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F97316" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>

              {locations.map(location => {
                const { x, y } = mapToXY(location.lat, location.lng);
                const isSelected = selectedLocation?.id === location.id;
                return (
                  <div
                    key={location.id}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                      isSelected ? 'scale-125 z-10' : 'hover:scale-110'
                    }`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    onClick={() => setSelectedLocation(isSelected ? null : location)}
                  >
                    <div className={`relative ${isSelected ? 'animate-bounce-slight' : ''}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ${
                        isSelected
                          ? 'bg-gradient-to-br from-primary-500 to-amber-500 shadow-glow'
                          : 'bg-gradient-to-br from-primary-400 to-amber-400 hover:shadow-glow'
                      }`}>
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div className={`absolute -bottom-1 left-1/2 transform -translate-x-1/2 translate-y-full whitespace-nowrap bg-white px-2 py-1 rounded text-xs font-medium shadow-md transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-0 hover:opacity-100'
                      }`}>
                        {location.name}
                      </div>
                    </div>
                  </div>
                );
              })}

              {locations.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-stone-400">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 mx-auto mb-2 opacity-50" />
                    <p>暂无停靠点数据</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-thin pr-2">
          {selectedLocation ? (
            <div className="card overflow-hidden animate-slide-in-up">
              <div className="card-header flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  停靠点详情
                </span>
                <button
                  onClick={() => setSelectedLocation(null)}
                  className="text-white/80 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <h3 className="font-bold text-lg text-stone-800">{selectedLocation.name}</h3>
                <p className="text-stone-600 text-sm">{selectedLocation.address}</p>

                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="font-medium">{selectedLocation.rating.toFixed(1)}</span>
                  <span className="text-stone-400 text-sm">评分</span>
                </div>

                <div className="flex items-center gap-2 text-stone-600 text-sm">
                  <Zap className="w-4 h-4 text-primary-500" />
                  <span>容量：{selectedLocation.capacity} 辆餐车</span>
                </div>

                <div>
                  <p className="text-sm text-stone-500 mb-2 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    可预约时段
                  </p>
                  <div className="space-y-1">
                    {selectedLocation.allowedTimeSlots.map((slot, i) => (
                      <div key={i} className="text-sm bg-primary-50 text-primary-700 px-3 py-1 rounded-full inline-block mr-2 mb-2">
                        {slot.start} - {slot.end}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm text-stone-500 mb-2">配套设施</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedLocation.amenities.map(a => (
                      <span key={a} className="px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-full">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedLocation.notes && (
                  <p className="text-sm text-stone-500 bg-stone-50 p-3 rounded-lg">
                    {selectedLocation.notes}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => openModal(selectedLocation)}
                    className="flex-1 btn-secondary text-sm py-1.5 flex items-center justify-center gap-1"
                  >
                    <Edit2 className="w-4 h-4" />
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(selectedLocation.id)}
                    className="btn-danger text-sm py-1.5 px-3 flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="card-header">
                <span className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  所有停靠点
                </span>
              </div>
              <div className="divide-y divide-stone-100">
                {locations.map((location, index) => (
                  <div
                    key={location.id}
                    className="p-4 hover:bg-stone-50 cursor-pointer transition-colors animate-slide-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onClick={() => setSelectedLocation(location)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-stone-800">{location.name}</h4>
                        <p className="text-xs text-stone-500 mt-0.5">{location.address}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-medium">{location.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl animate-slide-in-up max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="card-header flex items-center justify-between rounded-t-2xl sticky top-0 z-10">
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                {editingLocation ? '编辑停靠点' : '添加停靠点'}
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
                  停靠点名称
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例如：国贸商圈中心"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  详细地址
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="例如：北京市朝阳区建国门外大街1号"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    纬度
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    value={formData.lat}
                    onChange={e => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    经度
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    value={formData.lng}
                    onChange={e => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    容量（辆）
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={formData.capacity}
                    onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-stone-700">
                    可预约时段
                  </label>
                  <button
                    type="button"
                    onClick={addTimeSlot}
                    className="text-primary-600 text-sm hover:text-primary-700"
                  >
                    + 添加时段
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.allowedTimeSlots.map((slot, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="time"
                        className="input-field flex-1"
                        value={slot.start}
                        onChange={e => updateTimeSlot(index, 'start', e.target.value)}
                      />
                      <span className="text-stone-400">至</span>
                      <input
                        type="time"
                        className="input-field flex-1"
                        value={slot.end}
                        onChange={e => updateTimeSlot(index, 'end', e.target.value)}
                      />
                      {formData.allowedTimeSlots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTimeSlot(index)}
                          className="text-red-500 hover:text-red-700 p-2"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  配套设施（用逗号分隔）
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.amenities as string}
                  onChange={e => setFormData({ ...formData, amenities: e.target.value })}
                  placeholder="例如：电源, 水源, 遮阳棚"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  备注
                </label>
                <textarea
                  className="input-field min-h-[80px]"
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="输入备注信息..."
                />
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
                  {editingLocation ? '保存修改' : '添加停靠点'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
