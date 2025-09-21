import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { motion } from 'framer-motion';
import { ChartBarIcon, LightBulbIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import axios from 'axios';
import FileUpload from '../components/FileUpload';

const Analyze = () => {
  const { extractedTexts, analyses, addAnalysis } = useStudy();
  const [selectedText, setSelectedText] = useState('');
  const [analysisType, setAnalysisType] = useState('patterns');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);

  const analysisTypes = [
    {
      id: 'patterns',
      name: 'Question Patterns',
      description: 'Analyze recurring question patterns and topics',
      icon: ChartBarIcon,
      endpoint: '/api/analyze/patterns'
    },
    {
      id: 'predict',
      name: 'Predict Questions',
      description: 'Generate likely exam questions based on content',
      icon: LightBulbIcon,
      endpoint: '/api/analyze/predict'
    },
    {
      id: 'importance',
      name: 'Topic Importance',
      description: 'Rank topics by their exam importance',
      icon: ArrowTrendingUpIcon,
      endpoint: '/api/analyze/importance'
    }
  ];

  const handleAnalyze = async () => {
    if (!selectedText.trim()) {
      toast.error('Please select or enter text to analyze');
      return;
    }

    setIsLoading(true);
    setResults(null);
    
    try {
      const selectedAnalysis = analysisTypes.find(type => type.id === analysisType);
      
      const requestData = {
        text: selectedText,
        subject: 'General',
        examType: 'General'
      };

      const response = await axios.post(`http://localhost:5000${selectedAnalysis.endpoint}`, requestData);

      setResults({
        type: analysisType,
        data: response.data,
        createdAt: new Date().toISOString()
      });

      addAnalysis({
        id: Date.now(),
        type: analysisType,
        text: selectedText,
        results: response.data,
        createdAt: new Date().toISOString()
      });

      toast.success('Analysis completed successfully!');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error.response?.data?.error || 'Failed to analyze text');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSelect = (text) => {
    setSelectedText(text);
  };

  const renderResults = () => {
    if (!results) return null;

    switch (results.type) {
      case 'patterns':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Question Patterns Analysis</h3>
            
            <div className="card">
              <h4 className="font-semibold text-gray-800 mb-3">Analysis Results</h4>
              <div className="prose max-w-none">
                <pre className="text-gray-700 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {results.data.analysis || 'No analysis available'}
                </pre>
              </div>
            </div>
          </div>
        );

      case 'predict':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Predicted Questions</h3>
            
            <div className="card">
              <h4 className="font-semibold text-gray-800 mb-3">Generated Questions</h4>
              <div className="prose max-w-none">
                <pre className="text-gray-700 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {results.data.predictedQuestions || 'No questions available'}
                </pre>
              </div>
            </div>
          </div>
        );

      case 'importance':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Topic Importance Ranking</h3>
            
            <div className="card">
              <h4 className="font-semibold text-gray-800 mb-3">Importance Analysis</h4>
              <div className="prose max-w-none">
                 <pre className="text-gray-700 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                   {results.data.topicImportance || results.data.analysis || results.data.importance || 'No importance analysis available'}
                 </pre>
               </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-padding">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Content Analysis
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Analyze your study materials to identify patterns, predict questions, and prioritize topics
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Text Selection */}
            <div className="lg:col-span-2 space-y-6">
              {/* File Upload */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <FileUpload compact={true} />
              </motion.div>

              {/* Uploaded Files */}
              {extractedTexts && extractedTexts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="card"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Select from Uploaded Files
                  </h3>
                  <div className="space-y-3">
                    {extractedTexts.map((file, index) => {
                      const isSelected = selectedText === file.text;
                      return (
                        <div
                          key={index}
                          onClick={() => handleTextSelect(file.text)}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{file.filename}</h4>
                            <span className="text-sm text-gray-500">
                              {file.text.length} characters
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-3">
                            {file.text.substring(0, 200)}...
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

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
                  placeholder="Paste or type the text you want to analyze..."
                  className="form-textarea h-64"
                />
                <div className="mt-2 text-sm text-gray-500">
                  {selectedText.length} characters
                </div>
              </motion.div>
            </div>

            {/* Right Column - Analysis Options */}
            <div className="space-y-6">
              {/* Analysis Type Selection */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Analysis Type
                </h3>
                <div className="space-y-3">
                  {analysisTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <label
                        key={type.id}
                        className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                          analysisType === type.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="analysisType"
                          value={type.id}
                          checked={analysisType === type.id}
                          onChange={(e) => setAnalysisType(e.target.value)}
                          className="sr-only"
                        />
                        <Icon className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                        <div>
                          <div className="font-medium text-gray-900">{type.name}</div>
                          <div className="text-sm text-gray-600">{type.description}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </motion.div>

              {/* Analyze Button */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <button
                  onClick={handleAnalyze}
                  disabled={!selectedText.trim() || isLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="spinner mr-2"></div>
                      Analyzing...
                    </div>
                  ) : (
                    'Start Analysis'
                  )}
                </button>
              </motion.div>
            </div>
          </div>

          {/* Analysis Results */}
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-12"
            >
              {renderResults()}
            </motion.div>
          )}

          {/* Previous Analyses */}
          {analyses.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-12"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Previous Analyses
              </h2>
              <div className="space-y-4">
                {analyses.map((analysis) => (
                  <div key={analysis.id} className="card">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="status-info">
                          {analysisTypes.find(t => t.id === analysis.type)?.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(analysis.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => setResults({ type: analysis.type, data: analysis.results })}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View Results
                      </button>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {analysis.text.substring(0, 150)}...
                    </p>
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

export default Analyze;