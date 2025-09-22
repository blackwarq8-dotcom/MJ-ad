
import React, { useState, useCallback } from 'react';
import { ImageFile } from '../types';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
    onImageUpload: (file: ImageFile) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const processFile = (file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            const imageFile: ImageFile = {
                name: file.name,
                preview: URL.createObjectURL(file),
                base64: base64String,
            };
            setPreview(imageFile.preview);
            setFileName(imageFile.name);
            onImageUpload(imageFile);
        };
        reader.readAsDataURL(file);
    };
    
    const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.currentTarget.classList.add('border-indigo-500', 'bg-slate-700/50');
    };
    
    const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-indigo-500', 'bg-slate-700/50');
    };
    
    const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-indigo-500', 'bg-slate-700/50');
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };


    if (preview) {
        return (
            <div className="flex flex-col items-center">
                <img src={preview} alt="Product preview" className="max-h-64 w-auto rounded-lg shadow-lg mb-4" />
                <p className="text-slate-400">{fileName}</p>
            </div>
        );
    }

    return (
        <div className="max-w-xl mx-auto">
            <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-slate-800 rounded-lg border-2 border-dashed border-slate-600 hover:border-indigo-500 transition-all duration-300 flex flex-col justify-center items-center h-64 p-5"
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <div className="text-center">
                    <UploadIcon />
                    <p className="mt-5 text-lg text-slate-300">
                        <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP up to 10MB</p>
                </div>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
            </label>
        </div>
    );
};
