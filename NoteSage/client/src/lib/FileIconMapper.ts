import {
  FileText,
  FileImage,
  FileType2,
  FileArchive,
  FileCode,
  File,
  FileAudio,
  FileVideo,
  FileSpreadsheet,
  type LucideIcon
} from "lucide-react";

export interface FileTypeInfo {
  icon: LucideIcon;
  colorClass: string;
  bgColorClass: string;
}

export const getFileTypeInfo = (fileType: string, filename: string): FileTypeInfo => {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  
  // Images
  if (fileType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp'].includes(extension)) {
    return {
      icon: FileImage,
      colorClass: 'text-blue-500',
      bgColorClass: 'bg-blue-100 dark:bg-blue-900/20'
    };
  }
  
  // PDFs
  if (fileType === 'application/pdf' || extension === 'pdf') {
    return {
      icon: FileType2,
      colorClass: 'text-red-500',
      bgColorClass: 'bg-red-100 dark:bg-red-900/20'
    };
  }
  
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) {
    return {
      icon: FileArchive,
      colorClass: 'text-yellow-600',
      bgColorClass: 'bg-yellow-100 dark:bg-yellow-900/20'
    };
  }
  
  // Code files
  if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'java', 'py', 'c', 'cpp', 'php', 'rb'].includes(extension)) {
    return {
      icon: FileCode,
      colorClass: 'text-emerald-600',
      bgColorClass: 'bg-emerald-100 dark:bg-emerald-900/20'
    };
  }

  // Audio files
  if (fileType.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'flac'].includes(extension)) {
    return {
      icon: FileAudio,
      colorClass: 'text-purple-500',
      bgColorClass: 'bg-purple-100 dark:bg-purple-900/20'
    };
  }

  // Video files
  if (fileType.startsWith('video/') || ['mp4', 'avi', 'mov', 'wmv', 'webm'].includes(extension)) {
    return {
      icon: FileVideo,
      colorClass: 'text-pink-500',
      bgColorClass: 'bg-pink-100 dark:bg-pink-900/20'
    };
  }

  // Spreadsheets
  if (['xls', 'xlsx', 'csv'].includes(extension)) {
    return {
      icon: FileSpreadsheet,
      colorClass: 'text-green-600',
      bgColorClass: 'bg-green-100 dark:bg-green-900/20'
    };
  }
  
  // Text files
  if (['txt', 'doc', 'docx', 'rtf', 'odt'].includes(extension)) {
    return {
      icon: FileText,
      colorClass: 'text-blue-600',
      bgColorClass: 'bg-blue-100 dark:bg-blue-900/20'
    };
  }
  
  // Default for unknown file types
  return {
    icon: File,
    colorClass: 'text-gray-600 dark:text-gray-400',
    bgColorClass: 'bg-gray-100 dark:bg-gray-800'
  };
};
