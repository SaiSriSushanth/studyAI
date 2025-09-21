import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { 
  CloudArrowUpIcon, 
  DocumentTextIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useStudy } from '../context/StudyContext';

const FileUpload = ({ compact = false, simpleButton = false, onUploadComplete }) => {
  const { addUploadedFile, addExtractedText, setLoading, setError } = useStudy();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setIsUploading(true);
    setLoading(true);
    setError(null);

    for (const file of acceptedFiles) {
      console.log('Uploading file:', file.name);
      const formData = new FormData();
      formData.append('file', file);

      try {
        console.log('Upload progress: 100%');
        const response = await axios.post('http://localhost:5000/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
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
          
          if (onUploadComplete) {
            onUploadComplete(extractedTextData);
          }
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
  }, [addUploadedFile, addExtractedText, setLoading, setError, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: true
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

  // Simple button mode
  if (simpleButton) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center space-x-4">
          <input
            {...getInputProps()}
            id="file-upload-simple"
            className="hidden"
          />
          <label
            htmlFor="file-upload-simple"
            className="btn-primary cursor-pointer inline-flex items-center space-x-2"
          >
            <CloudArrowUpIcon className="w-5 h-5" />
            <span>Upload Files</span>
          </label>
          <span className="text-sm text-gray-500">
            PDF, DOCX, PPTX, JPG, PNG
          </span>
        </div>
        
        {isUploading && (
          <div className="flex items-center text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            Processing files...
          </div>
        )}
        
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center space-x-2">
                  {file.status === 'completed' ? (
                    <CheckCircleIcon className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="w-4 h-4 text-red-500" />
                  )}
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <span className="text-xs text-gray-500">({formatFileSize(file.size)})</span>
                </div>
                <button
                  onClick={() => removeFile(file.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Upload New Files
        </h3>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          <CloudArrowUpIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            {isDragActive
              ? 'Drop files here...'
              : 'Drag & drop files or click to browse'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            PDF, DOCX, PPTX, JPG, PNG
          </p>
        </div>
        
        {isUploading && (
          <div className="mt-4 text-center">
            <div className="inline-flex items-center text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              Processing files...
            </div>
          </div>
        )}
        
        {uploadedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center space-x-2">
                  {file.status === 'completed' ? (
                    <CheckCircleIcon className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="w-4 h-4 text-red-500" />
                  )}
                  <span className="text-sm text-gray-700">{file.name}</span>
                </div>
                <button
                  onClick={() => removeFile(file.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  // Full upload component
  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-blue-500 bg-blue-50 scale-105'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <CloudArrowUpIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {isDragActive ? 'Drop your files here' : 'Upload Study Materials'}
          </h3>
          <p className="text-gray-500 mb-4">
            Drag and drop your files here, or click to browse
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-sm text-gray-400">
            <span className="px-3 py-1 bg-gray-100 rounded-full">PDF</span>
            <span className="px-3 py-1 bg-gray-100 rounded-full">DOCX</span>
            <span className="px-3 py-1 bg-gray-100 rounded-full">PPTX</span>
            <span className="px-3 py-1 bg-gray-100 rounded-full">JPG</span>
            <span className="px-3 py-1 bg-gray-100 rounded-full">PNG</span>
          </div>
        </motion.div>
      </div>

      {isUploading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <div className="inline-flex items-center text-blue-600">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
            Processing your files...
          </div>
        </motion.div>
      )}

      {uploadedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-gray-900">Uploaded Files</h3>
          
          {uploadedFiles.map((file) => (
            <div key={file.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    file.status === 'completed' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {file.status === 'completed' ? (
                      <CheckCircleIcon className="w-6 h-6 text-green-600" />
                    ) : (
                      <XCircleIcon className="w-6 h-6 text-red-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{file.name}</h4>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(file.size)} • {file.status === 'completed' ? `${file.wordCount} words` : file.error}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(file.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;