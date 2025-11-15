import { useState } from "react";
import { NoteWithFiles } from "@shared/schema";
import NoteCard from "@/components/NoteCard";
import NoteListItem from "@/components/NoteListItem";
import { LayoutGrid, List, Plus, Search } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DeleteConfirmation from "@/components/DeleteConfirmation";
import { NoteColor, COLOR_MAP } from "@/components/ColorSelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NotesListProps {
  notes: NoteWithFiles[];
  isLoading: boolean;
  onSearchChange: (query: string) => void;
  onDeleteNote: (id: number) => void;
  onRemoveFile: (fileId: number) => void;
  colorFilter?: NoteColor | "all";
  onColorFilterChange?: (color: NoteColor | "all") => void;
}

const NotesList = ({
  notes,
  isLoading,
  onSearchChange,
  onDeleteNote,
  onRemoveFile,
  colorFilter = "all",
  onColorFilterChange
}: NotesListProps) => {
  const [viewType, setViewType] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);
  const [, navigate] = useLocation();
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearchChange(query);
  };

  const handleDeleteClick = (id: number, e: React.MouseEvent<Element, MouseEvent>) => {
    e.stopPropagation(); // Prevent card click event
    setNoteToDelete(id);
  };

  const handleEditClick = (id: number, e: React.MouseEvent<Element, MouseEvent>) => {
    e.stopPropagation(); // Prevent card click event
    navigate(`/edit/${id}`);
  };

  const handleConfirmDelete = () => {
    if (noteToDelete !== null) {
      onDeleteNote(noteToDelete);
      setNoteToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
        <h2 className="text-2xl font-bold">My Notes</h2>
        <div className="flex w-full sm:w-auto space-x-2 sm:space-x-4 items-center">
          <div className="flex-none w-36">
            <Select 
              value={colorFilter} 
              onValueChange={(value) => onColorFilterChange?.(value as NoteColor | "all")}
            >
              <SelectTrigger id="color-filter" className="w-full">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {Object.entries(COLOR_MAP).map(([colorKey, colorInfo]) => (
                  <SelectItem key={colorKey} value={colorKey}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-sm border border-slate-300 dark:border-slate-600 ${colorInfo.bg}`}></div>
                      <span>{colorInfo.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="relative flex-1 sm:flex-none">
            <Input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          </div>
          <div className="flex items-center bg-slate-200 dark:bg-gray-700 rounded-lg p-1">
            <button
              className={`py-1 px-3 rounded-md ${
                viewType === "grid" ? "bg-white dark:bg-gray-800 shadow-sm" : ""
              }`}
              onClick={() => setViewType("grid")}
              aria-label="Card view"
            >
              <LayoutGrid className={`h-4 w-4 ${viewType === "grid" ? "text-primary dark:text-primary" : "text-slate-500 dark:text-slate-400"}`} />
            </button>
            <button
              className={`py-1 px-3 rounded-md ${
                viewType === "list" ? "bg-white dark:bg-gray-800 shadow-sm" : ""
              }`}
              onClick={() => setViewType("list")}
              aria-label="List view"
            >
              <List className={`h-4 w-4 ${viewType === "list" ? "text-primary dark:text-primary" : "text-slate-500 dark:text-slate-400"}`} />
            </button>
          </div>
          <Button asChild>
            <Link href="/create">
              <Plus className="h-4 w-4 mr-2" />
              Add Note
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">Loading notes...</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          {searchQuery ? "No notes found matching your search." : "No notes yet. Create your first note!"}
        </div>
      ) : viewType === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map(note => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map(note => (
            <NoteListItem
              key={note.id}
              note={note}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      <DeleteConfirmation
        isOpen={noteToDelete !== null}
        onClose={() => setNoteToDelete(null)}
        onConfirm={handleConfirmDelete}
        itemName="note"
      />
    </div>
  );
};

export default NotesList;
