import { useState, useRef, useEffect } from 'react';
import { FolderOpen } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';

interface ProjectInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function ProjectInput({ value, onChange }: ProjectInputProps) {
  const { uniqueProjects } = useTasks();
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filteredProjects = uniqueProjects.filter(p =>
    p.toLowerCase().includes(value.toLowerCase()) && p.toLowerCase() !== value.toLowerCase()
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        Project
      </label>
      <div className="relative">
        <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => {
            onChange(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => {
            setIsFocused(true);
            setShowSuggestions(true);
          }}
          onBlur={() => setIsFocused(false)}
          placeholder="e.g. Website Redesign"
          className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm transition-all placeholder:text-gray-400 ${
            isFocused
              ? 'border-blue-400 ring-2 ring-blue-500/20'
              : 'border-gray-200'
          }`}
        />
      </div>

      {/* Autocomplete dropdown */}
      {showSuggestions && filteredProjects.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
          {filteredProjects.map(project => (
            <button
              key={project}
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => {
                onChange(project);
                setShowSuggestions(false);
                inputRef.current?.blur();
              }}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <FolderOpen className="w-3.5 h-3.5 text-gray-400" />
              {project}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
