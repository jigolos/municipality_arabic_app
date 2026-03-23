import { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ToastStack from "./components/ToastStack";
import DashboardView from "./components/DashboardView";
import CitizensView from "./components/CitizensView";
import HouseholdsView from "./components/HouseholdsView";
import PropertiesView from "./components/PropertiesView";
import BusinessesView from "./components/BusinessesView";
import ReportsView from "./components/ReportsView";
import SettingsView from "./components/SettingsView";
import { useData } from "./context/DataContext";

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toasts } = useData();

  const content = useMemo(() => {
    switch (activeView) {
      case "citizens":
        return <CitizensView />;
      case "households":
        return <HouseholdsView />;
      case "properties":
        return <PropertiesView />;
      case "businesses":
        return <BusinessesView />;
      case "reports":
        return <ReportsView />;
      case "settings":
        return <SettingsView />;
      case "dashboard":
      default:
        return <DashboardView goTo={setActiveView} />;
    }
  }, [activeView]);

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} setActiveView={setActiveView} open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="main-shell">
        <Header activeView={activeView} onMenu={() => setSidebarOpen(true)} />
        <main className="page-content">{content}</main>
      </div>

      <ToastStack toasts={toasts} />
    </div>
  );
}
