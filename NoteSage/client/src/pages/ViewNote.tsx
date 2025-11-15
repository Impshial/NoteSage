import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { NoteWithFiles } from "@shared/schema";
import { ArrowLeft, Pen, Trash2 } from "lucide-react";
import FilePreview from "@/components/FilePreview";
import ImageModal from "@/components/ImageModal";
import AIPromptSection from "@/components/AIPromptSection";
import { useState } from "react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { NoteColor, getBackgroundColorClass, getTextColorForBackground } from "@/components/ColorSelector";

const ViewNote = () => {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedImageFile, setSelectedImageFile] = useState<NoteWithFiles["files"][0] | null>(null);

  const { data: note, isLoading } = useQuery<NoteWithFiles>({
    queryKey: [`/api/notes/${id}`],
    enabled: !!id,
  });

  const handleEditClick = () => {
    navigate(`/edit/${id}`);
  };

  const handleDeleteClick = async () => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
      await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      queryClient.invalidateQueries({ queryKey: [`/api/notes/${id}`] });
      navigate('/');
      toast({
        title: "Note deleted",
        description: "The note has been successfully deleted.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete the note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBackClick = () => {
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
        <h2 className="text-xl font-medium">Loading note...</h2>
      </div>
    );
  }
  
  if (!note || !note.files) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Note not found</h2>
        <Button onClick={handleBackClick}>Go back to notes</Button>
      </div>
    );
  }

  // No need for color classes on the view page - using default styling

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <div className="mb-6 flex justify-between items-center">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleBackClick}
          className="flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Notes
        </Button>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleEditClick}
            className="flex items-center gap-1"
          >
            <Pen className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleDeleteClick}
            className="flex items-center gap-1 text-red-500 hover:text-red-600 border-red-200 hover:border-red-300 dark:text-red-400 dark:hover:text-red-300 dark:border-red-900 dark:hover:border-red-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{note.title}</h1>
          <p className="text-sm mt-2 text-slate-600 dark:text-slate-400">
            Last updated: {note.updatedAt ? format(new Date(note.updatedAt), 'PPP p') : 'N/A'}
          </p>
        </div>
        
        <div className="p-6">
          <div 
            className="prose prose-sm max-w-none mb-8 text-slate-800 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: note.body }}
          />
          
          {note.aiPrompts && note.aiPrompts.length > 0 && (
            <div className="mt-8 border-t border-slate-200 dark:border-slate-700 pt-4">
              <AIPromptSection 
                aiPrompts={note.aiPrompts}
                readOnly={true}
              />
            </div>
          )}
          
          {note.files.length > 0 && (
            <div className="mt-8 border-t border-slate-200 dark:border-slate-700 pt-4">
              <h2 className="text-lg font-medium mb-3 text-slate-800 dark:text-slate-200">Attachments</h2>
              <div className="space-y-2">
                {note.files.map(file => (
                  <FilePreview
                    key={file.id}
                    file={file}
                    onRemove={() => {}} // Empty function since we don't allow removal in view mode
                    onImageClick={(file) => setSelectedImageFile(file)}
                    showDownload={true}
                    hideRemove={true}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ImageModal
        file={selectedImageFile}
        isOpen={selectedImageFile !== null}
        onClose={() => setSelectedImageFile(null)}
      />
    </div>
  );
};

export default ViewNote;