import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useAssistant } from '../context/AssistantContext';
import { 
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  Target,
  TrendingUp,
  Users,
  Zap,
  PlayCircle,
  PauseCircle,
  MoreHorizontal
} from 'lucide-react';
import { mockDashboardData } from '../data/mockData';

const Dashboard = () => {
  const { isActive, speakText } = useAssistant();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleTaskComplete = (taskId) => {
    // Mock task completion
    console.log(`Task ${taskId} marked as complete`);
  };

  const handleFileOpen = (fileName) => {
    // Mock file opening
    console.log(`Opening file: ${fileName}`);
  };

  const handleVoiceReport = () => {
    const report = `Good ${getTimeOfDay()}! Here's your daily overview: You have ${mockDashboardData.todayTasks.filter(t => !t.completed).length} pending tasks, ${mockDashboardData.recentFiles.length} active files in your workspace, and ${mockDashboardData.upcomingEvents.length} upcoming events. Your progress today is ${mockDashboardData.dailyProgress}%. Would you like me to elaborate on any specific area?`;
    speakText(report);
  };

  const getTimeOfDay = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  return (
    <div className="flex-1 overflow-auto bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Good {getTimeOfDay()}! Welcome back.
            </h1>
            <p className="text-slate-600 mt-1">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleVoiceReport} variant="outline" size="sm">
              <PlayCircle className="w-4 h-4 mr-2" />
              Voice Report
            </Button>
            <Badge variant={isActive ? "default" : "secondary"}>
              Butler {isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Tasks Today</p>
                  <p className="text-2xl font-bold">
                    {mockDashboardData.todayTasks.filter(t => t.completed).length}/
                    {mockDashboardData.todayTasks.length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Daily Progress</p>
                  <p className="text-2xl font-bold">{mockDashboardData.dailyProgress}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Active Files</p>
                  <p className="text-2xl font-bold">{mockDashboardData.recentFiles.length}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Notifications</p>
                  <p className="text-2xl font-bold">{mockDashboardData.notifications.length}</p>
                </div>
                <Zap className="w-8 h-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today's Tasks */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Today's Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDashboardData.todayTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <Button
                      size="sm"
                      variant={task.completed ? "default" : "outline"}
                      className="w-8 h-8 p-0"
                      onClick={() => handleTaskComplete(task.id)}
                    >
                      <CheckCircle className={`w-4 h-4 ${task.completed ? 'text-white' : 'text-slate-400'}`} />
                    </Button>
                    <div className="flex-1">
                      <p className={`font-medium ${task.completed ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span className="text-xs text-slate-500">{task.time}</span>
                        <Badge variant="outline" size="sm">{task.priority}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Files */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Recent Files
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDashboardData.recentFiles.map((file) => (
                  <div 
                    key={file.id} 
                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    onClick={() => handleFileOpen(file.name)}
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{file.name}</p>
                      <p className="text-xs text-slate-500">Modified {file.modified}</p>
                    </div>
                    <Badge variant="outline" size="sm">{file.type}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Events & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDashboardData.upcomingEvents.map((event) => (
                  <div key={event.id} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg">
                    <div className="w-12 h-12 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-xs font-medium text-slate-600">{event.month}</span>
                      <span className="text-sm font-bold text-slate-800">{event.day}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{event.title}</p>
                      <p className="text-sm text-slate-600">{event.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <FileText className="w-6 h-6" />
                  <span className="text-sm">New Document</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Calendar className="w-6 h-6" />
                  <span className="text-sm">Schedule Meeting</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Users className="w-6 h-6" />
                  <span className="text-sm">Team Update</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Target className="w-6 h-6" />
                  <span className="text-sm">Set Goals</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;