import React from "react";

const CloseIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
  </svg>
);

const DownloadIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
  </svg>
);

const FileIcon = ({ className = "w-8 h-8" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>
);

const ImageIcon = ({ className = "w-8 h-8" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
  </svg>
);

const PdfIcon = ({ className = "w-8 h-8" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>
);

export default function FileView({ selectedFile, onClose, onDownload }) {
  if (!selectedFile) return null;

  const fileName = selectedFile.name?.toLowerCase() || 'file';
  const isImage = /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(fileName);
  const isPDF = /\.pdf$/i.test(fileName);
  const isText = /\.(txt|md|json|log|csv|js|jsx|ts|tsx|html|css)$/i.test(fileName);
  const isVideo = /\.(mp4|webm|ogg|mov|avi)$/i.test(fileName);
  const isAudio = /\.(mp3|wav|ogg|flac)$/i.test(fileName);

  // File size formatting
  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file icon based on type
  const getFileIcon = () => {
    if (isImage) return <ImageIcon className="w-12 h-12 text-blue-500" />;
    if (isPDF) return <PdfIcon className="w-12 h-12 text-red-500" />;
    return <FileIcon className="w-12 h-12 text-gray-500" />;
  };

  // Construct preview URL
  const previewUrl = selectedFile.fileUrl || selectedFile.url || selectedFile.path;
  const fullPreviewUrl = previewUrl?.startsWith('http') 
    ? previewUrl 
    : `http://localhost:5000${previewUrl?.startsWith('/') ? previewUrl : '/' + previewUrl}`;

  const handleImageError = (e) => {
    e.target.style.display = 'none';
    const fallbackDiv = e.target.nextSibling;
    if (fallbackDiv) {
      fallbackDiv.style.display = 'flex';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col transform transition-all duration-300 scale-95 hover:scale-100">
        
        {/* Enhanced Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex-shrink-0">
              {getFileIcon()}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold text-gray-800 truncate">
                {selectedFile.name}
              </h2>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                  {selectedFile.type?.toUpperCase() || 'FILE'}
                </span>
                <span>{formatFileSize(selectedFile.size)}</span>
                {selectedFile.uploadedAt && (
                  <span>Uploaded {new Date(selectedFile.uploadedAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 ml-4">
            <button
              onClick={() => onDownload && onDownload(selectedFile)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold"
            >
              <DownloadIcon />
              Download
            </button>
            <button
              onClick={onClose}
              className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 transform hover:scale-110"
              title="Close preview"
            >
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Enhanced Content Area */}
        <div className="flex-1 overflow-hidden bg-gray-50">
          {isImage && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="relative max-w-full max-h-full">
                <img
                  src={fullPreviewUrl}
                  alt={selectedFile.name}
                  className="max-w-full max-h-[70vh] rounded-2xl shadow-2xl object-contain border-4 border-white"
                  onError={handleImageError}
                />
                <div className="hidden flex-col items-center justify-center text-center p-8 text-gray-500 bg-white rounded-2xl shadow-lg">
                  <ImageIcon className="w-16 h-16 text-gray-300 mb-4" />
                  <p className="text-lg font-medium text-gray-600">Image preview not available</p>
                  <p className="text-sm text-gray-500 mt-2">The image may be corrupted or in an unsupported format</p>
                </div>
              </div>
            </div>
          )}

          {isPDF && (
            <div className="h-full p-6">
              <div className="bg-white rounded-2xl shadow-lg h-full overflow-hidden">
                <iframe
                  src={fullPreviewUrl}
                  title="PDF Viewer"
                  className="w-full h-full rounded-2xl border-0"
                />
              </div>
            </div>
          )}

          {isText && (
            <div className="h-full p-6">
              <div className="bg-white rounded-2xl shadow-lg h-full overflow-hidden">
                <iframe
                  src={fullPreviewUrl}
                  title="Text File"
                  className="w-full h-full rounded-2xl border-0 bg-gray-50 font-mono text-sm"
                />
              </div>
            </div>
          )}

          {isVideo && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="bg-black rounded-2xl shadow-2xl overflow-hidden max-w-4xl w-full">
                <video
                  controls
                  className="w-full max-h-[70vh]"
                  poster={selectedFile.thumbnail}
                >
                  <source src={fullPreviewUrl} type={`video/${fileName.split('.').pop()}`} />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          )}

          {isAudio && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl shadow-2xl p-8 max-w-md w-full">
                <div className="text-center text-white mb-6">
                  <FileIcon className="w-16 h-16 mx-auto mb-4 text-white/80" />
                  <h3 className="text-xl font-bold mb-2">{selectedFile.name}</h3>
                  <p className="text-white/80">Audio Player</p>
                </div>
                <audio
                  controls
                  className="w-full rounded-lg"
                >
                  <source src={fullPreviewUrl} type={`audio/${fileName.split('.').pop()}`} />
                  Your browser does not support the audio tag.
                </audio>
              </div>
            </div>
          )}

          {!isImage && !isPDF && !isText && !isVideo && !isAudio && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center max-w-md">
                <div className="w-32 h-32 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FileIcon className="w-16 h-16 text-gray-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Preview Not Available</h3>
                <p className="text-gray-600 mb-6">
                  This file type cannot be previewed in the browser. 
                  Please download the file to view its contents.
                </p>
                <button
                  onClick={() => onDownload && onDownload(selectedFile)}
                  className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold mx-auto"
                >
                  <DownloadIcon className="w-5 h-5" />
                  Download File
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer with additional info */}
        <div className="p-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>File ID: {selectedFile._id || selectedFile.id}</span>
            <span>Click outside or press ESC to close</span>
          </div>
        </div>
      </div>
    </div>
  );
}