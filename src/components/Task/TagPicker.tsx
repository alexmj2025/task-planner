import { useState, useRef, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { useTasks } from '../../hooks/useTasks';
import { TagBadge } from './TagBadge';
import type { TagColor } from '../../types';
import { TAG_COLORS, TAG_COLOR_CONFIG } from '../../types';

interface TagPickerProps {
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
}

export function TagPicker({ selectedTagIds, onChange }: TagPickerProps) {
  const { tags, addTag } = useTasks();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState<TagColor>('blue');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowCreateForm(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedTags = tags.filter(t => selectedTagIds.includes(t.id));
  const availableTags = tags.filter(t => !selectedTagIds.includes(t.id));

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onChange(selectedTagIds.filter(id => id !== tagId));
    } else {
      onChange([...selectedTagIds, tagId]);
    }
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    addTag(newTagName.trim(), newTagColor);
    setNewTagName('');
    setShowCreateForm(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Tags
      </label>

      {/* Selected tags display */}
      <div className="flex flex-wrap gap-1.5 min-h-[32px]">
        {selectedTags.map(tag => (
          <TagBadge
            key={tag.id}
            tag={tag}
            size="md"
            onRemove={() => toggleTag(tag.id)}
          />
        ))}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
        >
          <Plus className="w-3 h-3" />
          Add tag
        </button>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-20 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
          {/* Existing tags */}
          {availableTags.length > 0 && (
            <div className="max-h-40 overflow-y-auto p-2">
              {availableTags.map(tag => {
                const config = TAG_COLOR_CONFIG[tag.color];
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
                    <span className="text-sm text-gray-700">{tag.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {availableTags.length === 0 && !showCreateForm && (
            <div className="px-3 py-2 text-sm text-gray-400 text-center">
              {tags.length === 0 ? 'No tags yet' : 'All tags selected'}
            </div>
          )}

          {/* Create new tag */}
          <div className="border-t border-gray-100">
            {!showCreateForm ? (
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="w-full text-left px-3 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create new tag
              </button>
            ) : (
              <div className="p-3 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={e => setNewTagName(e.target.value)}
                    placeholder="Tag name"
                    autoFocus
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleCreateTag();
                      if (e.key === 'Escape') setShowCreateForm(false);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Color picker */}
                <div className="flex gap-1.5 flex-wrap">
                  {TAG_COLORS.map(color => {
                    const config = TAG_COLOR_CONFIG[color];
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewTagColor(color)}
                        className={`w-6 h-6 rounded-full ${config.dot} transition-all ${
                          newTagColor === color
                            ? 'ring-2 ring-offset-1 ring-blue-500 scale-110'
                            : 'hover:scale-110'
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleCreateTag}
                  disabled={!newTagName.trim()}
                  className="w-full py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Create
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
