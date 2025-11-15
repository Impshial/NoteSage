import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Button } from './ui/button';
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ListOrdered,
  List as ListBullet,
  Underline as UnderlineIcon,
  Sparkles,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  className?: string;
  onAIPrompt?: (selectedText: string) => void;
  isGeneratingAI?: boolean;
}

export default function RichTextEditor({ 
  content, 
  onChange, 
  className, 
  onAIPrompt, 
  isGeneratingAI = false 
}: RichTextEditorProps) {
  const { toast } = useToast();
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          HTMLAttributes: {
            class: 'list-disc ml-4'
          }
        },
        orderedList: {
          HTMLAttributes: {
            class: 'list-decimal ml-4'
          }
        }
      }),
      Underline,
      TextAlign.configure({
        types: ['paragraph', 'heading'],
        alignments: ['left', 'center', 'right'],
      }),
    ],
    content: content || '<p></p><p></p>', // Initialize with multiple paragraphs
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) {
    return null;
  }

  const toggleBold = () => editor.chain().focus().toggleBold().run();
  const toggleItalic = () => editor.chain().focus().toggleItalic().run();
  const toggleUnderline = () => editor.chain().focus().toggleUnderline().run();
  const toggleBulletList = () => editor.chain().focus().toggleBulletList().run();
  const toggleOrderedList = () => editor.chain().focus().toggleOrderedList().run();
  const setTextAlignLeft = () => editor.chain().focus().setTextAlign('left').run();
  const setTextAlignCenter = () => editor.chain().focus().setTextAlign('center').run();
  const setTextAlignRight = () => editor.chain().focus().setTextAlign('right').run();
  
  const handleAIPrompt = () => {
    if (!onAIPrompt) return;
    
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    
    if (!selectedText.trim()) {
      // No text selected
      toast({
        title: "No text selected",
        description: "Please select some text to use as a prompt for AI",
        variant: "destructive"
      });
      return;
    }
    
    onAIPrompt(selectedText);
  };

  return (
    <div className={cn("border-2 border-slate-300 dark:border-slate-500 rounded-md overflow-hidden shadow-sm", className)}>
      <div className="border-b border-slate-300 dark:border-slate-500 p-2 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex flex-wrap gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={toggleBold}
                className={cn(editor.isActive('bold') ? 'bg-slate-200 dark:bg-slate-700' : '')}
              >
                <BoldIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Bold</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon" 
                type="button"
                onClick={toggleItalic}
                className={cn(editor.isActive('italic') ? 'bg-slate-200 dark:bg-slate-700' : '')}
              >
                <ItalicIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Italic</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={toggleUnderline}
                className={cn(editor.isActive('underline') ? 'bg-slate-200 dark:bg-slate-700' : '')}
              >
                <UnderlineIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Underline</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1" />
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={toggleBulletList}
                className={cn(editor.isActive('bulletList') ? 'bg-slate-200 dark:bg-slate-700' : '')}
              >
                <ListBullet className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Bullet List</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={toggleOrderedList}
                className={cn(editor.isActive('orderedList') ? 'bg-slate-200 dark:bg-slate-700' : '')}
              >
                <ListOrdered className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Numbered List</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1" />
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={setTextAlignLeft}
                className={cn(
                  editor.isActive({ textAlign: 'left' }) ? 'bg-slate-200 dark:bg-slate-700' : ''
                )}
              >
                <AlignLeft className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Align Left</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={setTextAlignCenter}
                className={cn(
                  editor.isActive({ textAlign: 'center' }) ? 'bg-slate-200 dark:bg-slate-700' : ''
                )}
              >
                <AlignCenter className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Align Center</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={setTextAlignRight}
                className={cn(
                  editor.isActive({ textAlign: 'right' }) ? 'bg-slate-200 dark:bg-slate-700' : ''
                )}
              >
                <AlignRight className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Align Right</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {onAIPrompt && (
          <>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1" />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isGeneratingAI ? "outline" : "ghost"}
                    size="sm"
                    type="button"
                    onClick={handleAIPrompt}
                    className={cn(
                      "ml-1 flex items-center gap-1 text-xs font-medium transition-all duration-200",
                      isGeneratingAI && "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-700"
                    )}
                    disabled={isGeneratingAI}
                  >
                    {isGeneratingAI ? (
                      <>
                        <Loader2 className="h-4 w-4 text-amber-500 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span>AI Prompt</span>
                      </>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Generate AI content from selected text</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        )}
      </div>
      <div className="bg-white dark:bg-slate-800 w-full h-full">
        <EditorContent 
          editor={editor} 
          className="prose dark:prose-invert max-w-none w-full p-5 min-h-[250px] focus:outline-none text-slate-800 dark:text-slate-200"
        />
      </div>
    </div>
  );
}