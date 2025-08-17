import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import FileWorkspace from "./components/FileWorkspace";
import AssistantChat from "./components/AssistantChat";
import NotificationCenter from "./components/NotificationCenter";
import ProjectManager from "./components/ProjectManager";
import Settings from "./components/Settings";
import Sidebar from "./components/Sidebar";
import { Toaster } from "./components/ui/toaster";
import { AssistantProvider } from "./context/AssistantContext";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AssistantProvider>
          <div className="flex h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/workspace" element={<FileWorkspace />} />
                <Route path="/assistant" element={<AssistantChat />} />
                <Route path="/notifications" element={<NotificationCenter />} />
                <Route path="/projects" element={<ProjectManager />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </div>
          </div>
          <Toaster />
        </AssistantProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;