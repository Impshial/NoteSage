import { useState } from 'react';
import { AiPrompt } from '@shared/schema';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Clock, 
  XCircle, 
  Copy, 
  Check, 
  Trash2,
  Loader2
} from "lucide-react";
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AIPromptSectionProps {
  aiPrompts: AiPrompt[] | undefined;
  onDelete?: (id: number) => Promise<void>;
  readOnly?: boolean;
}

const AIPromptSection = ({ aiPrompts, onDelete, readOnly = false }: AIPromptSectionProps) => {
  const { toast } = useToast();
  const [activePromptId, setActivePromptId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [isCopying, setIsCopying] = useState<number | null>(null);

  if (!aiPrompts || aiPrompts.length === 0) {
    return null;
  }

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDelete) return;
    
    try {
      setIsDeleting(id);
      await onDelete(id);
      toast({
        title: "Deleted",
        description: "AI prompt has been deleted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete AI prompt",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCopy = async (text: string, id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsCopying(id);
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied",
        description: "AI response copied to clipboard",
      });
      // Keep the check icon visible for a moment
      setTimeout(() => {
        setIsCopying(null);
      }, 1500);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
      setIsCopying(null);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">AI Details</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {aiPrompts.map((prompt) => (
          <Card key={prompt.id} className="p-4 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="text-sm font-medium mb-1 pr-16 line-clamp-1">{prompt.prompt}</div>
                <div className="flex items-center space-x-1 text-xs text-gray-500 mb-2">
                  <Clock className="h-3 w-3" />
                  <span>{format(new Date(prompt.createdAt), 'MMM d, yyyy - h:mm a')}</span>
                </div>
                
                <div className="text-xs line-clamp-3 text-gray-600 dark:text-gray-400 mb-2">
                  {prompt.response}
                </div>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs"
                      onClick={() => setActivePromptId(prompt.id)}
                    >
                      View Full Response
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-lg">AI Response</DialogTitle>
                      <DialogDescription>
                        Generated on {format(new Date(prompt.createdAt), 'MMMM d, yyyy - h:mm a')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium">Prompt</h4>
                        <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-800 text-sm">
                          {prompt.prompt}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-medium">Response</h4>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={(e) => handleCopy(prompt.response, prompt.id, e)}
                                >
                                  {isCopying === prompt.id ? (
                                    <>
                                      <Check className="h-3 w-3 mr-1" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3 mr-1" />
                                      Copy
                                    </>
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Copy response to clipboard</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-800 text-sm whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                          {prompt.response}
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Action buttons in top right */}
              <div className="absolute top-2 right-2 flex space-x-1">
                {/* Copy button */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="p-1 h-7 w-7 text-gray-400 hover:text-blue-500"
                        onClick={(e) => handleCopy(prompt.response, prompt.id, e)}
                        disabled={isCopying === prompt.id}
                      >
                        {isCopying === prompt.id ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                
                {/* Delete button */}
                {!readOnly && onDelete && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="p-1 h-7 w-7 text-gray-400 hover:text-red-500"
                          onClick={(e) => handleDelete(prompt.id, e)}
                          disabled={isDeleting === prompt.id}
                        >
                          {isDeleting === prompt.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete prompt</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AIPromptSection;