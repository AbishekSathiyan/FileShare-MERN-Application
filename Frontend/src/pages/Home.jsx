import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Navbar from "../components/Navbar";
import UploadArea from "../components/UploadArea";
import ProgressBar from "../components/ProgressBar";
import FileList from "../components/FileList";
import FileView from "../components/FileView";

export default function Home() {
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Reusable popup functions
  const showSuccessPopup = (title, message) => {
    Swal.fire({
      title,
      text: message,
      icon: "success",
      confirmButtonColor: "#10B981",
      confirmButtonText: "OK",
      background: "#1F2937",
      color: "white",
      iconColor: "#10B981",
    });
  };

  const showErrorPopup = (title, message) => {
    Swal.fire({
      title,
      text: message,
      icon: "error",
      confirmButtonColor: "#EF4444",
      confirmButtonText: "OK",
      background: "#1F2937",
      color: "white",
      iconColor: "#EF4444",
    });
  };

  const showWarningPopup = (title, message) => {
    Swal.fire({
      title,
      text: message,
      icon: "warning",
      confirmButtonColor: "#F59E0B",
      confirmButtonText: "OK",
      background: "#1F2937",
      color: "white",
      iconColor: "#F59E0B",
    });
  };

  // ✅ FIXED fetchFiles function
  const fetchFiles = useCallback(async () => {
    try {
      setIsLoading(true);

      const token = localStorage.getItem("token");
      if (!token) {
        showErrorPopup("Unauthorized", "Please log in again");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/files", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Handle different response formats
      const filesData = res.data?.files || res.data || [];
      setFiles(Array.isArray(filesData) ? filesData : []);
    } catch (err) {
      console.error("Error fetching files:", err);
      showErrorPopup("Error", "Failed to load files");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // ✅ Fixed handleUpload function
  const handleUpload = async (fileInput) => {
    const file = fileInput.target?.files?.[0] || fileInput;
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showErrorPopup("File Too Large", "File size too large (max 10MB)");
      return;
    }

    setIsUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        showErrorPopup("Unauthorized", "Please log in first");
        return;
      }

      await axios.post("http://localhost:5000/api/files/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          }
        },
        timeout: 30000,
      });

      showSuccessPopup("Success", "File uploaded successfully!");
      await fetchFiles();
    } catch (error) {
      console.error("Upload error:", error);
      showErrorPopup(
        "Upload Failed",
        error.response?.data?.message || "Upload failed. Please try again."
      );
    } finally {
      setProgress(0);
      setIsUploading(false);
      if (fileInput.target) fileInput.target.value = "";
    }
  };

  // ✅ Fixed handleDownload function
  const handleDownload = async (file) => {
    try {
      const fileId = file._id || file.id;
      if (!fileId) {
        showErrorPopup("Error", "File ID not found");
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        showErrorPopup("Unauthorized", "Please log in first");
        return;
      }

      const result = await Swal.fire({
        title: "Download File?",
        html: `
          <div class="text-center">
            <div class="text-blue-500 text-6xl mb-4">📥</div>
            <p class="text-lg text-gray-300">You are about to download:</p>
            <p class="text-xl font-bold text-blue-400 mb-4">${file.name}</p>
            <p class="text-sm text-gray-400">Click OK to start download</p>
          </div>
        `,
        width: 500,
        padding: '2em',
        background: '#1F2937',
        color: 'white',
        showCancelButton: true,
        confirmButtonColor: '#3B82F6',
        cancelButtonColor: '#6B7280',
        confirmButtonText: 'Download',
        cancelButtonText: 'Cancel',
        customClass: {
          popup: 'rounded-2xl border border-gray-600'
        }
      });

      if (result.isConfirmed) {
        // Use axios with blob response type for better download handling
        const response = await axios.get(
          `http://localhost:5000/api/files/download/${fileId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            responseType: 'blob'
          }
        );

        // Create blob URL and download
        const blob = new Blob([response.data]);
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = file.name || 'download';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);

        showSuccessPopup("Download Started", "Your file download has started!");
      }
    } catch (error) {
      console.error("Download error:", error);
      showErrorPopup("Download Failed", "Failed to download the file");
    }
  };

  // ✅ Fixed handleRename function
  const handleRename = async (id, currentName) => {
    const { value: newName } = await Swal.fire({
      title: 'Rename File',
      html: `
        <div class="text-left text-gray-300">
          <p class="mb-4 text-gray-400">Current name: <span class="font-semibold text-white">${currentName}</span></p>
          <input 
            type="text" 
            id="rename-input" 
            class="swal2-input bg-gray-700 border-gray-600 text-white placeholder-gray-400" 
            placeholder="Enter new file name"
            value="${currentName}"
            autofocus
          >
        </div>
      `,
      width: 550,
      padding: '2em',
      background: '#1F2937',
      color: 'white',
      showCancelButton: true,
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Rename',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'rounded-2xl border border-gray-600',
        input: 'bg-gray-700 border-gray-600 text-white'
      },
      preConfirm: () => {
        const input = document.getElementById('rename-input');
        const inputValue = input?.value?.trim();
        if (!inputValue) {
          Swal.showValidationMessage('Please enter a file name');
          return false;
        }
        if (inputValue === currentName) {
          Swal.showValidationMessage('New name must be different from current name');
          return false;
        }
        return inputValue;
      }
    });

    if (newName) {
      try {
        const token = localStorage.getItem("token");
        await axios.put(
          `http://localhost:5000/api/files/rename/${id}`,
          { newName: newName.trim() },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        showSuccessPopup("Success", "File renamed successfully!");
        await fetchFiles();
      } catch (error) {
        console.error("Rename error:", error);
        showErrorPopup("Rename Failed", error.response?.data?.message || "Rename failed");
      }
    }
  };

  // ✅ Fixed handleDelete function
  const handleDelete = async (id, fileName) => {
    const result = await Swal.fire({
      title: 'Delete File?',
      html: `
        <div class="text-center">
          <div class="text-red-500 text-6xl mb-4">🗑️</div>
          <p class="text-lg text-gray-300">You are about to delete:</p>
          <p class="text-xl font-bold text-red-400 mb-4">${fileName}</p>
          <p class="text-sm text-gray-400">This action cannot be undone!</p>
        </div>
      `,
      width: 500,
      padding: '2em',
      background: '#1F2937',
      color: 'white',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'rounded-2xl border border-gray-600'
      }
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:5000/api/files/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        showSuccessPopup("Deleted", "File deleted successfully!");
        await fetchFiles();
      } catch (error) {
        console.error("Delete error:", error);
        showErrorPopup("Delete Failed", error.response?.data?.message || "Delete failed");
      }
    }
  };

  // ✅ Helper function to format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // ✅ Helper function to show success dialog
  const showShareSuccessDialog = (shareData, fileId) => {
    const fileInfo = shareData.fileInfo || files.find(f => f._id === fileId);
    const shareUrl = shareData.shareUrl || shareData.url;
    const shareToken = shareData.shareToken || shareData.token;
    const expiresAt = shareData.expiresAt || shareData.expiry;

    Swal.fire({
      title: 'Share Link Created!',
      html: `
        <div class="text-left">
          <p class="mb-3 text-gray-300">Your file <strong>"${fileInfo?.name || 'Unknown File'}"</strong> is now shared!</p>
          <div class="bg-gray-700 p-4 rounded-lg mb-3">
            <p class="text-gray-400 text-sm mb-2">Share this link:</p>
            <code class="text-blue-300 break-all text-sm">${shareUrl}</code>
          </div>
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div class="text-gray-400">
              <p>File Size:</p>
              <p>Expires:</p>
              <p>Share Token:</p>
            </div>
            <div class="text-gray-200">
              <p>${formatFileSize(fileInfo?.size || 0)}</p>
              <p>${expiresAt ? new Date(expiresAt).toLocaleString() : 'Never'}</p>
              <p class="font-mono text-xs">${shareToken || 'N/A'}</p>
            </div>
          </div>
        </div>
      `,
      width: 600,
      background: '#1F2937',
      color: 'white',
      confirmButtonColor: '#3B82F6',
      confirmButtonText: 'Copy Link'
    }).then((result) => {
      if (result.isConfirmed) {
        navigator.clipboard.writeText(shareUrl);
        Swal.fire({
          title: 'Copied!',
          text: 'Share link copied to clipboard',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
          background: '#1F2937',
          color: 'white'
        });
      }
    });
  };

  // ✅ Fixed handleShare function
  const handleShare = async (fileId) => {
    try {
      console.log('Sharing file ID:', fileId);
      
      if (typeof fileId !== 'string') {
        console.error('Invalid file ID:', fileId);
        showErrorPopup("Error", "Invalid file ID");
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        showErrorPopup("Unauthorized", "Please log in first");
        return;
      }

      Swal.fire({
        title: 'Creating Share Link...',
        text: 'Please wait while we generate your share link',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
        background: '#1F2937',
        color: 'white'
      });

      const res = await axios.post(
        `http://localhost:5000/api/files/share/${fileId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      Swal.close();

      console.log("Full share response:", res);
      console.log("Response data:", res.data);

      const responseData = res.data;

      if (responseData.success && responseData.data) {
        const shareData = responseData.data;
        showShareSuccessDialog(shareData, fileId);
      } else if (responseData.shareUrl || responseData.url) {
        showShareSuccessDialog(responseData, fileId);
      } else {
        showShareSuccessDialog({
          shareUrl: responseData.shareUrl || `http://localhost:5000/api/files/shared/${responseData.token}`,
          shareToken: responseData.token,
          fileInfo: files.find(f => f._id === fileId)
        }, fileId);
      }

      await fetchFiles();

    } catch (error) {
      Swal.close();
      
      console.error("Share error details:", error);
      
      let errorMessage = "Failed to create share link";
      
      if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        errorMessage = "Network error - please check your connection";
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = "Request timeout - please try again";
      } else if (error.response) {
        console.error("Server error response:", error.response.data);
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = "No response from server - please try again";
      }
      
      showErrorPopup("Share Failed", errorMessage);
    }
  };

  // ✅ Fixed handleGetShareStats function
  const handleGetShareStats = async (fileId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/files/share/stats/${fileId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return res.data.data;
    } catch (error) {
      console.error("Get share stats error:", error);
      return null;
    }
  };

  // ✅ Fixed handleRevokeShare function
  const handleRevokeShare = async (fileId) => {
    const result = await Swal.fire({
      title: 'Revoke Share Link?',
      text: 'This will make the file private again',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, revoke it!',
      cancelButtonText: 'Cancel',
      background: '#1F2937',
      color: 'white'
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:5000/api/files/share/${fileId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        showSuccessPopup("Share Revoked", "File is now private");
        await fetchFiles();
      } catch (error) {
        console.error("Revoke share error:", error);
        showErrorPopup("Revoke Failed", error.response?.data?.message || "Failed to revoke share link");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />

      <div className="p-6 max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-200">
          <UploadArea 
            onUpload={handleUpload} 
            isUploading={isUploading} 
          />
          {progress > 0 && <ProgressBar progress={progress} />}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200">
          <FileList
            files={files}
            loading={isLoading}
            onDelete={handleDelete}
            onRename={handleRename}
            onView={setSelectedFile}
            onDownload={handleDownload}
            onRefresh={fetchFiles}
            onShare={handleShare}
            onRevokeShare={handleRevokeShare}
            onGetShareStats={handleGetShareStats}
          />
        </div>
      </div>

      <FileView
        selectedFile={selectedFile}
        onClose={() => setSelectedFile(null)}
        onDownload={handleDownload}
      />
    </div>
  );
}