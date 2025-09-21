import React, { useState, useContext, useRef, useEffect } from 'react';
import StudyContext from '../context/StudyContext';
import { motion } from 'framer-motion';
// Using Web Speech API directly
import { 
  SpeakerWaveIcon, 
  LanguageIcon, 
  AdjustmentsHorizontalIcon, 
  EyeIcon,
  PlayIcon,
  PauseIcon,
  StopIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import axios from 'axios';

const Accessibility = () => {
  const context = useContext(StudyContext);
  
  if (!context) {
    throw new Error('Accessibility must be used within a StudyProvider');
  }
  
  const { extractedTexts } = context;
  const [selectedText, setSelectedText] = useState('');
  const [activeFeature, setActiveFeature] = useState('tts');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  
  // Text-to-Speech states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [speechPitch, setSpeechPitch] = useState(1);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [availableVoices, setAvailableVoices] = useState([]);
  
  // Web Speech API functions
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  const speak = (text) => {
    if (!supported || !text) return;
    
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = availableVoices.find(v => v.name === selectedVoice);
    
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    
    utterance.onstart = () => {
      setSpeaking(true);
      setIsPlaying(true);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setSpeaking(false);
      setIsPlaying(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setIsPlaying(false);
      setIsPaused(false);
    };
    
    speechSynthesis.speak(utterance);
  };

  const cancel = () => {
    speechSynthesis.cancel();
    setSpeaking(false);
    setIsPlaying(false);
    setIsPaused(false);
  };
  
  // Translation states
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [translatedText, setTranslatedText] = useState('');
  
  // Simplification states
  const [simplificationLevel, setSimplificationLevel] = useState('medium');
  const [simplifiedText, setSimplifiedText] = useState('');
  
  // Audio conversion states
  const [audioFriendlyText, setAudioFriendlyText] = useState('');
  
  const speechRef = useRef(null);

  const accessibilityFeatures = [
    {
      id: 'tts',
      name: 'Text-to-Speech',
      description: 'Convert text to audio for better accessibility',
      icon: SpeakerWaveIcon
    },
    {
      id: 'translate',
      name: 'Language Translation',
      description: 'Translate content to different languages',
      icon: LanguageIcon
    },
    {
      id: 'simplify',
      name: 'Text Simplification',
      description: 'Simplify complex text for easier understanding',
      icon: AdjustmentsHorizontalIcon
    },
    {
      id: 'audio-friendly',
      name: 'Audio-Friendly Format',
      description: 'Convert content to audio-friendly format',
      icon: EyeIcon
    }
  ];

  const languages = [
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' }
  ];

  const simplificationLevels = [
    { id: 'basic', name: 'Basic', description: 'Very simple language, short sentences' },
    { id: 'medium', name: 'Medium', description: 'Moderately simplified, clear structure' },
    { id: 'advanced', name: 'Advanced', description: 'Slightly simplified, maintains complexity' }
  ];

  useEffect(() => {
    // Load available voices for text-to-speech
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices();
        setAvailableVoices(voices);
        if (voices.length > 0 && !selectedVoice) {
          setSelectedVoice(voices[0].name);
        }
      };
      
      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoice]);

  const handleTextSelect = (text) => {
    setSelectedText(text);
  };

  const handleTextToSpeech = () => {
    if (!selectedText.trim()) {
      toast.error('Please select text for text-to-speech');
      return;
    }

    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech is not supported in your browser');
      return;
    }

    if (isPlaying) {
      speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(selectedText);
    const voice = availableVoices.find(v => v.name === selectedVoice);
    
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    
    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      toast.error('Error occurred during speech synthesis');
    };
    
    speechRef.current = utterance;
    speechSynthesis.speak(utterance);
  };

  const handlePauseResume = () => {
    if (isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
    } else {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleTranslate = async () => {
    if (!selectedText.trim()) {
      toast.error('Please select text to translate');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/accessibility/translate', {
        text: selectedText,
        targetLanguage
      });

      setTranslatedText(response.data.translatedText);
      setResults({
        type: 'translate',
        data: response.data,
        createdAt: new Date().toISOString()
      });

      toast.success('Text translated successfully!');
    } catch (error) {
      console.error('Translation error:', error);
      toast.error(error.response?.data?.error || 'Failed to translate text');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimplify = async () => {
    if (!selectedText.trim()) {
      toast.error('Please select text to simplify');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/accessibility/simplify', {
        text: selectedText,
        level: simplificationLevel
      });

      setSimplifiedText(response.data.simplifiedText);
      setResults({
        type: 'simplify',
        data: response.data,
        createdAt: new Date().toISOString()
      });

      toast.success('Text simplified successfully!');
    } catch (error) {
      console.error('Simplification error:', error);
      toast.error(error.response?.data?.error || 'Failed to simplify text');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAudioFriendly = async () => {
    if (!selectedText.trim()) {
      toast.error('Please select text to convert');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/accessibility/audio-friendly', {
        text: selectedText
      });

      setAudioFriendlyText(response.data.audioFriendlyText);
      setResults({
        type: 'audio-friendly',
        data: response.data,
        createdAt: new Date().toISOString()
      });

      toast.success('Text converted to audio-friendly format!');
    } catch (error) {
      console.error('Audio-friendly conversion error:', error);
      toast.error(error.response?.data?.error || 'Failed to convert text');
    } finally {
      setIsLoading(false);
    }
  };

  const renderFeatureContent = () => {
    switch (activeFeature) {
      case 'tts':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Text-to-Speech Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voice
                </label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="form-select"
                >
                  {availableVoices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Speed: {speechRate}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pitch: {speechPitch}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speechPitch}
                  onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleTextToSpeech}
                disabled={!selectedText.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPlaying ? (
                  <><StopIcon className="w-5 h-5 mr-2" /> Stop</>
                ) : (
                  <><PlayIcon className="w-5 h-5 mr-2" /> Play</>
                )}
              </button>
              
              {isPlaying && (
                <button
                  onClick={handlePauseResume}
                  className="btn-secondary"
                >
                  {isPaused ? (
                    <><PlayIcon className="w-5 h-5 mr-2" /> Resume</>
                  ) : (
                    <><PauseIcon className="w-5 h-5 mr-2" /> Pause</>
                  )}
                </button>
              )}
            </div>
          </div>
        );

      case 'translate':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Language Translation</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="form-select max-w-xs"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              onClick={handleTranslate}
              disabled={!selectedText.trim() || isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="spinner mr-2"></div>
                  Translating...
                </div>
              ) : (
                'Translate Text'
              )}
            </button>
            
            {translatedText && (
              <div className="card">
                <h4 className="font-semibold text-gray-800 mb-3">Translated Text</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap">{translatedText}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(translatedText)}
                  className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Copy Translation
                </button>
              </div>
            )}
          </div>
        );

      case 'simplify':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Text Simplification</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Simplification Level
              </label>
              <div className="space-y-3">
                {simplificationLevels.map((level) => (
                  <label
                    key={level.id}
                    className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
                      simplificationLevel === level.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="simplificationLevel"
                      value={level.id}
                      checked={simplificationLevel === level.id}
                      onChange={(e) => setSimplificationLevel(e.target.value)}
                      className="sr-only"
                    />
                    <div>
                      <div className="font-medium text-gray-900">{level.name}</div>
                      <div className="text-sm text-gray-600">{level.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            
            <button
              onClick={handleSimplify}
              disabled={!selectedText.trim() || isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="spinner mr-2"></div>
                  Simplifying...
                </div>
              ) : (
                'Simplify Text'
              )}
            </button>
            
            {simplifiedText && (
              <div className="card">
                <h4 className="font-semibold text-gray-800 mb-3">Simplified Text</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap">{simplifiedText}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(simplifiedText)}
                  className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Copy Simplified Text
                </button>
              </div>
            )}
          </div>
        );

      case 'audio-friendly':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Audio-Friendly Format</h3>
            
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-800 text-sm">
                This feature converts complex text with abbreviations, numbers, and symbols 
                into a format that's easier for text-to-speech engines to pronounce correctly.
              </p>
            </div>
            
            <button
              onClick={handleAudioFriendly}
              disabled={!selectedText.trim() || isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="spinner mr-2"></div>
                  Converting...
                </div>
              ) : (
                'Convert to Audio-Friendly'
              )}
            </button>
            
            {audioFriendlyText && (
              <div className="card">
                <h4 className="font-semibold text-gray-800 mb-3">Audio-Friendly Text</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap">{audioFriendlyText}</p>
                </div>
                <div className="flex items-center space-x-4 mt-3">
                  <button
                    onClick={() => navigator.clipboard.writeText(audioFriendlyText)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Copy Text
                  </button>
                  <button
                    onClick={() => {
                      setSelectedText(audioFriendlyText);
                      setActiveFeature('tts');
                    }}
                    className="text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Use with Text-to-Speech
                  </button>
                </div>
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
              Accessibility Features
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Make your study materials more accessible with text-to-speech, translation, and simplification tools
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Text Selection */}
            <div className="lg:col-span-2 space-y-6">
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
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">{file.filename}</h4>
                          <button
                            onClick={() => handleTextSelect(file.text)}
                            className="btn-outline text-sm py-1 px-3"
                          >
                            Select This Text
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-3">
                          {file.text.substring(0, 200)}...
                        </p>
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
                  placeholder="Paste or type the text you want to make more accessible..."
                  className="form-textarea h-64"
                />
                <div className="mt-2 text-sm text-gray-500">
                  {selectedText.length} characters
                </div>
              </motion.div>
            </div>

            {/* Right Column - Feature Selection */}
            <div className="space-y-6">
              {/* Feature Selection */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Accessibility Features
                </h3>
                <div className="space-y-3">
                  {accessibilityFeatures.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <button
                        key={feature.id}
                        onClick={() => setActiveFeature(feature.id)}
                        className={`w-full flex items-start p-3 border rounded-lg text-left transition-all ${
                          activeFeature === feature.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                        <div>
                          <div className="font-medium text-gray-900">{feature.name}</div>
                          <div className="text-sm text-gray-600">{feature.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Feature Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-12"
          >
            <div className="card">
              {renderFeatureContent()}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Accessibility;