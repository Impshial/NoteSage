import { File as FileType } from "@shared/schema";
import { X, Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ImageModalProps {
  file: FileType | null;
  isOpen: boolean;
  onClose: () => void;
}

const ImageModal = ({ file, isOpen, onClose }: ImageModalProps) => {
  if (!file) return null;

  const handleDownload = () => {
    // Create a download link
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-full mx-4 bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
        <DialogHeader className="border-b border-slate-200 dark:border-slate-700 pb-2">
          <DialogTitle className="font-medium text-lg">{file.filename}</DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            View and download the full-size image
          </DialogDescription>
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </DialogHeader>
        <div className="p-4 flex items-center justify-center">
          <img
            src={file.data}
            className="max-h-[70vh] object-contain"
            alt={file.filename}
          />
        </div>
        <div className="px-4 pb-4 flex justify-end">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleDownload}
            className="flex items-center gap-1"
          >
            <Download className="h-3.5 w-3.5" />
            Download Image
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImageModal;
