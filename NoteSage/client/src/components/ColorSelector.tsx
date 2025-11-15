import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type NoteColor = 'default' | 'black' | 'white' | 'gray' | 'blue' | 'green' | 'red' | 'orange' | 'purple' | 'yellow';

interface ColorSelectorProps {
  value: NoteColor;
  onChange: (value: NoteColor) => void;
}

export const COLOR_MAP = {
  default: { bg: 'bg-white dark:bg-gray-800', text: 'text-slate-900 dark:text-slate-200', name: 'Default' },
  black: { bg: 'bg-black', text: 'text-white', name: 'Black' },
  white: { bg: 'bg-white', text: 'text-black', name: 'White' },
  gray: { bg: 'bg-gray-300 dark:bg-gray-300', text: 'text-gray-900 dark:text-gray-900', name: 'Gray' },
  blue: { bg: 'bg-blue-200 dark:bg-blue-200', text: 'text-blue-900 dark:text-blue-900', name: 'Blue' },
  green: { bg: 'bg-green-200 dark:bg-green-200', text: 'text-green-900 dark:text-green-900', name: 'Green' },
  red: { bg: 'bg-red-200 dark:bg-red-200', text: 'text-red-900 dark:text-red-900', name: 'Red' },
  orange: { bg: 'bg-orange-200 dark:bg-orange-200', text: 'text-orange-900 dark:text-orange-900', name: 'Orange' },
  purple: { bg: 'bg-purple-200 dark:bg-purple-200', text: 'text-purple-900 dark:text-purple-900', name: 'Purple' },
  yellow: { bg: 'bg-yellow-200 dark:bg-yellow-200', text: 'text-yellow-900 dark:text-yellow-900', name: 'Yellow' },
};

// Helper function to determine the best text color based on background color
export const getTextColorForBackground = (colorName: NoteColor): string => {
  return COLOR_MAP[colorName].text;
};

// Helper function to get background color class
export const getBackgroundColorClass = (colorName: NoteColor): string => {
  return COLOR_MAP[colorName].bg;
};

const ColorSelector: React.FC<ColorSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="flex">
      <Select value={value} onValueChange={(val) => onChange(val as NoteColor)}>
        <SelectTrigger id="color-select" className="w-36">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-sm border border-slate-300 dark:border-slate-600 ${COLOR_MAP[value].bg}`}></div>
            <span className="text-sm">{COLOR_MAP[value].name}</span>
          </div>
        </SelectTrigger>
        <SelectContent>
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
  );
};

export default ColorSelector;