import { File as FileType } from "@shared/schema";
import { getFileTypeInfo } from "@/lib/FileIconMapper";
import { X, Download } from "lucide-react";

interface FilePreviewProps {
  file: FileType;
  onRemove: (fileId: number) => void;
  onImageClick?: (file: FileType) => void;
  showDownload?: boolean;
  hideRemove?: boolean;
}

const FilePreview = ({ 
  file, 
  onRemove, 
  onImageClick,
  showDownload = false,
  hideRemove = false 
}: FilePreviewProps) => {
  const { icon: FileIcon, colorClass, bgColorClass } = getFileTypeInfo(file.fileType, file.filename);
  
  const handleClick = () => {
    if (file.isImage && onImageClick) {
      onImageClick(file);
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering handleClick
    
    // Create a download link
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex items-center justify-between rounded-md bg-slate-50 dark:bg-gray-700 p-2">
      <div className="flex items-center space-x-2 overflow-hidden" onClick={handleClick}>
        {file.isImage ? (
          <div 
            className="w-10 h-10 bg-cover bg-center rounded cursor-pointer"
            style={{ backgroundImage: `url(${file.data})` }}
          />
        ) : (
          <div className={`w-10 h-10 flex items-center justify-center rounded ${bgColorClass}`}>
            <FileIcon className={`${colorClass}`} />
          </div>
        )}
        <span className="text-sm truncate">{file.filename}</span>
      </div>
      <div className="flex">
        {showDownload && (
          <button 
            className="text-slate-500 hover:text-blue-500 p-1 mr-1" 
            aria-label="Download file"
            onClick={handleDownload}
          >
            <Download size={16} />
          </button>
        )}
        {!hideRemove && (
          <button 
            className="text-slate-500 hover:text-red-500 p-1" 
            aria-label="Remove file"
            onClick={() => onRemove(file.id)}
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default FilePreview;
