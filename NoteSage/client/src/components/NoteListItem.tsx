import { format } from "date-fns";
import { NoteWithFiles } from "@shared/schema";
import { Pen, Trash2, FileImage, FileText, File, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NoteColor, getBackgroundColorClass, getTextColorForBackground } from "./ColorSelector";

interface NoteListItemProps {
  note: NoteWithFiles;
  onEdit: (id: number, e: React.MouseEvent<Element, MouseEvent>) => void;
  onDelete: (id: number, e: React.MouseEvent<Element, MouseEvent>) => void;
}

const NoteListItem = ({ note, onEdit, onDelete }: NoteListItemProps) => {
  const [, navigate] = useLocation();

  // Count file types for summary
  const imageCount = note.files.filter(file => file.isImage).length;
  const otherFilesCount = note.files.length - imageCount;
  
  // Count AI prompts
  const aiPromptsCount = note.aiPrompts?.length || 0;

  // Extract plain text from HTML content for preview
  const getPlainTextFromHtml = (html: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const handleClick = () => {
    navigate(`/notes/${note.id}`);
  };

  // Determine item color classes based on note color
  const noteColor = (note.color || 'default') as NoteColor;
  const bgColorClass = getBackgroundColorClass(noteColor);
  const textColorClass = getTextColorForBackground(noteColor);

  return (
    <div 
      className={`${bgColorClass} rounded-md shadow-sm border border-slate-300 dark:border-slate-700 flex items-center p-3 cursor-pointer hover:shadow-md hover:border-primary transition-all duration-150`}
      onClick={handleClick}
    >
      <div className="flex-grow mr-4">
        <h3 className={`font-medium text-base ${textColorClass}`}>{note.title}</h3>
        <p className={`text-sm line-clamp-1 ${textColorClass}`}>
          {getPlainTextFromHtml(note.body)}
        </p>
        
        {(note.files.length > 0 || aiPromptsCount > 0) && (
          <div className="flex items-center mt-1 space-x-1">
            {/* File type indicators */}
            {imageCount > 0 && (
              <div className={`inline-flex items-center text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 ${textColorClass}`}>
                <FileImage className={`h-3 w-3 mr-1 ${textColorClass}`} />
                <span>{imageCount} {imageCount === 1 ? 'image' : 'images'}</span>
              </div>
            )}
            
            {otherFilesCount > 0 && (
              <div className={`inline-flex items-center text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 ${textColorClass}`}>
                <FileText className={`h-3 w-3 mr-1 ${textColorClass}`} />
                <span>{otherFilesCount} {otherFilesCount === 1 ? 'file' : 'files'}</span>
              </div>
            )}
            
            {aiPromptsCount > 0 && (
              <div className={`inline-flex items-center text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 ${textColorClass}`}>
                <Sparkles className={`h-3 w-3 mr-1 ${textColorClass}`} />
                <span>{aiPromptsCount} {aiPromptsCount === 1 ? 'AI prompt' : 'AI prompts'}</span>
              </div>
            )}
            
            {/* Preview of first 3 file thumbnails or icons */}
            <div className="flex -space-x-1 ml-1">
              {note.files.slice(0, 3).map(file => (
                <div key={file.id} className="w-6 h-6 rounded-full border border-white dark:border-slate-700 overflow-hidden bg-slate-200 dark:bg-slate-600 flex items-center justify-center">
                  {file.isImage ? (
                    <div 
                      className="w-full h-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${file.data})` }}
                    />
                  ) : (
                    <File className={`h-3 w-3 ${textColorClass}`} />
                  )}
                </div>
              ))}
              
              {note.files.length > 3 && (
                <div className={`inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 ${textColorClass} text-xs border border-white dark:border-slate-700`}>
                  +{note.files.length - 3}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="flex space-x-2 items-center">
        <span className={`text-xs ${textColorClass}`}>
          {format(new Date(note.updatedAt), 'PPP')}
        </span>
        <div className="flex">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className={`p-1.5 ${textColorClass} hover:text-primary dark:hover:text-primary z-10`} 
                  onClick={(e) => onEdit(note.id, e)}
                  aria-label="Edit note"
                >
                  <Pen className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Edit note</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className={`p-1.5 ${textColorClass} hover:text-red-500 z-10`} 
                  onClick={(e) => onDelete(note.id, e)}
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete note</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
};

export default NoteListItem;
