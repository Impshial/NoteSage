import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { CloudUpload } from 'lucide-react';

interface FileUploadProps {
  onFilesAdded: (files: File[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesAdded }) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesAdded(acceptedFiles);
  }, [onFilesAdded]);

  const { getRootProps, getInputProps, isDragReject } = useDropzone({ 
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false)
  });

  const dragClass = isDragActive ? 'border-primary dark:border-primary bg-primary/5 dark:bg-primary/10' : '';
  const rejectClass = isDragReject ? 'border-red-500 dark:border-red-500' : '';

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Attachments</label>
      <div 
        {...getRootProps()} 
        className={`file-upload-area flex flex-col items-center justify-center p-6 cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg transition-all ${dragClass} ${rejectClass}`}
      >
        <CloudUpload className="h-8 w-8 mb-2 text-slate-400" />
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Drag and drop files here, or</p>
        <button type="button" className="text-primary dark:text-primary text-sm font-medium focus:outline-none">
          browse files
        </button>
        <input {...getInputProps()} />
      </div>
    </div>
  );
};

export default FileUpload;
