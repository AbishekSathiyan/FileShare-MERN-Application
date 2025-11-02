import React from "react";

export default function FolderView({ folders = [], onOpen }) {
  if (folders.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
      {folders.map((folder) => (
        <div
          key={folder._id}
          onClick={() => onOpen && onOpen(folder)}
          className="bg-yellow-100 hover:bg-yellow-200 p-4 rounded-lg text-center cursor-pointer transition"
        >
          <p className="font-semibold text-yellow-800">📁 {folder.name}</p>
        </div>
      ))}
    </div>
  );
}
