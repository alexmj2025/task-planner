import type { Task, Tag } from '../types';

const STORAGE_KEY = 'task-planner-v2';
const OLD_STORAGE_KEY = 'task-planner-v1';

interface StoredDataV2 {
  version: 2;
  tasks: Task[];
  tags: Tag[];
}

interface StoredDataV1 {
  version: number;
  tasks: unknown[];
}

// Migrate v1 tasks to v2 format (add project + tagIds)
function migrateV1Tasks(oldTasks: unknown[]): Task[] {
  return oldTasks.map((t: unknown) => {
    const task = t as Record<string, unknown>;
    return {
      ...task,
      project: (task.project as string | null) ?? null,
      tagIds: (task.tagIds as string[]) ?? [],
    } as Task;
  });
}

export const storage = {
  load(): { tasks: Task[]; tags: Tag[] } {
    try {
      // Try v2 first
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed: StoredDataV2 = JSON.parse(rawV2);
        return { tasks: parsed.tasks ?? [], tags: parsed.tags ?? [] };
      }

      // Try v1 migration
      const rawV1 = localStorage.getItem(OLD_STORAGE_KEY);
      if (rawV1) {
        const parsed: StoredDataV1 = JSON.parse(rawV1);
        const migratedTasks = migrateV1Tasks(parsed.tasks ?? []);
        // Save as v2 and remove old key
        const v2Data: StoredDataV2 = { version: 2, tasks: migratedTasks, tags: [] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(v2Data));
        localStorage.removeItem(OLD_STORAGE_KEY);
        return { tasks: migratedTasks, tags: [] };
      }

      return { tasks: [], tags: [] };
    } catch {
      return { tasks: [], tags: [] };
    }
  },

  save(tasks: Task[], tags: Tag[]): void {
    try {
      const toSave: StoredDataV2 = {
        version: 2,
        tasks,
        tags,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        console.error('localStorage quota exceeded. Consider removing attachments.');
      }
    }
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(OLD_STORAGE_KEY);
  },
};
