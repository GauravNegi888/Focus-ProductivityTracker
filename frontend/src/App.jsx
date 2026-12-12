import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Stats from "./pages/Stats";
import Reports from "./pages/Reports";

export default function App() {
  const [activeTab, setActiveTab] = useState("Stats");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="min-w-0 flex-1">
        {activeTab === "Stats" ? <Stats /> : <Reports />}
      </div>
    </div>
  );
}
