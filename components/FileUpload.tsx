import React, { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, Loader2 } from './ui/Icons';
import { parseFile } from '../services/dataProcessor';
import { DataSet } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: DataSet) => void;
  isLoading?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (!file) return;

    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      setError("Please upload a valid Excel (.xlsx, .xls) or CSV file.");
      return;
    }

    try {
      const data = await parseFile(file);
      onDataLoaded(data);
    } catch (err) {
      setError("Failed to parse file. Ensure it is a valid Excel/CSV.");
      console.error(err);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 animate-fade-in">
      <div 
        className={`
          relative flex flex-col items-center justify-center w-full h-80 
          rounded-3xl border-3 border-dashed transition-all duration-300 ease-in-out
          ${dragActive 
            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 scale-[1.02]' 
            : 'border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:bg-slate-50 dark:hover:bg-gray-800'
          }
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
          shadow-lg dark:shadow-black/20
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          ref={inputRef}
          type="file" 
          className="hidden" 
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleChange}
        />

        <div className="flex flex-col items-center text-center p-6 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center animate-pulse">
              <Loader2 className="w-16 h-16 text-indigo-600 dark:text-indigo-400 animate-spin mb-4" />
              <p className="text-lg font-medium text-slate-700 dark:text-gray-200">Analyzing your data...</p>
              <p className="text-sm text-slate-500 dark:text-gray-400">This usually takes 5-10 seconds.</p>
            </div>
          ) : (
            <>
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <FileSpreadsheet className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Upload your Data</h3>
                <p className="text-slate-500 dark:text-gray-400 mt-2">Drag & drop your Excel or CSV file here</p>
              </div>
              <button 
                onClick={onButtonClick}
                className="px-8 py-3 mt-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transform hover:-translate-y-0.5"
              >
                Browse Files
              </button>
              <p className="text-xs text-slate-400 dark:text-gray-500 mt-4">Supported formats: .xlsx, .xls, .csv</p>
            </>
          )}
        </div>

        {error && (
            <div className="absolute bottom-4 left-0 right-0 mx-auto w-max max-w-[90%] bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg text-sm border border-red-100 dark:border-red-900/50 animate-fade-in">
                {error}
            </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;