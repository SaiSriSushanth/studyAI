import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { motion } from 'framer-motion';
import { DocumentTextIcon, SparklesIcon, ClockIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import axios from 'axios';
import FileUpload from '../components/FileUpload';

const Summarize = () => {
  const { extractedTexts, summaries, addSummary } = useStudy();
  const [selectedText, setSelectedText] = useState('');
  const [summaryType, setSummaryType] = useState('bullet_points');
  const [customLength, setCustomLength] = useState(300);
  const [isLoading, setIsLoading] = useState(false);

  const summaryTypes = [
    {
      id: 'bullet_points',
      name: 'Bullet Points',
      description: 'Key points in bullet format',
      icon: DocumentTextIcon
    },
    {
      id: 'detailed',
      name: 'Detailed Summary',
      description: 'Comprehensive paragraph summary',
      icon: AcademicCapIcon
    },
    {
      id: 'study_notes',
      name: 'Study Notes',
      description: 'Important concepts and definitions',
      icon: SparklesIcon
    },
    {
      id: 'brief',
      name: 'Brief Summary',
      description: 'Brief overview for quick revision',
      icon: ClockIcon
    }
  ];



  const handleSummarize = async () => {
    if (!selectedText.trim()) {
      toast.error('Please enter text to summarize');
      return;
    }

    console.log('Starting summarization with:', { summaryType });
    setIsLoading(true);
    
    try {
      const requestData = {
        text: selectedText,
        summaryType: summaryType,
        maxLength: customLength
      };
      
      const analysisText = selectedText.substring(0, 100) + '...';

      const response = await axios.post('http://localhost:5000/api/summarize', requestData);

      console.log('Summarization response:', response.data);

      if (response.data.success) {
        addSummary({
          id: Date.now(),
          originalText: analysisText,
          summary: response.data.summary,
          type: summaryType,
          createdAt: new Date().toISOString()
        });

        toast.success('Summary generated successfully!');
        setSelectedText('');
      } else {
        throw new Error('Summarization failed');
      }
    } catch (error) {
      console.error('Summarization error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to generate summary';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSelect = (text) => {
    setSelectedText(text);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-container-padding">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Text Summarization
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transform your study materials into concise, easy-to-understand summaries
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Text Selection */}
            <div className="lg:col-span-2 space-y-6">
              {/* Uploaded Files */}
              {extractedTexts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="card"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Select Text from Uploaded Files
                  </h3>
                  
                  <div className="space-y-4">
                    {extractedTexts.map((file, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-2">{file.filename}</h4>
                            <p className="text-sm text-gray-600 line-clamp-3">
                              {file.text.substring(0, 200)}...
                            </p>
                          </div>
                          <button
                            onClick={() => handleTextSelect(file.text)}
                            className="btn-primary text-sm py-2 px-4"
                          >
                            Use This Text
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* File Upload Component */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                <FileUpload 
                  simpleButton={true} 
                  onUploadComplete={(extractedTextData) => {
                    console.log('File uploaded in Summarize page:', extractedTextData);
                    toast.success('File processed! You can now select it for summarization.');
                  }}
                />
              </motion.div>



              {/* Manual Text Input */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Or Enter Text Manually
                </h3>
                <textarea
                  value={selectedText}
                  onChange={(e) => setSelectedText(e.target.value)}
                  placeholder="Paste or type the text you want to summarize..."
                  className="form-textarea h-64"
                />
                <div className="mt-2 text-sm text-gray-500">
                  {selectedText.length} characters
                </div>
              </motion.div>
            </div>

            {/* Right Column - Summary Options */}
            <div className="space-y-6">
              {/* Summary Type Selection */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Summary Type
                </h3>
                <div className="space-y-3">
                  {summaryTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <label
                        key={type.id}
                        className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
                          summaryType === type.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="summaryType"
                          value={type.id}
                          checked={summaryType === type.id}
                          onChange={(e) => setSummaryType(e.target.value)}
                          className="sr-only"
                        />
                        <Icon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                        <div>
                          <div className="font-medium text-gray-900">{type.name}</div>
                          <div className="text-sm text-gray-600">{type.description}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </motion.div>

              {/* Summary Length */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Summary Length
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum words: {customLength}
                    </label>
                    <input
                      type="range"
                      min="100"
                      max="1000"
                      step="50"
                      value={customLength}
                      onChange={(e) => setCustomLength(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Brief (100)</span>
                      <span>Detailed (1000)</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Generate Button */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <button
                  onClick={handleSummarize}
                  disabled={!selectedText.trim() || isLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="spinner mr-2"></div>
                      Generating Summary...
                    </div>
                  ) : (
                    'Generate Summary'
                  )}
                </button>
              </motion.div>
            </div>
          </div>

          {/* Generated Summaries */}
          {summaries.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-12"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Generated Summaries
              </h2>
              <div className="space-y-6">
                {summaries.map((summary) => (
                  <div key={summary.id} className="card">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="status-success">
                          {summaryTypes.find(t => t.id === summary.type)?.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(summary.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => navigator.clipboard.writeText(summary.summary)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="prose max-w-none">
                      <div className="whitespace-pre-wrap text-gray-800">
                        {summary.summary}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Summarize;