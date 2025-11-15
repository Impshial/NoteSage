import { 
  notes, files, aiPrompts,
  type Note, type InsertNote, 
  type File, type InsertFile,
  type AiPrompt, type InsertAiPrompt,
  type NoteWithFiles
} from "@shared/schema";
import { db } from "./db";
import { and, eq, ilike, or, desc } from "drizzle-orm";

export interface IStorage {
  // Note operations
  getNotes(): Promise<NoteWithFiles[]>;
  getNoteById(id: number): Promise<NoteWithFiles | undefined>;
  searchNotes(query: string): Promise<NoteWithFiles[]>;
  createNote(note: InsertNote): Promise<NoteWithFiles>;
  updateNote(id: number, note: Partial<InsertNote>): Promise<NoteWithFiles | undefined>;
  deleteNote(id: number): Promise<boolean>;
  
  // File operations
  addFileToNote(file: InsertFile): Promise<File>;
  deleteFile(id: number): Promise<boolean>;
  
  // AI Prompt operations
  addAiPromptToNote(aiPrompt: InsertAiPrompt): Promise<AiPrompt>;
  deleteAiPrompt(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getNotes(): Promise<NoteWithFiles[]> {
    const allNotes = await db.select()
      .from(notes)
      .orderBy(desc(notes.updatedAt)); // Order by updatedAt in descending order (newest first)
    return Promise.all(allNotes.map(note => this.attachFilesToNote(note)));
  }

  async getNoteById(id: number): Promise<NoteWithFiles | undefined> {
    const [note] = await db.select().from(notes).where(eq(notes.id, id));
    if (!note) return undefined;
    
    return this.attachFilesToNote(note);
  }

  async searchNotes(query: string): Promise<NoteWithFiles[]> {
    const searchQuery = `%${query}%`;
    const matchingNotes = await db.select()
      .from(notes)
      .where(
        or(
          ilike(notes.title, searchQuery),
          ilike(notes.body, searchQuery)
        )
      )
      .orderBy(desc(notes.updatedAt)); // Order by updatedAt in descending order (newest first)
    
    return Promise.all(matchingNotes.map(note => this.attachFilesToNote(note)));
  }

  async createNote(noteData: InsertNote): Promise<NoteWithFiles> {
    const [note] = await db.insert(notes).values(noteData).returning();
    return this.attachFilesToNote(note);
  }

  async updateNote(id: number, noteData: Partial<InsertNote>): Promise<NoteWithFiles | undefined> {
    console.log("Storage: updateNote called with id:", id, "and data:", noteData);
    
    try {
      const [note] = await db
        .update(notes)
        .set({
          ...noteData,
          updatedAt: new Date(),
        })
        .where(eq(notes.id, id))
        .returning();
      
      console.log("Storage: update operation result:", note ? "Success" : "No note found");
      
      if (!note) return undefined;
      
      const noteWithFiles = await this.attachFilesToNote(note);
      console.log("Storage: returning note with attached files:", 
                  { id: noteWithFiles.id, fileCount: noteWithFiles.files.length });
      
      return noteWithFiles;
    } catch (error) {
      console.error("Storage: Error updating note:", error);
      throw error;
    }
  }

  async deleteNote(id: number): Promise<boolean> {
    // Files will be automatically deleted due to the cascade delete constraint
    const result = await db.delete(notes).where(eq(notes.id, id)).returning();
    return result.length > 0;
  }

  async addFileToNote(fileData: InsertFile): Promise<File> {
    const [file] = await db.insert(files).values(fileData).returning();
    return file;
  }

  async deleteFile(id: number): Promise<boolean> {
    const result = await db.delete(files).where(eq(files.id, id)).returning();
    return result.length > 0;
  }

  async addAiPromptToNote(aiPromptData: InsertAiPrompt): Promise<AiPrompt> {
    const [aiPrompt] = await db.insert(aiPrompts).values(aiPromptData).returning();
    return aiPrompt;
  }

  async deleteAiPrompt(id: number): Promise<boolean> {
    const result = await db.delete(aiPrompts).where(eq(aiPrompts.id, id)).returning();
    return result.length > 0;
  }

  private async attachFilesToNote(note: Note): Promise<NoteWithFiles> {
    const noteFiles = await db.select().from(files).where(eq(files.noteId, note.id));
    const noteAiPrompts = await db.select().from(aiPrompts).where(eq(aiPrompts.noteId, note.id));
    
    return {
      ...note,
      files: noteFiles,
      aiPrompts: noteAiPrompts,
    };
  }
}

export const storage = new DatabaseStorage();
