import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import ManageAccess from "./ManageAccess";

// MUI Icons
import RefreshIcon from "@mui/icons-material/Refresh";
import ShareIcon from "@mui/icons-material/Share";
import PeopleIcon from "@mui/icons-material/People";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DescriptionIcon from "@mui/icons-material/Description";
import ImageIcon from "@mui/icons-material/Image";
import VideoFileIcon from "@mui/icons-material/VideoFile";
import AudioFileIcon from "@mui/icons-material/AudioFile";
import FolderZipIcon from "@mui/icons-material/FolderZip";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import LinkIcon from "@mui/icons-material/Link";
import ScheduleIcon from "@mui/icons-material/Schedule";
import StorageIcon from "@mui/icons-material/Storage";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

export default function FileList({
  files = [],
  loading = false,
  onDelete,
  onRename,
  onView,
  onDownload,
  onRefresh,
  onShare,
  onRevokeShare,
  onGetShareStats,
}) {
  const [copiedFileId, setCopiedFileId] = useState(null);
  const [accessModal, setAccessModal] = useState({ open: false, file: null });
  const [shareLoading, setShareLoading] = useState(null);
  const [shareUrl, setShareUrl] = useState({});

  // Helper: choose file icon by extension with proper MUI icons
  const getFileTypeIcon = (fileName, size = "medium") => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    const sizeClasses = {
      small: "w-4 h-4 sm:w-5 sm:h-5",
      medium: "w-8 h-8 sm:w-10 sm:h-10",
      large: "w-12 h-12 sm:w-14 sm:h-14"
    };

    const iconProps = {
      className: `text-gray-600 ${sizeClasses[size]}`,
    };

    const icons = {
      pdf: <PictureAsPdfIcon {...iconProps} />,
      doc: <DescriptionIcon {...iconProps} />,
      docx: <DescriptionIcon {...iconProps} />,
      txt: <DescriptionIcon {...iconProps} />,
      jpg: <ImageIcon {...iconProps} />,
      jpeg: <ImageIcon {...iconProps} />,
      png: <ImageIcon {...iconProps} />,
      gif: <ImageIcon {...iconProps} />,
      svg: <ImageIcon {...iconProps} />,
      mp4: <VideoFileIcon {...iconProps} />,
      avi: <VideoFileIcon {...iconProps} />,
      mov: <VideoFileIcon {...iconProps} />,
      mp3: <AudioFileIcon {...iconProps} />,
      wav: <AudioFileIcon {...iconProps} />,
      aac: <AudioFileIcon {...iconProps} />,
      zip: <FolderZipIcon {...iconProps} />,
      rar: <FolderZipIcon {...iconProps} />,
      "7z": <FolderZipIcon {...iconProps} />,
      default: <InsertDriveFileIcon {...iconProps} />,
    };

    return (
      <div className={`flex-shrink-0 flex items-center justify-center ${size === 'medium' ? 'p-2 bg-blue-50 rounded-xl' : ''}`}>
        {icons[ext] || icons.default}
      </div>
    );
  };

  // Formatters
  const formatFileSize = (bytes) => {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(2) + " " + units[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Check if file is shared
  const isFileShared = (file) => {
    return file.shareToken && file.shareExpiry && new Date(file.shareExpiry) > new Date();
  };

  // SweetAlert configuration
  const showSuccessAlert = (title, message) => {
    Swal.fire({
      title,
      text: message,
      icon: 'success',
      confirmButtonColor: '#10B981',
      background: '#f9fafb',
      color: '#1f2937',
      confirmButtonText: 'OK',
      timer: 3000,
      timerProgressBar: true,
    });
  };

  const showErrorAlert = (title, message) => {
    Swal.fire({
      title,
      text: message,
      icon: 'error',
      confirmButtonColor: '#EF4444',
      background: '#f9fafb',
      color: '#1f2937',
      confirmButtonText: 'OK',
    });
  };

  const showConfirmAlert = (title, text, confirmButtonText = 'Yes') => {
    return Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText,
      cancelButtonText: 'Cancel',
      background: '#f9fafb',
      color: '#1f2937',
    });
  };

  const showShareLinkAlert = (shareUrl) => {
    Swal.fire({
      title: 'Share Link Created!',
      html: `
        <div class="text-left">
          <p class="mb-3 text-gray-600">Your file is now shareable with this link:</p>
          <div class="bg-gray-100 p-3 rounded-lg mb-4 border">
            <code class="text-sm break-all text-gray-800">${shareUrl}</code>
          </div>
          <p class="text-sm text-gray-500">The link has been copied to your clipboard and will expire in 7 days.</p>
        </div>
      `,
      icon: 'success',
      confirmButtonColor: '#10B981',
      background: '#f9fafb',
      color: '#1f2937',
      confirmButtonText: 'Got it!',
    });
  };

  // Share file function
  const handleShare = async (file) => {
    const fileId = file._id || file.id;
    if (typeof fileId !== "string") {
      showErrorAlert("Invalid File", "Invalid file ID");
      return;
    }

    try {
      setShareLoading(fileId);
      
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:5000/api/files/share/${fileId}`, 
        {}, 
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Generate frontend URL for sharing
        const frontendShareUrl = `${window.location.origin}/shared/${response.data.data.shareToken}`;
        
        // Store the share URL for this file
        setShareUrl(prev => ({
          ...prev,
          [fileId]: frontendShareUrl
        }));

        // Copy to clipboard and show success alert
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(frontendShareUrl);
          setCopiedFileId(fileId);
          setTimeout(() => setCopiedFileId(null), 3000);
        }

        showShareLinkAlert(frontendShareUrl);

        // Refresh the file list to show updated share status
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error('Share error:', error);
      showErrorAlert(
        "Share Failed", 
        error.response?.data?.message || "Failed to create share link"
      );
    } finally {
      setShareLoading(null);
    }
  };

  // Copy share link function
  const handleCopyShareLink = async (file) => {
    const fileId = file._id || file.id;
    
    // If we already have a share URL for this file, copy it
    if (shareUrl[fileId]) {
      await navigator.clipboard.writeText(shareUrl[fileId]);
      setCopiedFileId(fileId);
      setTimeout(() => setCopiedFileId(null), 3000);
      
      Swal.fire({
        title: 'Copied!',
        text: 'Share link copied to clipboard',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
        background: '#f9fafb',
        color: '#1f2937',
      });
      return;
    }

    // Otherwise, get share stats first
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/files/share/stats/${fileId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success && response.data.data.isShared) {
        const frontendShareUrl = `${window.location.origin}/shared/${response.data.data.shareToken}`;
        await navigator.clipboard.writeText(frontendShareUrl);
        setCopiedFileId(fileId);
        setTimeout(() => setCopiedFileId(null), 3000);
        
        Swal.fire({
          title: 'Copied!',
          text: 'Share link copied to clipboard',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
          background: '#f9fafb',
          color: '#1f2937',
        });
      } else {
        showErrorAlert("Not Shared", "This file is not shared yet. Please share it first.");
      }
    } catch (error) {
      console.error('Copy share link error:', error);
      showErrorAlert("Copy Failed", "Failed to get share link");
    }
  };

  // Revoke share function
  const handleRevokeShare = async (file) => {
    const fileId = file._id || file.id;
    if (typeof fileId !== "string") {
      showErrorAlert("Invalid File", "Invalid file ID");
      return;
    }

    const result = await showConfirmAlert(
      "Revoke Share Link",
      `Are you sure you want to revoke the share link for "${file.name}"? This action cannot be undone.`,
      "Yes, Revoke"
    );

    if (!result.isConfirmed) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/files/share/${fileId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      // Remove the share URL from state
      setShareUrl(prev => {
        const newState = { ...prev };
        delete newState[fileId];
        return newState;
      });

      showSuccessAlert("Link Revoked", "Share link has been revoked successfully!");
      
      // Refresh the file list
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Revoke share error:', error);
      showErrorAlert(
        "Revoke Failed", 
        error.response?.data?.message || "Failed to revoke share link"
      );
    }
  };

  const handleManageAccess = (file) => {
    const id = file._id || file.id;
    if (typeof id === "string") setAccessModal({ open: true, file });
    else showErrorAlert("Invalid File", "Invalid file ID");
  };

  const handleRenameClick = (fileId, fileName) =>
    typeof fileId === "string" && onRename?.(fileId, fileName);

  const handleDeleteClick = (fileId, fileName) => {
    if (typeof fileId !== "string") {
      showErrorAlert("Invalid File", "Invalid file ID");
      return;
    }

    showConfirmAlert(
      "Delete File",
      `Are you sure you want to delete "${fileName}"? This action cannot be undone.`,
      "Yes, Delete"
    ).then((result) => {
      if (result.isConfirmed) {
        onDelete?.(fileId, fileName);
      }
    });
  };

  const handleDownloadClick = (file) => {
    Swal.fire({
      title: 'Downloading...',
      text: `Preparing "${file.name}" for download`,
      icon: 'info',
      timer: 1500,
      showConfirmButton: false,
      background: '#f9fafb',
      color: '#1f2937',
    }).then(() => {
      onDownload?.(file);
    });
  };

  const handleViewClick = (file) => {
    Swal.fire({
      title: 'Opening File',
      text: `Opening "${file.name}" for viewing`,
      icon: 'info',
      timer: 1000,
      showConfirmButton: false,
      background: '#f9fafb',
      color: '#1f2937',
    }).then(() => {
      onView?.(file);
    });
  };

  return (
    <div className="mt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <FolderOpenIcon className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Your Files
            </h2>
            <p className="text-gray-500 mt-1 text-sm sm:text-base flex items-center gap-1">
              <StorageIcon className="w-4 h-4" />
              {files.length} {files.length === 1 ? "file" : "files"} stored
            </p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-3 px-4 sm:px-5 py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-300 shadow-sm hover:shadow-md border border-gray-200 hover:border-gray-300 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed min-w-[120px]"
        >
          <RefreshIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${loading ? 'animate-spin' : ''}`} />
          <span className="font-semibold text-sm sm:text-base">
            {loading ? 'Refreshing...' : 'Refresh'}
          </span>
        </button>
      </div>

      {/* File list */}
      {files.length === 0 ? (
        <div className="text-center py-16 sm:py-20 bg-gradient-to-br from-gray-50 to-blue-50 rounded-3xl border-2 border-dashed border-gray-300">
          <InsertDriveFileIcon className="w-16 h-16 sm:w-20 sm:h-20 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl sm:text-2xl font-bold text-gray-700 mb-2 sm:mb-3">
            No files yet
          </h3>
          <p className="text-gray-500 text-sm sm:text-lg max-w-md mx-auto px-4">
            Upload your first file to get started with secure file sharing.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          {files.map((file, index) => {
            const fileId = file._id || file.id;
            const isShared = isFileShared(file);
            
            return (
              <div
                key={fileId || file.name || index}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-blue-200"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    {/* File Info */}
                    <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                      {getFileTypeIcon(file.name, "medium")}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                          <h3
                            className="font-semibold text-gray-900 truncate text-base sm:text-lg"
                            title={file.name}
                          >
                            {file.name}
                          </h3>
                          {isShared && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full shrink-0">
                              <LinkIcon className="w-3 h-3" />
                              Shared
                            </span>
                          )}
                        </div>

                        {/* File Metadata Grid */}
                        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <StorageIcon className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-500">Size:</span>
                            <span>{formatFileSize(file.size)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <DownloadIcon className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-500">
                              Downloads:
                            </span>
                            <span>{file.downloadCount || 0}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CalendarTodayIcon className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-500">
                              Uploaded:
                            </span>
                            <span>
                              {formatDate(file.createdAt || file.uploadedAt)}
                            </span>
                          </div>
                          {isShared && file.shareExpiry && (
                            <div className="flex items-center gap-2 col-span-full sm:col-span-1">
                              <ScheduleIcon className="w-4 h-4 text-orange-500" />
                              <span className="font-medium text-gray-500">
                                Expires:
                              </span>
                              <span className="text-orange-600">
                                {formatDate(file.shareExpiry)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col xs:flex-row lg:flex-col xl:flex-row items-stretch lg:items-end gap-3 shrink-0">
                      {/* Share/Revoke Actions */}
                      <div className="flex flex-col xs:flex-row lg:flex-col xl:flex-row gap-2">
                        {!isShared ? (
                          <button
                            onClick={() => handleShare(file)}
                            disabled={shareLoading === fileId}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg hover:shadow-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-w-[100px]"
                          >
                            <ShareIcon className="w-4 h-4" />
                            <span>
                              {shareLoading === fileId ? 'Sharing...' : 'Share'}
                            </span>
                          </button>
                        ) : (
                          <div className="flex flex-col xs:flex-row lg:flex-col xl:flex-row gap-2">
                            <button
                              onClick={() => handleCopyShareLink(file)}
                              className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-xl text-sm font-semibold min-w-[120px]"
                            >
                              <ContentCopyIcon className="w-4 h-4" />
                              <span>
                                {copiedFileId === fileId ? 'Copied!' : 'Copy Link'}
                              </span>
                            </button>

                            <button
                              onClick={() => handleRevokeShare(file)}
                              className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl hover:from-red-600 hover:to-orange-600 transition-all duration-300 shadow-lg hover:shadow-xl text-sm font-semibold min-w-[100px]"
                            >
                              <LinkOffIcon className="w-4 h-4" />
                              <span>Revoke</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="flex items-center justify-center gap-1 bg-gray-100 rounded-xl p-1">
                        <button
                          onClick={() => handleDownloadClick(file)}
                          className="p-2 text-green-600 hover:bg-green-500 hover:text-white rounded-lg transition-all duration-200 flex items-center justify-center"
                          title="Download"
                        >
                          <DownloadIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <button
                          onClick={() => handleViewClick(file)}
                          className="p-2 text-blue-600 hover:bg-blue-500 hover:text-white rounded-lg transition-all duration-200 flex items-center justify-center"
                          title="View"
                        >
                          <VisibilityIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <button
                          onClick={() =>
                            handleRenameClick(fileId, file.name)
                          }
                          className="p-2 text-yellow-600 hover:bg-yellow-500 hover:text-white rounded-lg transition-all duration-200 flex items-center justify-center"
                          title="Rename"
                        >
                          <EditIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteClick(fileId, file.name)
                          }
                          className="p-2 text-red-600 hover:bg-red-500 hover:text-white rounded-lg transition-all duration-200 flex items-center justify-center"
                          title="Delete"
                        >
                          <DeleteIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Access Modal */}
      {accessModal.open && (
        <ManageAccess
          file={accessModal.file}
          onClose={() => setAccessModal({ open: false, file: null })}
        />
      )}
    </div>
  );
}