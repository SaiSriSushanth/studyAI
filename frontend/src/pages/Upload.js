import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  CloudArrowUpIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { useStudy } from '../context/StudyContext';
import axios from 'axios';

const Upload = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const { addUploadedFile, addExtractedText, setLoading, setError } = useStudy();

  const onDrop = useCallback(async (acceptedFiles) => {
    setIsUploading(true);
    setLoading(true);

    for (const file of acceptedFiles) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        console.log('Uploading file:', file.name);
        const response = await axios.post('http://localhost:5000/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log('Upload progress:', percentCompleted + '%');
          }
        });
        
        console.log('Upload response:', response.data);

        if (response.data.success) {
          const fileData = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            type: file.type,
            status: 'completed',
            extractedText: response.data.text,
            wordCount: response.data.text ? response.data.text.split(' ').length : 0,
            uploadTime: new Date().toISOString()
          };

          setUploadedFiles(prev => [...prev, fileData]);
          addUploadedFile(fileData);
          const extractedTextData = {
            id: fileData.id,
            filename: file.name,
            text: response.data.text,
            wordCount: fileData.wordCount,
            timestamp: new Date().toISOString()
          };
          
          console.log('Adding extracted text to context:', extractedTextData);
          addExtractedText(extractedTextData);

          toast.success(`${file.name} uploaded and processed successfully!`);
        }
      } catch (error) {
        console.error('Upload error:', error);
        const errorMessage = error.response?.data?.error || 'Upload failed';
        
        const fileData = {
          id: Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'error',
          error: errorMessage,
          uploadTime: new Date().toISOString()
        };

        setUploadedFiles(prev => [...prev, fileData]);
        toast.error(`Failed to upload ${file.name}: ${errorMessage}`);
        setError(errorMessage);
      }
    }

    setIsUploading(false);
    setLoading(false);
  }, [addUploadedFile, addExtractedText, setLoading, setError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false
  });

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Upload Study Materials
          </h1>
          <p className="text-xl text-gray-600">
            Upload your PDF, DOCX, or PPTX file to extract text and begin AI-powered analysis.
          </p>
        </div>

        {/* Upload Area */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mb-8"
        >
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <CloudArrowUpIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            
            {isDragActive ? (
              <div>
                <p className="text-xl font-semibold text-blue-600 mb-2">
                  Drop your file here!
                </p>
                <p className="text-gray-600">
                  Release to upload your study material
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xl font-semibold text-gray-700 mb-2">
                  Drag & drop your file here
                </p>
                <p className="text-gray-600 mb-4">
                  or click to browse and select a file
                </p>
                <div className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                  <DocumentTextIcon className="w-5 h-5 mr-2" />
                  Choose File
                </div>
              </div>
            )}
            
            <div className="mt-6 text-sm text-gray-500">
              <p>Supported formats: PDF, DOCX, PPTX</p>
            </div>
          </div>
        </motion.div>

        {/* Loading Indicator */}
        {isUploading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mb-8"
          >
            <ArrowPathIcon className="w-8 h-8 mx-auto text-blue-600 animate-spin mb-2" />
            <p className="text-gray-600">Processing your file...</p>
          </motion.div>
        )}

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-xl shadow-lg border border-gray-200 p-6"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Uploaded File
            </h2>
            
            <div className="space-y-4">
              {uploadedFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      file.status === 'completed' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {file.status === 'completed' ? (
                        <CheckCircleIcon className="w-6 h-6 text-green-600" />
                      ) : (
                        <XCircleIcon className="w-6 h-6 text-red-600" />
                      )}
                    </div>
                    
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-600">
                        {formatFileSize(file.size)}
                        {file.wordCount && ` • ${file.wordCount} words extracted`}
                      </p>
                      {file.error && (
                        <p className="text-sm text-red-600 mt-1">{file.error}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {file.status === 'completed' && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                        Processed
                      </span>
                    )}
                    {file.status === 'error' && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full">
                        Failed
                      </span>
                    )}
                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors duration-200"
                    >
                      <XCircleIcon className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {uploadedFiles.some(file => file.status === 'completed') && (
              <div className="mt-6 text-center">
                <p className="text-gray-600 mb-4">
                  Your file has been processed! Ready to create summaries?
                </p>
                <Link to="/summarize">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg"
                  >
                    <span>Create Summaries</span>
                    <ArrowPathIcon className="w-5 h-5 ml-2" />
                  </motion.div>
                </Link>
              </div>
            )}
          </motion.div>
        )}

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 bg-blue-50 rounded-xl p-6 border border-blue-200"
        >
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            How it works:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
            <div className="flex items-start space-x-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                1
              </span>
              <p>Upload your study material (PDF, DOCX, PPTX)</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                2
              </span>
              <p>AI extracts and processes the text content</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                3
              </span>
              <p>Generate summaries, analyze patterns, and create answers</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Upload;