import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { useAssistant } from '../context/AssistantContext';
import { 
  Bell,
  Mail,
  Calendar,
  FileText,
  Users,
  AlertTriangle,
  Settings,
  Search,
  Filter,
  MoreHorizontal,
  Check,
  X,
  Volume2,
  Archive
} from 'lucide-react';
import { mockDashboardData } from '../data/mockData';

const NotificationCenter = () => {
  const { speakText, voiceEnabled } = useAssistant();
  const [notifications, setNotifications] = useState(mockDashboardData.notifications);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'email': return Mail;
      case 'calendar': return Calendar;
      case 'file': return FileText;
      case 'team': return Users;
      case 'task': return AlertTriangle;
      case 'system': return Settings;
      default: return Bell;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    const matchesCategory = selectedCategory === 'all' || notification.type === selectedCategory;
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const highPriorityCount = notifications.filter(n => n.priority === 'high' && !n.read).length;

  const handleMarkAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const handleDeleteNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const handleVoiceReport = () => {
    const highPriorityNotifications = notifications.filter(n => n.priority === 'high' && !n.read);
    const report = `You have ${unreadCount} unread notifications. ${highPriorityCount} are high priority. ${
      highPriorityCount > 0 
        ? `High priority items include: ${highPriorityNotifications.map(n => n.title).join(', ')}.` 
        : 'No urgent items require immediate attention.'
    }`;
    speakText(report);
  };

  const categoryTabs = [
    { id: 'all', label: 'All', count: notifications.length },
    { id: 'email', label: 'Email', count: notifications.filter(n => n.type === 'email').length },
    { id: 'calendar', label: 'Calendar', count: notifications.filter(n => n.type === 'calendar').length },
    { id: 'task', label: 'Tasks', count: notifications.filter(n => n.type === 'task').length },
    { id: 'system', label: 'System', count: notifications.filter(n => n.type === 'system').length }
  ];

  return (
    <div className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Notification Center</h1>
              <p className="text-sm text-slate-600">
                {unreadCount} unread • {highPriorityCount} high priority
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {voiceEnabled && (
              <Button onClick={handleVoiceReport} variant="outline" size="sm">
                <Volume2 className="w-4 h-4 mr-2" />
                Voice Report
              </Button>
            )}
            <Button onClick={handleMarkAllAsRead} variant="outline" size="sm">
              <Check className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 h-full flex flex-col">
        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Tabs */}
        <Card className="flex-1 flex flex-col">
          <CardHeader className="pb-3">
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="grid grid-cols-5 w-full">
                {categoryTabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id} className="relative">
                    {tab.label}
                    {tab.count > 0 && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {tab.count}
                      </Badge>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full px-6">
              <div className="space-y-3 pb-6">
                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-lg font-medium">No notifications found</p>
                    <p className="text-sm">You're all caught up!</p>
                  </div>
                ) : (
                  filteredNotifications.map((notification) => {
                    const Icon = getNotificationIcon(notification.type);
                    return (
                      <div
                        key={notification.id}
                        className={`flex items-start gap-4 p-4 rounded-lg border transition-colors hover:bg-slate-50 ${
                          notification.read ? 'bg-white border-slate-200' : 'bg-blue-50 border-blue-200'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          notification.priority === 'high' ? 'bg-red-100 text-red-600' :
                          notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`font-medium text-slate-800 ${!notification.read ? 'font-semibold' : ''}`}>
                              {notification.title}
                            </h3>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Badge
                                variant="outline"
                                className={`text-xs ${getPriorityColor(notification.priority)}`}
                              >
                                {notification.priority}
                              </Badge>
                              <span className="text-xs text-slate-500">{notification.timestamp}</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                            {notification.content}
                          </p>
                          
                          <div className="flex items-center gap-2 mt-3">
                            <Badge variant="outline" className="text-xs">
                              {notification.type}
                            </Badge>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"
                            onClick={() => handleDeleteNotification(notification.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NotificationCenter;