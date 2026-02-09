import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { ConfirmDialog } from '../Common/ConfirmDialog';
import { PriorityBadge } from './PriorityBadge';
import { CommentSection } from './CommentSection';
import { AttachmentList } from './AttachmentList';
import { ProjectInput } from './ProjectInput';
import { TagPicker } from './TagPicker';
import { useTasks } from '../../hooks/useTasks';
import type { TaskStatus, TaskPriority, Task } from '../../types';
import { COLUMNS } from '../../types';

const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];

export function TaskModal() {
  const {
    isModalOpen,
    editingTask,
    closeModal,
    addTask,
    updateTask,
    deleteTask,
    addComment,
    deleteComment,
    addAttachment,
    removeAttachment,
  } = useTasks();

  const isEditing = editingTask !== null && editingTask.id !== '';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [deadline, setDeadline] = useState('');
  const [project, setProject] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync form state when editingTask changes
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setDeadline(editingTask.deadline ?? '');
      setProject(editingTask.project ?? '');
      setTagIds(editingTask.tagIds ?? []);
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDeadline('');
      setProject('');
      setTagIds([]);
    }
  }, [editingTask]);

  const handleSave = () => {
    if (!title.trim()) return;

    if (isEditing) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        deadline: deadline || null,
        project: project.trim() || null,
        tagIds,
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        deadline: deadline || null,
        project: project.trim() || null,
        tagIds,
        attachments: [],
        comments: [],
      });
    }
    closeModal();
  };

  const handleDelete = () => {
    if (isEditing) {
      deleteTask(editingTask.id);
      setShowDeleteConfirm(false);
      closeModal();
    }
  };

  // Refetch the current task data for comments/attachments
  const { getTaskById } = useTasks();
  const currentTask: Task | undefined = isEditing ? getTaskById(editingTask.id) : undefined;

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={isEditing ? 'Edit Task' : 'New Task'}
        size="xl"
      >
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 sm:gap-6">
            {/* Left: Main form */}
            <div className="lg:col-span-3 space-y-4 sm:space-y-5">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  autoFocus
                  className="w-full px-3 sm:px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-gray-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Add more details..."
                  rows={3}
                  className="w-full px-3 sm:px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none placeholder:text-gray-400"
                />
              </div>

              {/* Project */}
              <ProjectInput value={project} onChange={setProject} />

              {/* Tags */}
              <TagPicker selectedTagIds={tagIds} onChange={setTagIds} />

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRIORITIES.map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`rounded-lg px-2.5 sm:px-3 py-1.5 transition-all ${
                        priority === p
                          ? 'ring-2 ring-blue-500/30 ring-offset-1'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <PriorityBadge priority={p} size="md" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Status + Deadline row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as TaskStatus)}
                    className="w-full px-3 sm:px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white"
                  >
                    {COLUMNS.map(col => (
                      <option key={col.id} value={col.id}>
                        {col.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 sm:px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Right: Comments & Attachments */}
            {isEditing && currentTask && (
              <div className="lg:col-span-2 space-y-5 sm:space-y-6 border-t lg:border-t-0 lg:border-l border-gray-100 pt-5 lg:pt-0 lg:pl-6">
                <AttachmentList
                  attachments={currentTask.attachments}
                  onAdd={attachment => addAttachment(currentTask.id, attachment)}
                  onRemove={attachmentId => removeAttachment(currentTask.id, attachmentId)}
                />
                <CommentSection
                  comments={currentTask.comments}
                  onAdd={text => addComment(currentTask.id, text)}
                  onDelete={commentId => deleteComment(currentTask.id, commentId)}
                />
              </div>
            )}
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-between mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-gray-100">
            <div>
              {isEditing && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              )}
            </div>
            <div className="flex gap-2 sm:gap-3">
              <button
                onClick={closeModal}
                className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!title.trim()}
                className="px-4 sm:px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {isEditing ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Task"
        message={`Are you sure you want to delete "${title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  );
}
