## 1. 架构设计

```mermaid
graph TB
    subgraph "客户端"
        A["React 前端 (Vite)"]
        B["Zustand 状态管理"]
        C["拖拽交互组件 (@dnd-kit)"]
        D["图表组件 (recharts)"]
        E["UI组件 (Tailwind CSS + Lucide)"]
    end
    
    subgraph "服务端"
        F["Express 4 API 服务"]
        G["路由中间件"]
        H["业务逻辑层"]
        I["数据持久化层"]
    end
    
    subgraph "数据存储"
        J["本地 JSON 文件存储"]
        K["vehicles.json - 车辆档案"]
        L["locations.json - 停靠点"]
        M["schedules.json - 排班记录"]
        N["inventory.json - 库存数据"]
        O["sales.json - 历史销售"]
    end
    
    subgraph "扩展接口 (预留)"
        P["天气API接口"]
        Q["评分计算模块"]
        R["利润模拟引擎"]
    end
    
    A <-->|REST API| F
    F --> G --> H --> I
    I <--> J
    J --> K & L & M & N & O
    H -.-> P & Q & R
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite@5 + Tailwind CSS@3
- **状态管理**: Zustand@4
- **拖拽库**: @dnd-kit/core + @dnd-kit/sortable
- **图表库**: recharts@2
- **图标**: lucide-react
- **后端**: Express@4 + TypeScript
- **初始化工具**: vite-init
- **包管理器**: npm（如无pnpm）
- **数据库**: 本地JSON文件（fs模块读写）
- **Mock数据**: 内置示例数据，首次启动自动初始化

## 3. 路由定义

| 路由路径 | 页面组件 | 功能描述 |
|----------|----------|----------|
| `/` | Dashboard | 总览仪表盘 |
| `/vehicles` | VehicleList | 车辆档案列表 |
| `/vehicles/:id` | VehicleDetail | 车辆详情/编辑 |
| `/locations` | LocationMap | 停靠点地图管理 |
| `/schedule` | ScheduleBoard | 拖拽排班台 |
| `/inventory` | InventoryCenter | 库存预估中心 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 共享类型定义 (shared/types.ts)

export interface Vehicle {
  id: string;
  plateNumber: string;
  name: string;
  type: 'truck' | 'trailer' | 'cart';
  equipment: string[];
  licenseExpiry: string;
  status: 'active' | 'maintenance' | 'inactive';
  operator: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  allowedTimeSlots: TimeSlot[];
  amenities: string[];
  rating: number;
  notes: string;
}

export interface TimeSlot {
  start: string; // HH:mm
  end: string;   // HH:mm
}

export interface Schedule {
  id: string;
  vehicleId: string;
  locationId: string;
  date: string;  // YYYY-MM-DD
  timeSlot: TimeSlot;
  status: 'scheduled' | 'completed' | 'cancelled';
  estimatedRevenue: number;
  actualRevenue?: number;
  weather?: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  ingredients: string[];
  estimatedSales: Record<string, number>; // locationId -> avgSales
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'ingredient' | 'packaging' | 'supplies';
  unit: string;
  currentStock: number;
  minStock: number;
  unitCost: number;
  supplier: string;
}

export interface SalesRecord {
  id: string;
  scheduleId: string;
  vehicleId: string;
  locationId: string;
  date: string;
  items: { menuItemId: string; quantity: number }[];
  totalRevenue: number;
  weather?: string;
  rating?: number;
}

export interface ConflictResult {
  hasConflict: boolean;
  type: 'vehicle' | 'location' | 'time';
  message: string;
  conflictingScheduleId?: string;
}

export interface WeatherForecast {
  date: string;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  temperature: number;
  weight: number; // 对销量的影响权重 0.5-1.5
}

export interface ProfitSimulation {
  scheduleId: string;
  estimatedCost: number;
  estimatedRevenue: number;
  estimatedProfit: number;
  breakEvenPoint: number;
}
```

### 4.2 API 接口列表

