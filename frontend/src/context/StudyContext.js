import React, { createContext, useContext, useReducer } from 'react';

// Initial state
const initialState = {
  uploadedFiles: [],
  extractedTexts: [],
  summaries: [],
  analyses: [],
  generatedAnswers: [],
  currentSession: null,
  loading: false,
  error: null,
  settings: {
    language: 'en',
    theme: 'light',
    ttsEnabled: false,
    autoSave: true
  }
};

// Action types
const actionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  ADD_UPLOADED_FILE: 'ADD_UPLOADED_FILE',
  ADD_EXTRACTED_TEXT: 'ADD_EXTRACTED_TEXT',
  ADD_SUMMARY: 'ADD_SUMMARY',
  ADD_ANALYSIS: 'ADD_ANALYSIS',
  ADD_GENERATED_ANSWER: 'ADD_GENERATED_ANSWER',
  START_SESSION: 'START_SESSION',
  END_SESSION: 'END_SESSION',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  CLEAR_ALL_DATA: 'CLEAR_ALL_DATA'
};

// Reducer function
const studyReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    case actionTypes.ADD_UPLOADED_FILE:
      return {
        ...state,
        uploadedFiles: [...state.uploadedFiles, action.payload]
      };
    
    case actionTypes.ADD_EXTRACTED_TEXT:
      return {
        ...state,
        extractedTexts: [...state.extractedTexts, action.payload]
      };
    
    case actionTypes.ADD_SUMMARY:
      return {
        ...state,
        summaries: [...state.summaries, action.payload]
      };
    
    case actionTypes.ADD_ANALYSIS:
      return {
        ...state,
        analyses: [...state.analyses, action.payload]
      };
    
    case actionTypes.ADD_GENERATED_ANSWER:
      return {
        ...state,
        generatedAnswers: [...state.generatedAnswers, action.payload]
      };
    
    case actionTypes.START_SESSION:
      return {
        ...state,
        currentSession: {
          id: action.payload.id,
          startTime: new Date().toISOString(),
          subject: action.payload.subject,
          examType: action.payload.examType
        }
      };
    
    case actionTypes.END_SESSION:
      return {
        ...state,
        currentSession: null
      };
    
    case actionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };
    
    case actionTypes.CLEAR_ALL_DATA:
      return {
        ...initialState,
        settings: state.settings // Preserve settings
      };
    
    default:
      return state;
  }
};

// Create context
const StudyContext = createContext();

// Provider component
export const StudyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(studyReducer, initialState);

  // Action creators
  const actions = {
    setLoading: (loading) => {
      dispatch({ type: actionTypes.SET_LOADING, payload: loading });
    },

    setError: (error) => {
      dispatch({ type: actionTypes.SET_ERROR, payload: error });
    },

    clearError: () => {
      dispatch({ type: actionTypes.CLEAR_ERROR });
    },

    addUploadedFile: (file) => {
      dispatch({ type: actionTypes.ADD_UPLOADED_FILE, payload: file });
    },

    addExtractedText: (textData) => {
      dispatch({ type: actionTypes.ADD_EXTRACTED_TEXT, payload: textData });
    },

    addSummary: (summary) => {
      dispatch({ type: actionTypes.ADD_SUMMARY, payload: summary });
    },

    addAnalysis: (analysis) => {
      dispatch({ type: actionTypes.ADD_ANALYSIS, payload: analysis });
    },

    addGeneratedAnswer: (answer) => {
      dispatch({ type: actionTypes.ADD_GENERATED_ANSWER, payload: answer });
    },

    startSession: (sessionData) => {
      dispatch({ type: actionTypes.START_SESSION, payload: sessionData });
    },

    endSession: () => {
      dispatch({ type: actionTypes.END_SESSION });
    },

    updateSettings: (settings) => {
      dispatch({ type: actionTypes.UPDATE_SETTINGS, payload: settings });
    },

    clearAllData: () => {
      dispatch({ type: actionTypes.CLEAR_ALL_DATA });
    }
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <StudyContext.Provider value={value}>
      {children}
    </StudyContext.Provider>
  );
};

// Custom hook to use the context
export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
};

export default StudyContext;