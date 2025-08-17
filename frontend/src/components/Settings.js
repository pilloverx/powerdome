import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAssistant } from '../context/AssistantContext';
import { useToast } from '../hooks/use-toast';
import { 
  Settings as SettingsIcon,
  Bot,
  Bell,
  Volume2,
  Clock,
  User,
  Shield,
  Database,
  Palette,
  Save
} from 'lucide-react';

const Settings = () => {
  const {
    checkInInterval,
    setCheckInInterval,
    voiceEnabled,
    setVoiceEnabled,
    isActive
  } = useAssistant();
  
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    // Assistant Settings
    assistantName: 'Digital Butler',
    proactiveMode: isActive,
    checkInFrequency: checkInInterval,
    voiceResponse: voiceEnabled,
    smartSuggestions: true,
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    calendarReminders: true,
    taskDeadlines: true,
    quietHoursEnabled: true,
    quietStart: '22:00',
    quietEnd: '07:00',
    
    // Voice Settings
    voiceVolume: 80,
    speechRate: 90,
    voiceGender: 'female',
    
    // Privacy Settings
    dataSharing: false,
    analytics: true,
    crashReports: true,
    
    // Appearance
    theme: 'light',
    compactMode: false,
    animationsEnabled: true
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Apply specific settings immediately
    if (key === 'checkInFrequency') {
      setCheckInInterval(value);
    } else if (key === 'voiceResponse') {
      setVoiceEnabled(value);
    }
  };

  const handleSaveSettings = () => {
    // Mock save settings
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated successfully",
    });
  };

  const handleResetSettings = () => {
    // Mock reset to defaults
    toast({
      title: "Settings Reset",
      description: "All settings have been reset to default values",
    });
  };

  return (
    <div className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
              <SettingsIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Settings</h1>
              <p className="text-sm text-slate-600">Customize your digital butler experience</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleResetSettings}>
              Reset to Default
            </Button>
            <Button onClick={handleSaveSettings} className="bg-slate-800 hover:bg-slate-700">
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 h-full">
        <Tabs defaultValue="assistant" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="assistant">Assistant</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="voice">Voice</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-auto">
            <TabsContent value="assistant" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="w-5 h-5" />
                    Assistant Behavior
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="assistantName">Assistant Name</Label>
                    <Input
                      id="assistantName"
                      value={settings.assistantName}
                      onChange={(e) => handleSettingChange('assistantName', e.target.value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Proactive Mode</Label>
                      <p className="text-sm text-slate-500">
                        Allow assistant to check in periodically
                      </p>
                    </div>
                    <Switch
                      checked={settings.proactiveMode}
                      onCheckedChange={(checked) => handleSettingChange('proactiveMode', checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Check-in Frequency (minutes): {settings.checkInFrequency}</Label>
                    <Slider
                      value={[settings.checkInFrequency]}
                      onValueChange={([value]) => handleSettingChange('checkInFrequency', value)}
                      max={120}
                      min={5}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>5 min</span>
                      <span>2 hours</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Smart Suggestions</Label>
                      <p className="text-sm text-slate-500">
                        Get intelligent task and file recommendations
                      </p>
                    </div>
                    <Switch
                      checked={settings.smartSuggestions}
                      onCheckedChange={(checked) => handleSettingChange('smartSuggestions', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Notification Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-slate-500">Receive notifications via email</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-slate-500">Browser push notifications</p>
                    </div>
                    <Switch
                      checked={settings.pushNotifications}
                      onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Calendar Reminders</Label>
                      <p className="text-sm text-slate-500">Upcoming event notifications</p>
                    </div>
                    <Switch
                      checked={settings.calendarReminders}
                      onCheckedChange={(checked) => handleSettingChange('calendarReminders', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Task Deadlines</Label>
                      <p className="text-sm text-slate-500">Deadline approaching alerts</p>
                    </div>
                    <Switch
                      checked={settings.taskDeadlines}
                      onCheckedChange={(checked) => handleSettingChange('taskDeadlines', checked)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Quiet Hours
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Quiet Hours</Label>
                      <p className="text-sm text-slate-500">Silence non-urgent notifications</p>
                    </div>
                    <Switch
                      checked={settings.quietHoursEnabled}
                      onCheckedChange={(checked) => handleSettingChange('quietHoursEnabled', checked)}
                    />
                  </div>

                  {settings.quietHoursEnabled && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="quietStart">Start Time</Label>
                        <Input
                          id="quietStart"
                          type="time"
                          value={settings.quietStart}
                          onChange={(e) => handleSettingChange('quietStart', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="quietEnd">End Time</Label>
                        <Input
                          id="quietEnd"
                          type="time"
                          value={settings.quietEnd}
                          onChange={(e) => handleSettingChange('quietEnd', e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="voice" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Volume2 className="w-5 h-5" />
                    Voice Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Voice Responses</Label>
                      <p className="text-sm text-slate-500">Enable text-to-speech responses</p>
                    </div>
                    <Switch
                      checked={settings.voiceResponse}
                      onCheckedChange={(checked) => handleSettingChange('voiceResponse', checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Voice Volume: {settings.voiceVolume}%</Label>
                    <Slider
                      value={[settings.voiceVolume]}
                      onValueChange={([value]) => handleSettingChange('voiceVolume', value)}
                      max={100}
                      min={0}
                      step={10}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Speech Rate: {settings.speechRate}%</Label>
                    <Slider
                      value={[settings.speechRate]}
                      onValueChange={([value]) => handleSettingChange('speechRate', value)}
                      max={200}
                      min={50}
                      step={10}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="voiceGender">Voice Gender</Label>
                    <select
                      id="voiceGender"
                      value={settings.voiceGender}
                      onChange={(e) => handleSettingChange('voiceGender', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md bg-white text-sm"
                    >
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="privacy" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Privacy & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Data Sharing</Label>
                      <p className="text-sm text-slate-500">Share usage data to improve service</p>
                    </div>
                    <Switch
                      checked={settings.dataSharing}
                      onCheckedChange={(checked) => handleSettingChange('dataSharing', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Analytics</Label>
                      <p className="text-sm text-slate-500">Help us understand usage patterns</p>
                    </div>
                    <Switch
                      checked={settings.analytics}
                      onCheckedChange={(checked) => handleSettingChange('analytics', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Crash Reports</Label>
                      <p className="text-sm text-slate-500">Automatically send error reports</p>
                    </div>
                    <Switch
                      checked={settings.crashReports}
                      onCheckedChange={(checked) => handleSettingChange('crashReports', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme</Label>
                    <select
                      id="theme"
                      value={settings.theme}
                      onChange={(e) => handleSettingChange('theme', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md bg-white text-sm"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Compact Mode</Label>
                      <p className="text-sm text-slate-500">Reduce spacing and padding</p>
                    </div>
                    <Switch
                      checked={settings.compactMode}
                      onCheckedChange={(checked) => handleSettingChange('compactMode', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Animations</Label>
                      <p className="text-sm text-slate-500">Enable smooth transitions</p>
                    </div>
                    <Switch
                      checked={settings.animationsEnabled}
                      onCheckedChange={(checked) => handleSettingChange('animationsEnabled', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default Settings;