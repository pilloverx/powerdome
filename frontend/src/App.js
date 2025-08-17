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
import LoginForm from "./components/Auth/LoginForm";
import { Toaster } from "./components/ui/toaster";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AssistantProvider } from "./context/AssistantContext";

// Main App Component with Authentication Check
const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 bg-white rounded-md opacity-80"></div>
          </div>
          <p className="text-slate-600">Loading Digital Butler...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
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
      </AssistantProvider>
    </BrowserRouter>
  );
};

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <AppContent />
        <Toaster />
      </AuthProvider>
    </div>
  );
}

export default App;