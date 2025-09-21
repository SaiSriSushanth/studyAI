import React, { useContext, useState } from 'react';
import StudyContext from '../context/StudyContext';
import { motion } from 'framer-motion';
import { 
  DocumentTextIcon, 
  ChartBarIcon, 
  LightBulbIcon, 
  ClockIcon,
  BookOpenIcon,
  AcademicCapIcon,
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
  EyeIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const context = useContext(StudyContext);
  
  if (!context) {
    throw new Error('Dashboard must be used within a StudyProvider');
  }
  
  const { uploadedFiles, summaries, analyses, generatedAnswers, extractedTexts } = context;
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedItem, setSelectedItem] = useState(null);

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'files', name: 'Files', icon: DocumentTextIcon },
    { id: 'summaries', name: 'Summaries', icon: BookOpenIcon },
    { id: 'analyses', name: 'Analyses', icon: ArrowTrendingUpIcon },
    { id: 'generated', name: 'Generated', icon: LightBulbIcon }
  ];

  const getStats = () => {
    return {
      totalFiles: uploadedFiles.length,
    totalSummaries: summaries.length,
    totalAnalyses: analyses.length,
    totalGenerated: generatedAnswers?.length || 0,
    recentActivity: [
      ...summaries.slice(-3).map(s => ({ ...s, type: 'summary' })),
      ...analyses.slice(-3).map(a => ({ ...a, type: 'analysis' })),
      ...(generatedAnswers?.slice(-3).map(g => ({ ...g, type: 'generated' })) || [])
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
    };
  };

  const stats = getStats();

  const handleDeleteItem = (type, id) => {
    // TODO: Implement remove functionality in context
    console.log(`Delete ${type} with id:`, id);
    // For now, just log the action - remove functionality needs to be added to context
  };

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card card-hover"
        >
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <DocumentTextIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Files</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalFiles}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card card-hover"
        >
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <BookOpenIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Summaries</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSummaries}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card card-hover"
        >
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <ArrowTrendingUpIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Analyses</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalAnalyses}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card card-hover"
        >
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <LightBulbIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Generated</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalGenerated}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
        {stats.recentActivity.length > 0 ? (
          <div className="space-y-4">
            {stats.recentActivity.map((item, index) => {
              const getIcon = (type) => {
                switch (type) {
                  case 'summary': return BookOpenIcon;
                  case 'analysis': return ArrowTrendingUpIcon;
                  case 'generated': return LightBulbIcon;
                  default: return DocumentTextIcon;
                }
              };
              const Icon = getIcon(item.type);
              
              return (
                <div key={`${item.type}-${item.id}`} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <Icon className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 capitalize">{item.type}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recent activity</p>
            <p className="text-sm text-gray-500 mt-2">
              Start by <Link to="/upload" className="text-blue-600 hover:text-blue-800">uploading files</Link> or creating content
            </p>
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/upload" className="btn-outline text-center">
            <DocumentTextIcon className="w-5 h-5 mx-auto mb-2" />
            Upload Files
          </Link>
          <Link to="/summarize" className="btn-outline text-center">
            <BookOpenIcon className="w-5 h-5 mx-auto mb-2" />
            Create Summary
          </Link>
          <Link to="/analyze" className="btn-outline text-center">
            <ArrowTrendingUpIcon className="w-5 h-5 mx-auto mb-2" />
            Analyze Content
          </Link>
          <Link to="/generate" className="btn-outline text-center">
            <LightBulbIcon className="w-5 h-5 mx-auto mb-2" />
            Generate Content
          </Link>
        </div>
      </motion.div>
    </div>
  );

  const renderFiles = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Uploaded Files</h3>
        <Link to="/upload" className="btn-primary">
          Upload New File
        </Link>
      </div>
      
      {extractedTexts && extractedTexts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {extractedTexts.map((file, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="card card-hover"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <DocumentTextIcon className="w-8 h-8 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">{file.filename}</h4>
                    <p className="text-sm text-gray-500">{file.text.length} characters</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteItem('file', index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                {file.text.substring(0, 150)}...
              </p>
              <div className="flex space-x-2">
                <Link to="/summarize" className="btn-outline text-xs py-1 px-2">
                  Summarize
                </Link>
                <Link to="/analyze" className="btn-outline text-xs py-1 px-2">
                  Analyze
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <DocumentTextIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No files uploaded yet</p>
          <Link to="/upload" className="btn-primary">
            Upload Your First File
          </Link>
        </div>
      )}
    </div>
  );

  const renderSummaries = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Generated Summaries</h3>
        <Link to="/summarize" className="btn-primary">
          Create New Summary
        </Link>
      </div>
      
      {summaries && summaries.length > 0 ? (
        <div className="space-y-4">
          {summaries.map((summary) => (
            <motion.div
              key={summary.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card card-hover"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <BookOpenIcon className="w-6 h-6 text-green-600" />
                  <div>
                    <span className="status-success">{summary.type}</span>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(summary.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedItem(summary)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem('summary', summary.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-gray-700 line-clamp-3">
                {summary.summary.substring(0, 200)}...
              </p>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <BookOpenIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No summaries created yet</p>
          <Link to="/summarize" className="btn-primary">
            Create Your First Summary
          </Link>
        </div>
      )}
    </div>
  );

  const renderAnalyses = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Content Analyses</h3>
        <Link to="/analyze" className="btn-primary">
          Create New Analysis
        </Link>
      </div>
      
      {analyses && analyses.length > 0 ? (
        <div className="space-y-4">
          {analyses.map((analysis) => (
            <motion.div
              key={analysis.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card card-hover"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <ArrowTrendingUpIcon className="w-6 h-6 text-purple-600" />
                  <div>
                    <span className="status-info">{analysis.type}</span>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedItem(analysis)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem('analysis', analysis.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-gray-700 line-clamp-3">
                {analysis.text.substring(0, 200)}...
              </p>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <ArrowTrendingUpIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No analyses created yet</p>
          <Link to="/analyze" className="btn-primary">
            Create Your First Analysis
          </Link>
        </div>
      )}
    </div>
  );

  const renderGenerated = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Generated Content</h3>
        <Link to="/generate" className="btn-primary">
          Generate New Content
        </Link>
      </div>
      
      {generatedAnswers && generatedAnswers.length > 0 ? (
        <div className="space-y-4">
          {generatedAnswers.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card card-hover"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <LightBulbIcon className="w-6 h-6 text-yellow-600" />
                  <div>
                    <span className="status-warning">{item.type}</span>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem('generated', item.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-gray-700 line-clamp-3">
                {item.text.substring(0, 200)}...
              </p>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <LightBulbIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No content generated yet</p>
          <Link to="/generate" className="btn-primary">
            Generate Your First Content
          </Link>
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'files': return renderFiles();
      case 'summaries': return renderSummaries();
      case 'analyses': return renderAnalyses();
      case 'generated': return renderGenerated();
      default: return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-padding">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto"
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Study Dashboard
            </h1>
            <p className="text-gray-600">
              Track your progress and manage your study materials
            </p>
          </div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-2" />
                      {tab.name}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>

          {/* Item Detail Modal */}
          {selectedItem && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {selectedItem.type} Details
                    </h3>
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                  <div className="prose max-w-none">
                    {selectedItem.summary && (
                      <div className="whitespace-pre-wrap">{selectedItem.summary}</div>
                    )}
                    {selectedItem.results && (
                      <div className="whitespace-pre-wrap">
                        {JSON.stringify(selectedItem.results, null, 2)}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;