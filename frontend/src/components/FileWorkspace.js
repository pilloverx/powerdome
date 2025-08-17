import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Progress } from './ui/progress';
import { useToast } from '../hooks/use-toast';
import { 
  FolderOpen,
  FileText,
  Image,
  Video,
  Music,
  Upload,
  Download,
  Search,
  Grid3x3,
  List,
  MoreHorizontal,
  Play,
  Eye,
  Share,
  Star,
  Clock
} from 'lucide-react';
import { mockDashboardData } from '../data/mockData';

const FileWorkspace = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProject, setSelectedProject] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [files, setFiles] = useState(mockDashboardData.recentFiles);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  const getFileIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'pdf':
      case 'docx':
      case 'doc':
      case 'txt':
        return FileText;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Image;
      case 'mp4':
      case 'mov':
      case 'avi':
        return Video;
      case 'mp3':
      case 'wav':
      case 'flac':
        return Music;
      default:
        return FileText;
    }
  };

  const getFileColor = (type) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return 'bg-red-100 text-red-600';
      case 'docx':
      case 'doc':
        return 'bg-blue-100 text-blue-600';
      case 'xlsx':
      case 'xls':
        return 'bg-green-100 text-green-600';
      case 'pptx':
      case 'ppt':
        return 'bg-orange-100 text-orange-600';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'bg-purple-100 text-purple-600';
      case 'mp4':
      case 'mov':
        return 'bg-pink-100 text-pink-600';
      case 'mp3':
      case 'wav':
        return 'bg-indigo-100 text-indigo-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const filteredFiles = files.filter(file => {
    const matchesProject = selectedProject === 'all' || file.project === selectedProject;
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesProject && matchesSearch;
  });

  const handleFileUpload = (event) => {
    const uploadedFiles = Array.from(event.target.files);
    setUploading(true);

    // Mock file upload process
    setTimeout(() => {
      const newFiles = uploadedFiles.map((file, index) => ({
        id: Date.now() + index,
        name: file.name,
        type: file.name.split('.').pop().toUpperCase(),
        size: formatFileSize(file.size),
        modified: 'Just now',
        project: 'General'
      }));

      setFiles(prev => [...newFiles, ...prev]);
      setUploading(false);
      
      toast({
        title: "Files Uploaded",
        description: `${uploadedFiles.length} file(s) added to workspace`,
      });
    }, 2000);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024) * 10) / 10 + ' MB';
  };

  const handleFileAction = (action, fileName) => {
    toast({
      title: `File ${action}`,
      description: `${action} ${fileName}`,
    });
  };

  const projects = ['all', ...new Set(files.map(file => file.project))];

  return (
    <div className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">File Workspace</h1>
              <p className="text-sm text-slate-600">
                {files.length} files • {mockDashboardData.workspaceStats.storageUsed} used
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            >
              {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3x3 className="w-4 h-4" />}
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="bg-slate-800 hover:bg-slate-700"
              disabled={uploading}
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading...' : 'Upload Files'}
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              multiple
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.mp4,.mov,.avi,.mp3,.wav,.xlsx,.pptx"
              className="hidden"
            />
          </div>
        </div>
      </div>

      <div className="p-6 h-full flex flex-col">
        {/* Search and Filters */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-md bg-white text-sm"
          >
            {projects.map(project => (
              <option key={project} value={project}>
                {project === 'all' ? 'All Projects' : project}
              </option>
            ))}
          </select>
        </div>

        {/* Upload Progress */}
        {uploading && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Upload className="w-5 h-5 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">Uploading files...</p>
                  <Progress value={65} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* File Grid/List */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5" />
                Files ({filteredFiles.length})
              </CardTitle>
              <Tabs value={viewMode} onValueChange={setViewMode}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="grid">Grid</TabsTrigger>
                  <TabsTrigger value="list">List</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full px-6">
              <div className="pb-6">
                {filteredFiles.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-lg font-medium">No files found</p>
                    <p className="text-sm">Upload some files to get started</p>
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredFiles.map((file) => {
                      const Icon = getFileIcon(file.type);
                      return (
                        <Card key={file.id} className="hover:shadow-md transition-shadow cursor-pointer group">
                          <CardContent className="p-4">
                            <div className="flex flex-col items-center text-center">
                              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${getFileColor(file.type)}`}>
                                <Icon className="w-6 h-6" />
                              </div>
                              <h3 className="font-medium text-slate-800 text-sm mb-1 line-clamp-2">
                                {file.name}
                              </h3>
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {file.type}
                                </Badge>
                                <span className="text-xs text-slate-500">{file.size}</span>
                              </div>
                              <p className="text-xs text-slate-500 mb-3">{file.modified}</p>
                              
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleFileAction('opened', file.name)}
                                >
                                  <Eye className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleFileAction('downloaded', file.name)}
                                >
                                  <Download className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                >
                                  <MoreHorizontal className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredFiles.map((file) => {
                      const Icon = getFileIcon(file.type);
                      return (
                        <div
                          key={file.id}
                          className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getFileColor(file.type)}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-slate-800 truncate">{file.name}</h3>
                            <div className="flex items-center gap-3 mt-1">
                              <Badge variant="outline" className="text-xs">{file.type}</Badge>
                              <span className="text-xs text-slate-500">{file.size}</span>
                              <span className="text-xs text-slate-500">{file.modified}</span>
                              <Badge variant="outline" className="text-xs">{file.project}</Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handleFileAction('starred', file.name)}
                            >
                              <Star className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handleFileAction('opened', file.name)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handleFileAction('shared', file.name)}
                            >
                              <Share className="w-4 h-4" />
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
                    })}
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FileWorkspace;