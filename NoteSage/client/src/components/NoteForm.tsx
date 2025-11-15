import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertNoteSchema, insertAiPromptSchema, InsertAiPrompt } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import FileUpload from "@/components/FileUpload";
import FilePreview from "@/components/FilePreview";
import { File as FileType, NoteWithFiles, AiPrompt } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import ImageModal from "@/components/ImageModal";
import RichTextEditor from "@/components/RichTextEditor";
import AIPromptSection from "@/components/AIPromptSection";
import { apiRequest } from "@/lib/queryClient";
import ColorSelector, { NoteColor } from "../components/ColorSelector";

interface NoteFormProps {
  note?: NoteWithFiles;
  onSubmit: (data: z.infer<typeof formSchema>, files: { new: File[], existing: number[] }) => Promise<NoteWithFiles | undefined>;
  onCancel: () => void;
  isPending: boolean;
  onRemoveFile?: (fileId: number) => Promise<void>;
}

// Extend the insert schema with form validation
const formSchema = insertNoteSchema.extend({
  title: z.string().min(1, "Title is required"),
  body: z.string().min(1, "Content is required"),
  color: z.string().optional(),
});

const NoteForm = ({ note, onSubmit, onCancel, isPending, onRemoveFile }: NoteFormProps) => {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [existingFiles, setExistingFiles] = useState<FileType[]>(note?.files || []);
  const [removedFileIds, setRemovedFileIds] = useState<number[]>([]);
  const [selectedImageFile, setSelectedImageFile] = useState<FileType | null>(null);
  const [aiPrompts, setAiPrompts] = useState<AiPrompt[]>(note?.aiPrompts || []);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const isNewNote = !note;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: note?.title || "",
      body: note?.body || "",
      color: note?.color || "default",
    },
  });

  const handleFilesAdded = (newFiles: File[]) => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  };

  const handleRemoveNewFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  const handleRemoveExistingFile = async (fileId: number) => {
    if (onRemoveFile) {
      try {
        await onRemoveFile(fileId);
        setExistingFiles(prev => prev.filter(file => file.id !== fileId));
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to remove file",
          variant: "destructive",
        });
      }
    }
  };

  const handleFormSubmit = async (data: z.infer<typeof formSchema>) => {
    console.log("Form submitted with data:", data);
    try {
      const existingFileIds = existingFiles.map(file => file.id).filter(id => !removedFileIds.includes(id));
      console.log("Existing file IDs:", existingFileIds);
      console.log("New files:", files.length);
      
      // Pass temporary AI prompts data to parent component for saving
      console.log("Calling onSubmit function...");
      const result = await onSubmit(data, { new: files, existing: existingFileIds });
      console.log("onSubmit result:", result);
      
      // If this was a new note and we have temporary AI prompts, save them now
      if (isNewNote && aiPrompts.length > 0 && result) {
        console.log("Saving temporary AI prompts for new note:", aiPrompts.length);
        try {
          // We need to clear the existing temporary prompts before saving the real ones
          const currentPrompts = [...aiPrompts];
          setAiPrompts([]);
          
          // For each prompt, save it to the database with the new note ID
          for (const prompt of currentPrompts) {
            console.log("Saving AI prompt:", prompt);
            const aiPromptData: InsertAiPrompt = {
              noteId: result.id,
              prompt: prompt.prompt,
              response: prompt.response,
            };
            
            const savePromptResponse = await apiRequest(
              "POST",
              "/api/ai-prompts",
              aiPromptData
            );
            
            if (savePromptResponse.ok) {
              const savedPrompt: AiPrompt = await savePromptResponse.json();
              setAiPrompts(prevPrompts => [...prevPrompts, savedPrompt]);
            }
          }
        } catch (aiError) {
          console.error("Error saving AI prompts:", aiError);
          toast({
            title: "Warning",
            description: "Note saved but some AI prompts could not be saved",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save note",
        variant: "destructive",
      });
    }
  };

  const openImagePreview = (file: FileType) => {
    setSelectedImageFile(file);
  };
  
  const handleAIPrompt = async (prompt: string) => {
    try {
      setIsGeneratingAI(true);
      
      // Step 1: Generate AI response
      const aiResponse = await apiRequest(
        "POST",
        "/api/ai/generate",
        { prompt }
      );
      
      if (!aiResponse.ok) {
        throw new Error("Failed to generate AI response");
      }
      
      const aiResponseData = await aiResponse.json();
      
      if (note?.id) {
        // Step 2: Save the prompt and response to the database if we have an existing note
        const aiPromptData: InsertAiPrompt = {
          noteId: note.id,
          prompt: prompt,
          response: aiResponseData.response,
        };
        
        const savePromptResponse = await apiRequest(
          "POST",
          "/api/ai-prompts",
          aiPromptData
        );
        
        if (!savePromptResponse.ok) {
          throw new Error("Failed to save AI prompt");
        }
        
        const savedPrompt: AiPrompt = await savePromptResponse.json();
        setAiPrompts(prevPrompts => [...prevPrompts, savedPrompt]);
        
        toast({
          title: "AI Response Generated",
          description: "AI response has been generated and saved",
        });
      } else {
        // For new notes, just show the AI response but don't save it yet
        // Create a temporary prompt object to display
        const tempPrompt = {
          id: Date.now(), // temporary ID
          noteId: -1, // placeholder
          prompt: prompt,
          response: aiResponseData.response,
          createdAt: new Date(),
        } as AiPrompt;
        
        setAiPrompts(prevPrompts => [...prevPrompts, tempPrompt]);
        
        toast({
          title: "AI Response Generated",
          description: "AI response generated. Save the note to permanently store it.",
        });
      }
    } catch (error) {
      console.error("AI generation error:", error);
      toast({
        title: "Error",
        description: "Failed to generate AI response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingAI(false);
    }
  };
  
  const handleDeleteAIPrompt = async (id: number) => {
    try {
      const response = await apiRequest(
        "DELETE",
        `/api/ai-prompts/${id}`
      );
      
      if (!response.ok) {
        throw new Error("Failed to delete AI prompt");
      }
      
      setAiPrompts(prevPrompts => prevPrompts.filter(prompt => prompt.id !== id));
      
      toast({
        title: "Success",
        description: "AI prompt has been deleted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete AI prompt",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleFormSubmit)}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">{isNewNote ? "Create New Note" : "Edit Note"}</h2>
            <div className="flex items-center space-x-3">
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem className="mb-0">
                    <FormControl>
                      <ColorSelector 
                        value={field.value as NoteColor} 
                        onChange={(value) => {
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                variant="outline"
                onClick={() => {
                  // Discard any unsaved AI prompts for new notes - they won't be saved
                  if (isNewNote) {
                    setAiPrompts([]);
                  }
                  onCancel();
                }}
                disabled={isPending}
                type="button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
              >
                {isPending ? "Saving..." : "Save Note"}
              </Button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6 space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium">Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter note title"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="block text-sm font-medium">Content</FormLabel>
                    <FormControl>
                      <RichTextEditor
                        content={field.value}
                        onChange={field.onChange}
                        className="min-h-[250px] w-full"
                        onAIPrompt={handleAIPrompt}
                        isGeneratingAI={isGeneratingAI}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            
            {aiPrompts.length > 0 && (
              <AIPromptSection 
                aiPrompts={aiPrompts}
                onDelete={handleDeleteAIPrompt}
              />
            )}
            
            <FileUpload onFilesAdded={handleFilesAdded} />

            {(existingFiles.length > 0 || files.length > 0) && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Attached Files</h3>
                
                <div className="space-y-2">
                  {/* Existing files */}
                  {existingFiles.map(file => (
                    <FilePreview
                      key={file.id}
                      file={file}
                      onRemove={handleRemoveExistingFile}
                      onImageClick={() => openImagePreview(file)}
                      showDownload={true}
                    />
                  ))}
                  
                  {/* New files */}
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between rounded-md bg-slate-50 dark:bg-gray-700 p-2">
                      <div className="flex items-center space-x-2">
                        {file.type.startsWith('image/') ? (
                          <div className="w-10 h-10 bg-cover bg-center rounded">
                            <img 
                              src={URL.createObjectURL(file)} 
                              alt={file.name} 
                              className="w-10 h-10 object-cover rounded"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 flex items-center justify-center rounded bg-blue-100 dark:bg-blue-900/20">
                            <div className="text-blue-500 text-sm">{file.name.split('.').pop()?.toUpperCase()}</div>
                          </div>
                        )}
                        <span className="text-sm truncate">{file.name}</span>
                      </div>
                      <button
                        className="text-slate-500 hover:text-red-500 p-1"
                        aria-label="Remove file"
                        onClick={() => handleRemoveNewFile(index)}
                        type="button"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </form>
      </Form>

      <ImageModal
        file={selectedImageFile}
        isOpen={selectedImageFile !== null}
        onClose={() => setSelectedImageFile(null)}
      />
    </div>
  );
};

export default NoteForm;