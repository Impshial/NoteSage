import { format } from "date-fns";
import { NoteWithFiles } from "@shared/schema";
import { Pen, Trash2, FileText, FileImage, File, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NoteColor, getBackgroundColorClass, getTextColorForBackground } from "./ColorSelector";

interface NoteCardProps {
  note: NoteWithFiles;
  onEdit: (id: number, e: React.MouseEvent<Element, MouseEvent>) => void;
  onDelete: (id: number, e: React.MouseEvent<Element, MouseEvent>) => void;
}

const NoteCard = ({ note, onEdit, onDelete }: NoteCardProps) => {
  const [, navigate] = useLocation();

  const handleCardClick = () => {
    navigate(`/notes/${note.id}`);
  };

  // Count file types for summary
  const imageCount = note.files.filter(file => file.isImage).length;
  const otherFilesCount = note.files.length - imageCount;
  
  // Count AI prompts
  const aiPromptsCount = note.aiPrompts?.length || 0;

  // Determine card color classes based on note color
  const noteColor = (note.color || 'default') as NoteColor;
  const bgColorClass = getBackgroundColorClass(noteColor);
  const textColorClass = getTextColorForBackground(noteColor);

  return (
    <div 
      className={`${bgColorClass} rounded-lg shadow-sm border border-slate-300 dark:border-slate-700 flex flex-col cursor-pointer hover:shadow-md hover:border-primary transition-all duration-150`}
      onClick={handleCardClick}
    >
      <div className="p-4 pb-2 flex items-start justify-between border-b border-slate-100 dark:border-slate-700">
        <h3 className={`font-semibold text-lg line-clamp-1 ${textColorClass}`}>{note.title}</h3>
        <div className="flex space-x-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className={`p-1.5 ${textColorClass} hover:text-primary dark:hover:text-primary rounded z-10`}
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
                  className={`p-1.5 ${textColorClass} hover:text-red-500 rounded z-10`}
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
      <div className="p-4 flex-1">
        <div 
          className={`text-sm mb-3 prose prose-sm max-w-none line-clamp-3 ${textColorClass}`}
          dangerouslySetInnerHTML={{ __html: note.body }}
        />
        
        {(note.files.length > 0 || aiPromptsCount > 0) && (
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {/* Show file count by type */}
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
      <div className={`p-3 text-xs border-t border-slate-100 dark:border-slate-700 ${textColorClass}`}>
        Last updated: {format(new Date(note.updatedAt), 'PPP')}
      </div>
    </div>
  );
};

export default NoteCard;
