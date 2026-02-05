'use client';

import React, { useState, useRef } from 'react';
import { Camera, Upload, X } from 'lucide-react';

interface PhotoUploaderProps {
  onPhotoSelect: (base64Image: string) => void;
  onClear?: () => void;
  selectedImage?: string | null;
}

export function PhotoUploader({ onPhotoSelect, onClear, selectedImage }: PhotoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onPhotoSelect(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleClear = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    onClear?.();
  };

  if (selectedImage) {
    return (
      <div className="relative">
        <img
          src={selectedImage}
          alt="Selected food"
          className="w-full h-64 object-cover rounded-xl"
        />
        <button
          onClick={handleClear}
          className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        border-2 border-dashed rounded-xl p-8 text-center transition-colors
        ${isDragging 
          ? 'border-emerald-500 bg-emerald-50' 
          : 'border-stone-300 hover:border-stone-400 bg-stone-50'
        }
      `}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-4">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
              <Camera size={24} />
            </div>
            <span className="text-sm text-stone-600">Take Photo</span>
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
              <Upload size={24} />
            </div>
            <span className="text-sm text-stone-600">Upload</span>
          </button>
        </div>
        
        <p className="text-sm text-stone-400">
          Or drag and drop an image here
        </p>
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
      />
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
