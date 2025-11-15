import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import NotesList from "@/components/NotesList";
import { useToast } from "@/hooks/use-toast";
import { NoteWithFiles } from "@shared/schema";
import { NoteColor } from "@/components/ColorSelector";

const MyNotes = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [colorFilter, setColorFilter] = useState<NoteColor | "all">("all");

  // Fetch notes or search notes based on query
  const { data: allNotes = [], isLoading } = useQuery<NoteWithFiles[]>({
    queryKey: [searchQuery ? `/api/notes/search?q=${searchQuery}` : '/api/notes'],
    staleTime: 1000 * 60, // 1 minute
  });
  
  // Filter notes by color
  const notes = useMemo(() => {
    if (colorFilter === "all") {
      return allNotes;
    }
    
    return allNotes.filter(note => {
      const noteColor = note.color || "default";
      return noteColor === colorFilter;
    });
  }, [allNotes, colorFilter]);

  // Delete note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/notes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({
        title: "Success",
        description: "Note deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete note: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    },
  });

  // Remove file mutation
  const removeFileMutation = useMutation({
    mutationFn: async (fileId: number) => {
      await apiRequest('DELETE', `/api/files/${fileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({
        title: "Success",
        description: "File removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to remove file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  });

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleDeleteNote = (id: number) => {
    deleteNoteMutation.mutate(id);
  };

  const handleRemoveFile = (fileId: number) => {
    removeFileMutation.mutate(fileId);
  };
  
  const handleColorFilterChange = (color: NoteColor | "all") => {
    setColorFilter(color);
  };

  return (
    <NotesList
      notes={notes}
      isLoading={isLoading}
      onSearchChange={handleSearchChange}
      onDeleteNote={handleDeleteNote}
      onRemoveFile={handleRemoveFile}
      colorFilter={colorFilter}
      onColorFilterChange={handleColorFilterChange}
    />
  );
};

export default MyNotes;
