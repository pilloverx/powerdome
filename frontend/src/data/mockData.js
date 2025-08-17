export const mockDashboardData = {
  dailyProgress: 73,
  todayTasks: [
    {
      id: 1,
      title: "Review quarterly financial report",
      time: "9:00 AM",
      priority: "High",
      completed: true
    },
    {
      id: 2,
      title: "Team standup meeting",
      time: "10:30 AM",
      priority: "Medium",
      completed: true
    },
    {
      id: 3,
      title: "Update project presentation slides",
      time: "2:00 PM",
      priority: "High",
      completed: false
    },
    {
      id: 4,
      title: "Client call - Project Alpha",
      time: "3:30 PM",
      priority: "High",
      completed: false
    },
    {
      id: 5,
      title: "Code review for new feature",
      time: "4:30 PM",
      priority: "Medium",
      completed: false
    }
  ],
  
  recentFiles: [
    {
      id: 1,
      name: "Q4_Financial_Report.pdf",
      type: "PDF",
      modified: "2 hours ago",
      size: "2.3 MB",
      project: "Finance"
    },
    {
      id: 2,
      name: "Project_Alpha_Presentation.pptx",
      type: "PPTX",
      modified: "1 day ago",
      size: "15.7 MB",
      project: "Project Alpha"
    },
    {
      id: 3,
      name: "Meeting_Notes_Jan03.docx",
      type: "DOCX",
      modified: "2 days ago",
      size: "1.1 MB",
      project: "General"
    },
    {
      id: 4,
      name: "Client_Feedback_Recording.mp4",
      type: "MP4",
      modified: "3 days ago",
      size: "124 MB",
      project: "Project Alpha"
    },
    {
      id: 5,
      name: "Budget_Analysis.xlsx",
      type: "XLSX",
      modified: "1 week ago",
      size: "876 KB",
      project: "Finance"
    }
  ],
  
  upcomingEvents: [
    {
      id: 1,
      title: "Product Launch Meeting",
      time: "Tomorrow, 10:00 AM",
      day: "04",
      month: "JAN",
      attendees: 8
    },
    {
      id: 2,
      title: "Quarterly Review",
      time: "Jan 5, 2:00 PM",
      day: "05",
      month: "JAN",
      attendees: 12
    },
    {
      id: 3,
      title: "Client Presentation",
      time: "Jan 7, 9:30 AM",
      day: "07",
      month: "JAN",
      attendees: 5
    }
  ],
  
  notifications: [
    {
      id: 1,
      title: "New email from Sarah Johnson",
      content: "Quarterly report feedback and suggestions",
      type: "email",
      priority: "high",
      timestamp: "10 minutes ago",
      read: false
    },
    {
      id: 2,
      title: "Calendar reminder",
      content: "Project Alpha client call in 30 minutes",
      type: "calendar",
      priority: "high",
      timestamp: "20 minutes ago",
      read: false
    },
    {
      id: 3,
      title: "System update available",
      content: "Security update for your workspace applications",
      type: "system",
      priority: "medium",
      timestamp: "1 hour ago",
      read: false
    },
    {
      id: 4,
      title: "File shared by Michael Chen",
      content: "Updated project specifications document",
      type: "file",
      priority: "medium",
      timestamp: "2 hours ago",
      read: true
    },
    {
      id: 5,
      title: "Task deadline approaching",
      content: "Project presentation due tomorrow",
      type: "task",
      priority: "high",
      timestamp: "3 hours ago",
      read: true
    },
    {
      id: 6,
      title: "New team message",
      content: "Updates on the development timeline",
      type: "team",
      priority: "low",
      timestamp: "4 hours ago",
      read: true
    },
    {
      id: 7,
      title: "Backup completed",
      content: "Weekly backup of your workspace completed successfully",
      type: "system",
      priority: "low",
      timestamp: "6 hours ago",
      read: true
    }
  ],

  projects: [
    {
      id: 1,
      name: "Project Alpha",
      status: "active",
      progress: 75,
      deadline: "2025-01-15",
      team: ["John Doe", "Sarah Johnson", "Michael Chen"],
      files: 12,
      tasks: 8,
      completedTasks: 6,
      description: "Revolutionary product launch initiative"
    },
    {
      id: 2,
      name: "Q4 Financial Review",
      status: "active",
      progress: 90,
      deadline: "2025-01-10",
      team: ["Sarah Johnson", "David Wilson"],
      files: 8,
      tasks: 5,
      completedTasks: 4,
      description: "Comprehensive quarterly financial analysis"
    },
    {
      id: 3,
      name: "Website Redesign",
      status: "planning",
      progress: 25,
      deadline: "2025-02-28",
      team: ["Michael Chen", "Lisa Zhang", "Tom Brown"],
      files: 15,
      tasks: 12,
      completedTasks: 3,
      description: "Complete overhaul of company website"
    }
  ],

  workspaceStats: {
    totalFiles: 247,
    totalProjects: 3,
    storageUsed: "4.2 GB",
    storageTotal: "50 GB",
    activeCollaborators: 8
  }
};