import { useRef } from 'react';
import { Paperclip, Download, Trash2, Upload, FileText, Image, Film, File } from 'lucide-react';
import { formatFileSize } from '../../utils/helpers';
import type { Attachment } from '../../types';

interface AttachmentListProps {
  attachments: Attachment[];
  onAdd: (attachment: Omit<Attachment, 'id' | 'addedAt'>) => void;
  onRemove: (attachmentId: string) => void;
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return <Image className="w-4 h-4 text-purple-500" />;
  if (type.startsWith('video/')) return <Film className="w-4 h-4 text-pink-500" />;
  if (type.includes('pdf') || type.includes('document') || type.includes('text'))
    return <FileText className="w-4 h-4 text-blue-500" />;
  return <File className="w-4 h-4 text-gray-500" />;
}

export function AttachmentList({ attachments, onAdd, onRemove }: AttachmentListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        alert(`File "${file.name}" is too large. Maximum 5MB per file.`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = () => {
        onAdd({
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = (attachment: Attachment) => {
    const a = document.createElement('a');
    a.href = attachment.dataUrl;
    a.download = attachment.name;
    a.click();
  };

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
        <Paperclip className="w-4 h-4" />
        Attachments ({attachments.length})
      </h4>

      {/* Attachment list */}
      {attachments.length > 0 && (
        <div className="space-y-2 mb-3">
          {attachments.map(attachment => (
            <div
              key={attachment.id}
              className="group flex items-center gap-3 bg-gray-50 rounded-lg p-2.5"
            >
              {getFileIcon(attachment.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">{attachment.name}</p>
                <p className="text-xs text-gray-400">{formatFileSize(attachment.size)}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleDownload(attachment)}
                  className="p-1.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onRemove(attachment.id)}
                  className="p-1.5 rounded hover:bg-gray-200 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileUpload}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 hover:text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors"
      >
        <Upload className="w-4 h-4" />
        Attach files (max 5MB)
      </button>
    </div>
  );
}
