import { supabase } from '../lib/supabase';
import type { Task } from '../types';

// snake_case DB row → camelCase Task
interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  deadline: string | null;
  project: string | null;
  attachments: unknown[];
  comments: unknown[];
  created_at: string;
  updated_at: string;
}

function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as Task['status'],
    priority: row.priority as Task['priority'],
    deadline: row.deadline,
    project: row.project,
    tagIds: [], // will be filled from task_tags join
    attachments: (row.attachments ?? []) as Task['attachments'],
    comments: (row.comments ?? []) as Task['comments'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const taskService = {
  async fetchAll(): Promise<Task[]> {
    if (!supabase) return [];
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Failed to fetch tasks:', error);
      throw error;
    }

    const parsed = (tasks ?? []).map(rowToTask);

    // Fetch tag assignments
    const { data: taskTags } = await supabase
      .from('task_tags')
      .select('task_id, tag_id');

    if (taskTags) {
      const tagMap = new Map<string, string[]>();
      for (const tt of taskTags) {
        const existing = tagMap.get(tt.task_id) ?? [];
        existing.push(tt.tag_id);
        tagMap.set(tt.task_id, existing);
      }
      for (const task of parsed) {
        task.tagIds = tagMap.get(task.id) ?? [];
      }
    }

    return parsed;
  },

  async create(task: Task): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('tasks').insert({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      deadline: task.deadline,
      project: task.project,
      attachments: task.attachments,
      comments: task.comments,
      created_at: task.createdAt,
      updated_at: task.updatedAt,
    });

    if (error) {
      console.error('Failed to create task:', error);
      throw error;
    }

    // Insert tag associations
    if (task.tagIds.length > 0) {
      await supabase.from('task_tags').insert(
        task.tagIds.map(tagId => ({ task_id: task.id, tag_id: tagId }))
      );
    }
  },

  async update(task: Task): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('tasks')
      .update({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        deadline: task.deadline,
        project: task.project,
        attachments: task.attachments,
        comments: task.comments,
        updated_at: task.updatedAt,
      })
      .eq('id', task.id);

    if (error) {
      console.error('Failed to update task:', error);
      throw error;
    }

    // Sync tag associations: delete all, then re-insert
    await supabase.from('task_tags').delete().eq('task_id', task.id);
    if (task.tagIds.length > 0) {
      await supabase.from('task_tags').insert(
        task.tagIds.map(tagId => ({ task_id: task.id, tag_id: tagId }))
      );
    }
  },

  async delete(taskId: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  },
};
