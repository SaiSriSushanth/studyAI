import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { motion } from 'framer-motion';
import { PencilSquareIcon, QuestionMarkCircleIcon, CalendarDaysIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import axios from 'axios';
import FileUpload from '../components/FileUpload';

const Generate = () => {
  const { extractedTexts, generatedAnswers, addGeneratedAnswer } = useStudy();
  const [selectedText, setSelectedText] = useState('');
  const [generationType, setGenerationType] = useState('answers');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);

  const generationTypes = [
    {
      id: 'answers',
      name: 'Exam Answers',
      description: 'Generate comprehensive answers for exam questions',
      icon: PencilSquareIcon,
      endpoint: '/api/generate/practice'
    },
    {
      id: 'practice',
      name: 'Practice Questions',
      description: 'Create practice questions with detailed answers',
      icon: QuestionMarkCircleIcon,
      endpoint: '/api/generate/practice'
    },
    {
      id: 'study-plan',
      name: 'Study Plan',
      description: 'Generate personalized study schedule and plan',
      icon: CalendarDaysIcon,
      endpoint: '/api/generate/study-plan'
    }
  ];

  const difficultyLevels = [
    { id: 'easy', name: 'Easy', color: 'text-green-600' },
    { id: 'medium', name: 'Medium', color: 'text-yellow-600' },
    { id: 'hard', name: 'Hard', color: 'text-red-600' }
  ];



  const handleGenerate = async () => {
    if (!selectedText.trim()) {
      toast.error('Please enter text to generate content from');
      return;
    }

    setIsLoading(true);
    setResults(null);
    
    try {
      const selectedGeneration = generationTypes.find(type => type.id === generationType);
      
      let payload = {};
      
      if (generationType === 'answers') {
        // For answers, we need to first generate questions from the study material
        // Let's use the practice endpoint instead for a more appropriate flow
        payload = {
          studyMaterial: selectedText,
          subject: 'General',
          difficulty: difficulty,
          questionCount: questionCount,
          questionTypes: ['MCQ', 'Short Answer', 'Essay']
        };
      } else if (generationType === 'practice') {
        payload = {
          studyMaterial: selectedText,
          subject: 'General',
          difficulty: difficulty,
          questionCount: questionCount,
          questionTypes: ['MCQ', 'Short Answer', 'Essay']
        };
      } else if (generationType === 'study-plan') {
        payload = {
          studyMaterial: selectedText,
          subject: 'General',
          examDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
          currentDate: new Date().toISOString(),
          studyHoursPerDay: 2,
          weakAreas: []
        };
      }
      
      const analysisText = selectedText;

      const response = await axios.post(`http://localhost:5000${selectedGeneration.endpoint}`, payload);

      setResults({
        type: generationType,
        data: response.data,
        createdAt: new Date().toISOString()
      });

      addGeneratedAnswer({
        id: Date.now(),
        type: generationType,
        text: selectedText,
        results: response.data,
        difficulty,
        createdAt: new Date().toISOString()
      });

      toast.success('Content generated successfully!');
    } catch (error) {
      console.error('Generation error:', error);
      toast.error(error.response?.data?.error || 'Failed to generate content');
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
      case 'answers':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Generated Exam Answers</h3>
            
            {results.data.practiceQuestions && (
              <div className="card">
                <div className="flex items-start space-x-3 mb-4">
                  <BookOpenIcon className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 text-sm mb-3">
                      <span className={`font-medium ${difficultyLevels.find(d => d.id === difficulty)?.color}`}>
                        {difficultyLevels.find(d => d.id === difficulty)?.name}
                      </span>
                      <span className="text-gray-600">{results.data.questionCount} questions</span>
                    </div>
                    <div className="prose max-w-none">
                      <div className="whitespace-pre-wrap text-gray-700">{results.data.practiceQuestions}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'practice':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Practice Questions</h3>
            
            {results.data.practiceQuestions && (
              <div className="card">
                <div className="flex items-start space-x-3 mb-4">
                  <QuestionMarkCircleIcon className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 text-sm mb-3">
                      <span className={`font-medium ${difficultyLevels.find(d => d.id === difficulty)?.color}`}>
                        {difficultyLevels.find(d => d.id === difficulty)?.name}
                      </span>
                      <span className="text-gray-600">{results.data.questionCount} questions</span>
                    </div>
                    <div className="prose max-w-none">
                      <div className="whitespace-pre-wrap text-gray-700">{results.data.practiceQuestions}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'study-plan':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Personalized Study Plan</h3>
            
            {results.data.plan && (
              <div className="space-y-6">
                {results.data.overview && (
                  <div className="card">
                    <h4 className="font-semibold text-gray-800 mb-3">Study Plan Overview</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{results.data.overview}</p>
                  </div>
                )}

                {results.data.schedule && (
                  <div className="card">
                    <h4 className="font-semibold text-gray-800 mb-4">Weekly Schedule</h4>
                    <div className="space-y-4">
                      {results.data.schedule.map((week, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <h5 className="font-medium text-gray-800 mb-3">Week {index + 1}</h5>
                          <div className="space-y-2">
                            {week.topics && week.topics.map((topic, topicIdx) => (
                              <div key={topicIdx} className="flex items-center justify-between">
                                <span className="text-gray-700">{topic.name}</span>
                                <span className="text-sm text-gray-500">{topic.duration}</span>
                              </div>
                            ))}
                          </div>
                          {week.goals && (
                            <div className="mt-3 p-2 bg-green-50 rounded">
                              <p className="text-green-800 text-sm">{week.goals}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {results.data.tips && (
                  <div className="card">
                    <h4 className="font-semibold text-gray-800 mb-3">Study Tips</h4>
                    <ul className="list-disc list-inside space-y-2 text-gray-700">
                      {results.data.tips.map((tip, index) => (
                        <li key={index}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {results.data.resources && (
                  <div className="card">
                    <h4 className="font-semibold text-gray-800 mb-3">Recommended Resources</h4>
                    <div className="space-y-2">
                      {results.data.resources.map((resource, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <BookOpenIcon className="w-4 h-4 text-blue-600" />
                          <span className="text-gray-700">{resource}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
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
              Content Generation
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Generate exam answers, practice questions, and personalized study plans from your materials
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Text Selection */}
            <div className="lg:col-span-2 space-y-6">
              {/* File Upload Component */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                <FileUpload 
                  simpleButton={true} 
                  onUploadComplete={(extractedTextData) => {
                    console.log('File uploaded in Generate page:', extractedTextData);
                    toast.success('File processed! You can now select it for content generation.');
                  }}
                />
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
                  placeholder="Paste or type the text you want to generate content from..."
                  className="form-textarea h-64"
                />
                <div className="mt-2 text-sm text-gray-500">
                  {selectedText.length} characters
                </div>
              </motion.div>
            </div>

            {/* Right Column - Generation Options */}
            <div className="space-y-6">
              {/* Generation Type Selection */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Generation Type
                </h3>
                <div className="space-y-3">
                  {generationTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <label
                        key={type.id}
                        className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
                          generationType === type.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="generationType"
                          value={type.id}
                          checked={generationType === type.id}
                          onChange={(e) => setGenerationType(e.target.value)}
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

              {/* Options */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Options
                </h3>
                <div className="space-y-4">
                  {/* Difficulty Level */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty Level
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="form-select"
                    >
                      {difficultyLevels.map((level) => (
                        <option key={level.id} value={level.id}>
                          {level.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Question Count (for practice questions) */}
                  {generationType === 'practice' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Questions: {questionCount}
                      </label>
                      <input
                        type="range"
                        min="3"
                        max="15"
                        step="1"
                        value={questionCount}
                        onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>3</span>
                        <span>15</span>
                      </div>
                    </div>
                  )}


                </div>
              </motion.div>

              {/* Generate Button */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <button
                  onClick={handleGenerate}
                  disabled={!selectedText.trim() || isLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="spinner mr-2"></div>
                      Generating...
                    </div>
                  ) : (
                    'Generate Content'
                  )}
                </button>
              </motion.div>
            </div>
          </div>

          {/* Generation Results */}
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-12"
            >
              {renderResults()}
            </motion.div>
          )}

          {/* Previous Generations */}
          {generatedAnswers && generatedAnswers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-12"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Previous Generations
              </h2>
              <div className="space-y-4">
                {generatedAnswers.map((item) => (
                  <div key={item.id} className="card">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="status-info">
                          {generationTypes.find(t => t.id === item.type)?.name}
                        </span>
                        <span className={`text-sm font-medium ${difficultyLevels.find(d => d.id === item.difficulty)?.color}`}>
                          {difficultyLevels.find(d => d.id === item.difficulty)?.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => setResults({ type: item.type, data: item.results })}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View Results
                      </button>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {item.text.substring(0, 150)}...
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

export default Generate;