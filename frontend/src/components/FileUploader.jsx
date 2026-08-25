import React from 'react';
import { Upload, FileImage, X } from 'lucide-react';

export default function FileUploader({ onFileSelect, onClear, previewUrl, selectedFile }) {
  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full">
      {!previewUrl ? (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white rounded-2xl cursor-pointer transition p-6 text-center shadow-xs"
        >
          <div className="p-4 rounded-full bg-emerald-50 mb-3 text-emerald-600">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-700 mb-1">
            Click to upload or drag & drop
          </p>
          <p className="text-xs text-slate-500">PNG, JPG or WEBP (max 10MB)</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleChange}
          />
        </label>
      ) : (
        <div className="relative border border-slate-200 bg-white rounded-2xl p-4 overflow-hidden shadow-xs">
          <div className="flex items-center justify-between mb-3 text-xs text-slate-600">
            <span className="flex items-center gap-1.5 font-medium truncate">
              <FileImage className="w-4 h-4 text-emerald-600" />
              {selectedFile?.name || 'Uploaded Image'}
            </span>
            <button
              onClick={onClear}
              className="p-1 hover:bg-slate-100 rounded-lg transition text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center">
            <img
              src={previewUrl}
              alt="Uploaded Preview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}