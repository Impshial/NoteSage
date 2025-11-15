import { useTheme } from "@/contexts/ThemeContext";
import { Sun, Moon, Feather } from "lucide-react";
import { Link } from "wouter";

const AppHeader = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Feather className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold text-primary dark:text-primary">
                  NoteForge
                </h1>
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Sun className="h-5 w-5 text-amber-500" />
              ) : (
                <Moon className="h-5 w-5 text-slate-300" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
