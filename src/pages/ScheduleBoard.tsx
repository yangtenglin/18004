import { useState, useEffect, useCallback, useMemo } from 'react';
import { useStore } from '../store/index.js';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragCancelEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Calendar,
  Clock,
  Truck,
  MapPin,
  AlertTriangle,
  X,
  Check,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  MoveRight
} from 'lucide-react';
import type { Schedule, Vehicle, Location, ConflictResult, TimeSlot } from '../../shared/types.js';

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const TIME_SLOTS: TimeSlot[] = [
  { start: '07:00', end: '09:00' },
  { start: '11:00', end: '13:00' },
  { start: '17:00', end: '19:00' },
];

interface DraggableVehicleCardProps {
  vehicle: Vehicle;
  schedule?: Schedule;
  location?: Location;
  conflict?: ConflictResult | null;
  onEdit?: (schedule: Schedule) => void;
  onDelete?: (id: string) => void;
}

function DraggableVehicleCard({ vehicle, schedule, location, conflict, onEdit, onDelete }: DraggableVehicleCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: schedule?.id || `vehicle-${vehicle.id}`,
    data: { type: schedule ? 'schedule' : 'vehicle', vehicle, schedule },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasConflict = conflict?.hasConflict;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-3 rounded-lg border-2 transition-all duration-200 ${
        hasConflict
          ? 'border-red-400 bg-red-50 animate-shake'
          : schedule
          ? 'border-primary-300 bg-primary-50 hover:border-primary-400'
          : 'border-stone-200 bg-white hover:border-stone-300'
      } cursor-grab active:cursor-grabbing`}
    >
      <div className="flex items-start gap-2">
        <div {...attributes} {...listeners} className="text-stone-400 hover:text-stone-600 mt-1">
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: vehicle.color }}
            />
            <span className="font-medium text-stone-800 text-sm truncate">{vehicle.name}</span>
            <span className="text-xs text-stone-400">{vehicle.plateNumber}</span>
          </div>
          {schedule && location && (
            <div className="mt-1 text-xs text-stone-600 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary-500" />
              <span className="truncate">{location.name}</span>
            </div>
          )}
          {hasConflict && (
            <div className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>{conflict?.message}</span>
            </div>
          )}
        </div>
        {schedule && onEdit && onDelete && (
          <div className="flex gap-1 ml-auto">
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(schedule); }}
              className="p-1 text-stone-400 hover:text-primary-600 rounded"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(schedule.id); }}
              className="p-1 text-stone-400 hover:text-red-600 rounded"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface DroppableCellProps {
  dayIndex: number;
  timeSlot: TimeSlot;
  schedules: Schedule[];
  vehicles: Vehicle[];
  locations: Location[];
  conflicts: Map<string, ConflictResult>;
  onEdit: (schedule: Schedule) => void;
  onDelete: (id: string) => void;
  isOver?: boolean;
}

function DroppableCell({ dayIndex, timeSlot, schedules, vehicles, locations, conflicts, onEdit, onDelete, isOver }: DroppableCellProps) {
  const { setNodeRef } = useSortable({
    id: `slot-${dayIndex}-${timeSlot.start}`,
    data: { type: 'slot', dayIndex, timeSlot },
  });

  return (
    <div
      ref={setNodeRef}
      className={`p-2 min-h-[80px] transition-colors duration-200 ${
        isOver ? 'bg-primary-100 ring-2 ring-primary-400' : 'bg-stone-50 hover:bg-stone-100'
      } rounded-lg border border-dashed border-stone-200`}
    >
      <SortableContext items={schedules.map(s => s.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {schedules.map(schedule => {
            const vehicle = vehicles.find(v => v.id === schedule.vehicleId);
            const location = locations.find(l => l.id === schedule.locationId);
            if (!vehicle || !location) return null;
            return (
              <DraggableVehicleCard
                key={schedule.id}
                vehicle={vehicle}
                schedule={schedule}
                location={location}
                conflict={conflicts.get(schedule.id) || null}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            );
          })}
        </div>
      </SortableContext>
    </div>
  );
}

export function ScheduleBoard() {
  const {
    schedules,
    vehicles,
    locations,
    fetchAllData,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    checkConflict,
  } = useStore();

  const [weekOffset, setWeekOffset] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeVehicle, setActiveVehicle] = useState<Vehicle | null>(null);
  const [activeSchedule, setActiveSchedule] = useState<Schedule | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [pendingSlot, setPendingSlot] = useState<{ dayIndex: number; timeSlot: TimeSlot } | null>(null);
  const [conflicts, setConflicts] = useState<Map<string, ConflictResult>>(new Map());
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const weekDates = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay() || 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek + 1 + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      return date.toISOString().split('T')[0];
    });
  }, [weekOffset]);

  const isToday = (date: string) => {
    return date === new Date().toISOString().split('T')[0];
  };

  const getSchedulesForSlot = useCallback((dayIndex: number, timeSlot: TimeSlot) => {
    const date = weekDates[dayIndex];
    return schedules.filter(
      s => s.date === date && s.timeSlot.start === timeSlot.start
    );
  }, [schedules, weekDates]);

  const unusedVehicles = useMemo(() => {
    const usedVehicleIds = new Set(schedules.map(s => s.vehicleId));
    return vehicles.filter(v => !usedVehicleIds.has(v.id));
  }, [schedules, vehicles]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    const checkAllConflicts = async () => {
      const newConflicts = new Map<string, ConflictResult>();
      for (const schedule of schedules) {
        const result = await checkConflict({
          vehicleId: schedule.vehicleId,
          locationId: schedule.locationId,
          date: schedule.date,
          timeSlot: schedule.timeSlot,
          excludeScheduleId: schedule.id
        });
        if (result.hasConflict) {
          newConflicts.set(schedule.id, result);
        }
      }
      setConflicts(newConflicts);
    };
    checkAllConflicts();
  }, [schedules, checkConflict]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    const data = event.active.data.current;
    if (data?.vehicle) {
      setActiveVehicle(data.vehicle);
    }
    if (data?.schedule) {
      setActiveSchedule(data.schedule);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    setActiveVehicle(null);
    setActiveSchedule(null);
    setOverId(null);

    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overId = over.id as string;

    if (!activeData?.vehicle) return;

    if (overId.startsWith('slot-')) {
      const [, dayIndexStr, timeSlotStart] = overId.split('-');
      const dayIndex = parseInt(dayIndexStr);
      const timeSlot = TIME_SLOTS.find(t => t.start === timeSlotStart);
      if (!timeSlot) return;

      const date = weekDates[dayIndex];
      const vehicle = activeData.vehicle;

      if (activeData.type === 'schedule') {
        const schedule = activeData.schedule as Schedule;
        const location = locations.find(l => l.id === schedule.locationId);
        if (!location) return;

        const conflict = await checkConflict({
          vehicleId: vehicle.id,
          locationId: location.id,
          date,
          timeSlot,
          excludeScheduleId: schedule.id
        });
        if (conflict.hasConflict) {
          alert(`无法移动：${conflict.message}`);
          return;
        }

        await updateSchedule(schedule.id, { date, timeSlot });
      } else {
        setPendingSlot({ dayIndex, timeSlot });
        setEditingSchedule(null);
        setShowModal(true);
      }
    }
  };

  const handleDragOver = (event: any) => {
    setOverId(event.over?.id as string || null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setActiveVehicle(null);
    setActiveSchedule(null);
    setOverId(null);
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingSlot || !activeVehicle) return;

    const form = e.target as HTMLFormElement;
    const locationId = (form.elements.namedItem('locationId') as HTMLSelectElement).value;

    const date = weekDates[pendingSlot.dayIndex];
    const timeSlot = pendingSlot.timeSlot;

    const conflict = await checkConflict({
      vehicleId: activeVehicle.id,
      locationId,
      date,
      timeSlot
    });
    if (conflict.hasConflict) {
      alert(`无法创建排班：${conflict.message}`);
      return;
    }

    await createSchedule({
      vehicleId: activeVehicle.id,
      locationId,
      date,
      timeSlot,
      status: 'scheduled',
    });

    setShowModal(false);
    setPendingSlot(null);
    setActiveVehicle(null);
  };

  const handleEditSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchedule) return;

    const form = e.target as HTMLFormElement;
    const locationId = (form.elements.namedItem('locationId') as HTMLSelectElement).value;
    const date = (form.elements.namedItem('date') as HTMLInputElement).value;
    const timeSlotStart = (form.elements.namedItem('timeSlot') as HTMLSelectElement).value;
    const timeSlot = TIME_SLOTS.find(t => t.start === timeSlotStart) || TIME_SLOTS[0];

    const conflict = await checkConflict({
      vehicleId: editingSchedule.vehicleId,
      locationId,
      date,
      timeSlot,
      excludeScheduleId: editingSchedule.id
    });
    if (conflict.hasConflict) {
      alert(`无法更新排班：${conflict.message}`);
      return;
    }

    await updateSchedule(editingSchedule.id, { locationId, date, timeSlot });
    setShowModal(false);
    setEditingSchedule(null);
  };

  const handleDeleteSchedule = async (id: string) => {
    if (confirm('确定要删除这个排班吗？')) {
      await deleteSchedule(id);
    }
  };

  const openEditModal = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setShowModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-stone-800 mb-1">排班调度台</h1>
          <p className="text-stone-500">拖拽车辆到时间段进行排班，自动检测时间冲突</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="p-2 rounded-lg border border-stone-200 hover:bg-stone-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-stone-200">
            <Calendar className="w-4 h-4 text-primary-500" />
            <span className="font-medium">
              {weekDates[0].replace(/-/g, '/')} - {weekDates[6].replace(/-/g, '/')}
            </span>
          </div>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="p-2 rounded-lg border border-stone-200 hover:bg-stone-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-1 card overflow-hidden">
          <div className="card-header flex items-center gap-2">
            <Truck className="w-5 h-5" />
            待分配车辆
          </div>
          <div className="p-4">
            <SortableContext
              items={unusedVehicles.map(v => `vehicle-${v.id}`)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {unusedVehicles.map(vehicle => (
                  <DraggableVehicleCard key={`vehicle-${vehicle.id}`} vehicle={vehicle} />
                ))}
                {unusedVehicles.length === 0 && (
                  <p className="text-center text-stone-400 py-8 text-sm">
                    所有车辆已分配排班
                  </p>
                )}
              </div>
            </SortableContext>
          </div>
        </div>

        <div className="xl:col-span-4 card overflow-hidden">
          <div className="card-header flex items-center gap-2">
            <Clock className="w-5 h-5" />
            排班日历
            {conflicts.size > 0 && (
              <span className="ml-auto flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" />
                {conflicts.size} 个冲突
              </span>
            )}
          </div>
          <div className="p-4 overflow-x-auto scrollbar-thin">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDragCancel={handleDragCancel}
            >
              <div className="min-w-[800px]">
                <div className="grid grid-cols-8 gap-2 mb-2">
                  <div className="text-center text-xs text-stone-400 py-2">时段</div>
                  {WEEK_DAYS.map((day, i) => (
                    <div
                      key={i}
                      className={`text-center py-2 rounded-lg text-sm font-medium ${
                        isToday(weekDates[i])
                          ? 'bg-primary-500 text-white'
                          : 'text-stone-600'
                      }`}
                    >
                      <div>{day}</div>
                      <div className="text-xs opacity-80">
                        {weekDates[i].slice(5).replace('-', '/')}
                      </div>
                    </div>
                  ))}
                </div>

                {TIME_SLOTS.map((timeSlot) => (
                  <div key={timeSlot.start} className="grid grid-cols-8 gap-2 mb-2">
                    <div className="flex items-center justify-center text-sm text-stone-500 bg-stone-100 rounded-lg py-2">
                      {timeSlot.start}
                      <MoveRight className="w-3 h-3 mx-1" />
                      {timeSlot.end}
                    </div>
                    {WEEK_DAYS.map((_, dayIndex) => {
                      const slotSchedules = getSchedulesForSlot(dayIndex, timeSlot);
                      const slotId = `slot-${dayIndex}-${timeSlot.start}`;
                      return (
                        <DroppableCell
                          key={slotId}
                          dayIndex={dayIndex}
                          timeSlot={timeSlot}
                          schedules={slotSchedules}
                          vehicles={vehicles}
                          locations={locations}
                          conflicts={conflicts}
                          onEdit={openEditModal}
                          onDelete={handleDeleteSchedule}
                          isOver={overId === slotId}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              <DragOverlay>
                {activeVehicle && (
                  <div className="p-3 rounded-lg border-2 border-primary-400 bg-primary-50 shadow-xl rotate-2 animate-bounce-slight">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: activeVehicle.color }}
                      />
                      <span className="font-medium text-stone-800 text-sm">{activeVehicle.name}</span>
                    </div>
                  </div>
                )}
              </DragOverlay>
            </DndContext>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-slide-in-up">
            <div className="card-header flex items-center justify-between rounded-t-2xl">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {editingSchedule ? '编辑排班' : '创建排班'}
              </span>
              <button
                onClick={() => {
                  setShowModal(false);
                  setPendingSlot(null);
                  setEditingSchedule(null);
                }}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={editingSchedule ? handleEditSchedule : handleCreateSchedule}
              className="p-6 space-y-4"
            >
              {(activeVehicle || editingSchedule) && (
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="text-sm text-stone-500 mb-1">车辆</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: (activeVehicle || vehicles.find(v => v.id === editingSchedule?.vehicleId))?.color }}
                    />
                    <span className="font-medium">
                      {(activeVehicle || vehicles.find(v => v.id === editingSchedule?.vehicleId))?.name}
                    </span>
                  </div>
                </div>
              )}

              {pendingSlot && (
                <div className="p-3 bg-amber-50 rounded-lg">
                  <p className="text-sm text-stone-500 mb-1">时间</p>
                  <p className="font-medium">
                    {WEEK_DAYS[pendingSlot.dayIndex]} {weekDates[pendingSlot.dayIndex]}
                    {' · '}{pendingSlot.timeSlot.start} - {pendingSlot.timeSlot.end}
                  </p>
                </div>
              )}

              {editingSchedule && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">
                      日期
                    </label>
                    <input
                      type="date"
                      name="date"
                      className="input-field"
                      defaultValue={editingSchedule.date}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">
                      时段
                    </label>
                    <select name="timeSlot" className="input-field" defaultValue={editingSchedule.timeSlot.start}>
                      {TIME_SLOTS.map(slot => (
                        <option key={slot.start} value={slot.start}>
                          {slot.start} - {slot.end}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  停靠点
                </label>
                <select
                  name="locationId"
                  className="input-field"
                  defaultValue={editingSchedule?.locationId}
                  required
                >
                  <option value="">请选择停靠点</option>
                  {locations.map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name}（容量：{location.capacity}辆）
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setPendingSlot(null);
                    setEditingSchedule(null);
                  }}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" />
                  {editingSchedule ? '保存修改' : '创建排班'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
