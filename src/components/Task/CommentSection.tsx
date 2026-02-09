import { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { formatDateTime } from '../../utils/helpers';
import type { Comment } from '../../types';

interface CommentSectionProps {
  comments: Comment[];
  onAdd: (text: string) => void;
  onDelete: (commentId: string) => void;
}

export function CommentSection({ comments, onAdd, onDelete }: CommentSectionProps) {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      onAdd(text.trim());
      setText('');
    }
  };

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-700 mb-3">
        Comments ({comments.length})
      </h4>

      {/* Comment list */}
      <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-xs text-gray-400 py-2">No comments yet</p>
        ) : (
          comments.map(comment => (
            <div
              key={comment.id}
              className="group bg-gray-50 rounded-lg p-3"
            >
              <div className="flex items-start justify-between">
                <p className="text-sm text-gray-700 flex-1">{comment.text}</p>
                <button
                  onClick={() => onDelete(comment.id)}
                  className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-gray-200 text-gray-400 hover:text-red-500 transition-all ml-2 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {formatDateTime(comment.createdAt)}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Add comment */}
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Write a comment..."
          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-400"
        />
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
