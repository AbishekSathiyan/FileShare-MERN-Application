// components/SharedFileView.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const SharedFileView = () => {
  const { token } = useParams();
  const [fileData, setFileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSharedFile = async () => {
      try {
        console.log('🔗 Fetching shared file with token:', token);
        
        const response = await axios.get(
          `http://localhost:5000/api/files/shared/${token}`
        );
        
        console.log('✅ API Response:', response.data);
        
        if (response.data.success) {
          setFileData(response.data.data);
        } else {
          setError(response.data.message || 'Failed to load shared file');
        }
      } catch (err) {
        console.error('❌ Error fetching shared file:', err);
        
        if (err.response?.status === 404) {
          setError('Shared file not found. The link may be invalid or expired.');
        } else if (err.response?.status === 410) {
          setError('This share link has expired.');
        } else {
          setError('Failed to load shared file. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSharedFile();
    } else {
      setError('Invalid share link');
      setLoading(false);
    }
  }, [token]);

  const handleDownload = () => {
    if (fileData && fileData.downloadUrl) {
      window.open(fileData.downloadUrl, '_blank');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (!fileType) return '📁';
    
    switch (fileType.toLowerCase()) {
      case '.pdf': return '📄';
      case '.doc': case '.docx': return '📝';
      case '.jpg': case '.jpeg': case '.png': case '.gif': case '.bmp': return '🖼️';
      case '.mp4': case '.avi': case '.mov': return '🎬';
      case '.mp3': case '.wav': case '.aac': return '🎵';
      case '.zip': case '.rar': case '.7z': return '📦';
      default: return '📁';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading Shared File</h2>
          <p className="text-gray-500">Please wait while we fetch your file...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">Unable to Load File</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!fileData || !fileData.file) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-yellow-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">File Not Found</h1>
          <p className="text-gray-600">The shared file could not be loaded.</p>
        </div>
      </div>
    );
  }

  const { file } = fileData;
  const fileIcon = getFileIcon(file.type);
  const formattedSize = formatFileSize(file.size);
  const expiryDate = new Date(file.expiresAt).toLocaleDateString();
  const uploadedDate = new Date(file.uploadedAt).toLocaleDateString();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        {/* File Icon Header */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">{fileIcon}</div>
          <div className="inline-block bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full mb-2">
            🔗 Shared File
          </div>
        </div>

        {/* File Name */}
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-2 break-words">
          {file.name}
        </h1>

        {/* File Details */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Size:</span>
              <span className="text-gray-800">{formattedSize}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Type:</span>
              <span className="text-gray-800 uppercase">{file.type.replace('.', '')} File</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Downloads:</span>
              <span className="text-gray-800 flex items-center">
                📥 {file.downloadCount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Uploaded:</span>
              <span className="text-gray-800">{uploadedDate}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Expires:</span>
              <span className="text-gray-800">{expiryDate}</span>
            </div>
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={handleDownload}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg mb-4"
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-xl">📥</span>
            <span className="text-lg">Download File</span>
          </div>
        </button>

        {/* Share Info */}
        <div className="text-center text-gray-500 text-sm">
          <p>This file was shared with you via FileShare App</p>
          <p className="mt-1">Link expires on {expiryDate}</p>
        </div>
      </div>
    </div>
  );
};

export default SharedFileView;