import React from "react";

export default function ProgressBar({ progress }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
      <div 
        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
        style={{ width: `${progress}%` }}
      ></div>
      <div className="text-xs text-gray-600 text-center mt-1">
        {progress}% uploaded
      </div>
    </div>
  );
}