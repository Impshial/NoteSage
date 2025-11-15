import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertNoteSchema, insertFileSchema, insertAiPromptSchema } from "@shared/schema";
import { generateAIResponse } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all notes
  app.get("/api/notes", async (req: Request, res: Response) => {
    try {
      const notes = await storage.getNotes();
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  // Search notes
  app.get("/api/notes/search", async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string || "";
      const notes = await storage.searchNotes(query);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to search notes" });
    }
  });

  // Get a specific note by ID
  app.get("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid note ID" });
      }

      const note = await storage.getNoteById(id);
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }

      res.json(note);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch note" });
    }
  });

  // Create a new note
  app.post("/api/notes", async (req: Request, res: Response) => {
    try {
      const validatedData = insertNoteSchema.parse(req.body);
      const newNote = await storage.createNote(validatedData);
      res.status(201).json(newNote);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid note data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create note" });
    }
  });

  // Update an existing note
  app.put("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      console.log("PUT /api/notes/:id - Update note request received", { 
        params: req.params, 
        body: req.body 
      });
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        console.log("Invalid note ID:", req.params.id);
        return res.status(400).json({ message: "Invalid note ID" });
      }

      try {
        const validatedData = insertNoteSchema.partial().parse(req.body);
        console.log("Validated data:", validatedData);
        
        const updatedNote = await storage.updateNote(id, validatedData);
        console.log("Update result:", updatedNote ? "Success" : "Note not found");
        
        if (!updatedNote) {
          return res.status(404).json({ message: "Note not found" });
        }
        
        console.log("Sending updated note back to client");
        res.json(updatedNote);
      } catch (validationError) {
        console.error("Validation error:", validationError);
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({ message: "Invalid note data", errors: validationError.errors });
        }
        throw validationError; // Re-throw if it's not a validation error
      }
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(500).json({ message: "Failed to update note", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Delete a note
  app.delete("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid note ID" });
      }

      const deleted = await storage.deleteNote(id);
      if (!deleted) {
        return res.status(404).json({ message: "Note not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  // Add a file to a note
  app.post("/api/files", async (req: Request, res: Response) => {
    try {
      const validatedData = insertFileSchema.parse(req.body);
      const newFile = await storage.addFileToNote(validatedData);
      res.status(201).json(newFile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid file data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add file" });
    }
  });

  // Delete a file
  app.delete("/api/files/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid file ID" });
      }

      const deleted = await storage.deleteFile(id);
      if (!deleted) {
        return res.status(404).json({ message: "File not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete file" });
    }
  });

  // Generate AI response for a prompt
  app.post("/api/ai/generate", async (req: Request, res: Response) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({ message: "Invalid prompt" });
      }

      const response = await generateAIResponse(prompt);
      res.json({ response });
    } catch (error: any) {
      res.status(500).json({ 
        message: "Failed to generate AI response", 
        error: error.message || "Unknown error" 
      });
    }
  });

  // Add an AI prompt response to a note
  app.post("/api/ai-prompts", async (req: Request, res: Response) => {
    try {
      const validatedData = insertAiPromptSchema.parse(req.body);
      const newAiPrompt = await storage.addAiPromptToNote(validatedData);
      res.status(201).json(newAiPrompt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid AI prompt data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add AI prompt" });
    }
  });

  // Delete an AI prompt
  app.delete("/api/ai-prompts/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid AI prompt ID" });
      }

      const deleted = await storage.deleteAiPrompt(id);
      if (!deleted) {
        return res.status(404).json({ message: "AI prompt not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete AI prompt" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
