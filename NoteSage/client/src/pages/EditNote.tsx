import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import NoteForm from "@/components/NoteForm";
import { useToast } from "@/hooks/use-toast";
import { NoteWithFiles, InsertNote } from "@shared/schema";

const EditNote = () => {
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const noteId = params?.id ? parseInt(params.id) : undefined;
  const isNewNote = !noteId;

  // Fetch note for editing
  const { data: note, isLoading } = useQuery<NoteWithFiles>({
    queryKey: [`/api/notes/${noteId || ''}`],
    enabled: !isNewNote && !!noteId,
  });

  // Create or update note mutation
  const noteMutation = useMutation({
    mutationFn: async (data: { note: InsertNote, files: File[] }) => {
      const { note: noteData, files } = data;
      
      console.log("Mutation called with data:", { noteData, filesCount: files.length });
      
      const method = isNewNote ? 'POST' : 'PUT';
      const endpoint = isNewNote ? '/api/notes' : `/api/notes/${noteId}`;
      
      console.log("Making request:", { method, endpoint });
      
      // Create or update the note
      const noteResponse = await apiRequest(method, endpoint, noteData);
      
      if (!noteResponse.ok) {
        const errorText = await noteResponse.text();
        console.error("Note save failed:", errorText);
        throw new Error(`Failed to save note: ${errorText}`);
      }
      
      const savedNote: NoteWithFiles = await noteResponse.json();
      console.log("Note saved successfully:", savedNote);
      
      // Upload files if any
      if (files.length > 0) {
        console.log("Uploading files:", files.length);
        const uploadPromises = files.map(async (file) => {
          // Convert file to base64
          const reader = new FileReader();
          const fileDataPromise = new Promise<string>((resolve) => {
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
          
          const fileData = await fileDataPromise;
          
          // Create file record
          const fileRecord = {
            noteId: savedNote.id,
            filename: file.name,
            fileType: file.type,
            fileSize: file.size,
            data: fileData,
            isImage: file.type.startsWith('image/') ? 1 : 0,
          };
          
          const fileResponse = await apiRequest('POST', '/api/files', fileRecord);
          if (!fileResponse.ok) {
            console.error("File upload failed:", await fileResponse.text());
          } else {
            console.log("File uploaded successfully:", file.name);
          }
        });
        
        await Promise.all(uploadPromises);
      }
      
      return savedNote;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      if (noteId) {
        queryClient.invalidateQueries({ queryKey: [`/api/notes/${noteId}`] });
      }
      
      toast({
        title: "Success",
        description: `Note ${isNewNote ? 'created' : 'updated'} successfully`,
      });
      
      setLocation('/');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to ${isNewNote ? 'create' : 'update'} note: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  });

  // Delete file mutation
  const removeFileMutation = useMutation({
    mutationFn: async (fileId: number) => {
      await apiRequest('DELETE', `/api/files/${fileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      if (noteId) {
        queryClient.invalidateQueries({ queryKey: [`/api/notes/${noteId}`] });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to remove file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (formData: InsertNote, files: { new: File[], existing: number[] }) => {
    const savedNote = await noteMutation.mutateAsync({ note: formData, files: files.new });
    return savedNote; // Return the saved note so NoteForm can process AI prompts
  };

  const handleCancel = () => {
    setLocation('/');
  };

  if (!isNewNote && isLoading) {
    return <div className="text-center py-8">Loading note...</div>;
  }

  return (
    <NoteForm
      note={note as NoteWithFiles | undefined}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      isPending={noteMutation.isPending}
      onRemoveFile={(fileId) => removeFileMutation.mutateAsync(fileId)}
    />
  );
};

export default EditNote;