| 方法 | 路径 | 描述 | 请求体 | 响应体 |
|------|------|------|--------|--------|
| GET | `/api/vehicles` | 获取所有车辆 | - | `Vehicle[]` |
| GET | `/api/vehicles/:id` | 获取单辆车详情 | - | `Vehicle` |
| POST | `/api/vehicles` | 新增车辆 | `Omit<Vehicle, 'id' \| 'createdAt' \| 'updatedAt'>` | `Vehicle` |
| PUT | `/api/vehicles/:id` | 更新车辆 | `Partial<Vehicle>` | `Vehicle` |
| DELETE | `/api/vehicles/:id` | 删除车辆 | - | `{ success: boolean }` |
| GET | `/api/locations` | 获取所有停靠点 | - | `Location[]` |
| GET | `/api/locations/:id` | 获取停靠点详情 | - | `Location` |
| POST | `/api/locations` | 新增停靠点 | `Omit<Location, 'id'>` | `Location` |
| PUT | `/api/locations/:id` | 更新停靠点 | `Partial<Location>` | `Location` |
| DELETE | `/api/locations/:id` | 删除停靠点 | - | `{ success: boolean }` |
| GET | `/api/schedules` | 获取排班列表（可按日期过滤） | `?startDate=&endDate=` | `Schedule[]` |
| GET | `/api/schedules/:id` | 获取排班详情 | - | `Schedule` |
| POST | `/api/schedules` | 新增排班（含冲突检测） | `Omit<Schedule, 'id' \| 'createdAt'>` | `Schedule \| ConflictResult` |
| PUT | `/api/schedules/:id` | 更新排班 | `Partial<Schedule>` | `Schedule \| ConflictResult` |
| DELETE | `/api/schedules/:id` | 取消排班 | - | `{ success: boolean }` |
| POST | `/api/schedules/check-conflict` | 检测排班冲突 | `{ vehicleId, locationId, date, timeSlot }` | `ConflictResult` |
| GET | `/api/inventory` | 获取库存列表 | - | `InventoryItem[]` |
| PUT | `/api/inventory/:id` | 更新库存 | `Partial<InventoryItem>` | `InventoryItem` |
| GET | `/api/inventory/forecast` | 获取库存预估 | `?weekStart=` | `{ items: InventoryItem[], suggestions: PurchaseSuggestion[] }` |
| GET | `/api/sales` | 获取销售记录 | `?startDate=&endDate=` | `SalesRecord[]` |
| POST | `/api/sales` | 新增销售记录 | `Omit<SalesRecord, 'id'>` | `SalesRecord` |
| GET | `/api/dashboard/stats` | 获取仪表盘统计 | - | `DashboardStats` |
| GET | `/api/weather/:date` | 获取天气（预留扩展） | - | `WeatherForecast` |
| POST | `/api/simulation/profit` | 利润模拟（预留扩展） | `{ scheduleId, menuItems }` | `ProfitSimulation` |

## 5. 服务端架构

```mermaid
graph TD
    A["Express App"] --> B["路由层 (routes/)"]
    B --> C["中间件层 (middleware/)"]
    C --> D["业务逻辑层 (services/)"]
    D --> E["数据访问层 (repositories/)"]
    E --> F["JSON 文件存储 (data/)"]
    
    subgraph "分层说明"
        G["routes: API 端点定义"]
        H["middleware: 错误处理、日志、CORS"]
        I["services: 冲突检测、库存预估、利润计算"]
        J["repositories: JSON 文件读写封装"]
    end
    
    subgraph "目录结构"
        K["api/"]
        K --> L["src/"]
        L --> M["routes/"]
        L --> N["middleware/"]
        L --> O["services/"]
        L --> P["repositories/"]
        L --> Q["types/"]
        L --> R["data/"]
    end
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    VEHICLE ||--o{ SCHEDULE : "assigned to"
    LOCATION ||--o{ SCHEDULE : "hosts"
    SCHEDULE ||--o{ SALES_RECORD : "generates"
    MENU_ITEM ||--o{ SALES_ITEM : "sold in"
    SALES_RECORD ||--o{ SALES_ITEM : "contains"
    INVENTORY_ITEM ||--o{ MENU_ITEM : "used in"
    
    VEHICLE {
        string id PK
        string plateNumber
        string name
        string type
        json equipment
        date licenseExpiry
        string status
        string operator
        string phone
        datetime createdAt
        datetime updatedAt
    }
    
    LOCATION {
        string id PK
        string name
        string address
        float lat
        float lng
        int capacity
        json allowedTimeSlots
        json amenities
        float rating
        string notes
    }
    
    SCHEDULE {
        string id PK
        string vehicleId FK
        string locationId FK
        date date
        json timeSlot
        string status
        float estimatedRevenue
        float actualRevenue
        string weather
        datetime createdAt
    }
    
    SALES_RECORD {
        string id PK
        string scheduleId FK
        string vehicleId FK
        string locationId FK
        date date
        float totalRevenue
        string weather
        float rating
    }
    
    MENU_ITEM {
        string id PK
        string name
        string category
        float price
        float cost
        json ingredients
        json estimatedSales
    }
    
    INVENTORY_ITEM {
        string id PK
        string name
        string category
        string unit
        float currentStock
        float minStock
        float unitCost
        string supplier
    }
```

### 6.2 初始化数据

首次启动时自动创建以下 JSON 文件并填充示例数据：

- `vehicles.json`: 3辆示例餐车
- `locations.json`: 5个示例停靠点（商圈、写字楼、学校等）
- `schedules.json`: 本周2条示例排班
- `menu.json`: 8个示例菜品
- `inventory.json`: 15种示例库存原料
- `sales.json`: 过去4周的示例销售数据

### 6.3 数据持久化机制

- 使用 Node.js `fs/promises` 模块异步读写 JSON 文件
- 每次写入前读取原文件，合并后原子写入
- 自动备份机制：每次修改前创建 `.bak` 备份文件
- 数据校验：写入前使用 TypeScript 类型守卫验证数据格式
