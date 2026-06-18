import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout.js";
import { Dashboard } from "./pages/Dashboard.js";
import { VehicleList } from "./pages/VehicleList.js";
import { LocationMap } from "./pages/LocationMap.js";
import { ScheduleBoard } from "./pages/ScheduleBoard.js";
import { InventoryCenter } from "./pages/InventoryCenter.js";
import { ToastContainer } from "./components/ToastContainer.js";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="vehicles" element={<VehicleList />} />
          <Route path="locations" element={<LocationMap />} />
          <Route path="schedule" element={<ScheduleBoard />} />
          <Route path="inventory" element={<InventoryCenter />} />
          <Route path="weather" element={
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">☀️</span>
                </div>
                <h2 className="font-display text-2xl text-stone-800 mb-2">天气权重</h2>
                <p className="text-stone-500">即将推出，敬请期待</p>
              </div>
            </div>
          } />
          <Route path="ratings" element={
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">⭐</span>
                </div>
                <h2 className="font-display text-2xl text-stone-800 mb-2">评分系统</h2>
                <p className="text-stone-500">即将推出，敬请期待</p>
              </div>
            </div>
          } />
          <Route path="simulation" element={
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">📈</span>
                </div>
                <h2 className="font-display text-2xl text-stone-800 mb-2">利润模拟</h2>
                <p className="text-stone-500">即将推出，敬请期待</p>
              </div>
            </div>
          } />
        </Route>
      </Routes>
      <ToastContainer />
    </Router>
  );
}
