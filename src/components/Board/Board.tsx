import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  useSensors,
  useSensor,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { useTasks } from '../../hooks/useTasks';
import { Column } from './Column';
import { TaskCard } from '../Task/TaskCard';
import type { Task, TaskStatus } from '../../types';
import { COLUMNS } from '../../types';

export function Board() {
  const { tasksByStatus, tasks, moveTask, reorderTasks, openModal } = useTasks();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findColumnForTask = useCallback(
    (taskId: string): TaskStatus | undefined => {
      const task = tasks.find(t => t.id === taskId);
      return task?.status;
    },
    [tasks]
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find(t => t.id === event.active.id);
      setActiveTask(task ?? null);
    },
    [tasks]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      const activeColumn = findColumnForTask(activeId);
      const overColumn = findColumnForTask(overId) ?? (overId as TaskStatus);

      if (activeColumn && overColumn && activeColumn !== overColumn) {
        moveTask(activeId, overColumn);
      }
    },
    [findColumnForTask, moveTask]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);

      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      if (activeId === overId) return;

      const activeColumn = findColumnForTask(activeId);
      if (!activeColumn) return;

      const columnTasks = tasksByStatus[activeColumn];
      const oldIndex = columnTasks.findIndex(t => t.id === activeId);
      const newIndex = columnTasks.findIndex(t => t.id === overId);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(
          columnTasks.map(t => t.id),
          oldIndex,
          newIndex
        );
        reorderTasks(activeColumn, newOrder);
      }
    },
    [findColumnForTask, tasksByStatus, reorderTasks]
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 sm:gap-4 lg:gap-5 p-3 sm:p-4 lg:p-6 h-full overflow-x-auto snap-x snap-mandatory sm:snap-none">
        {COLUMNS.map(column => (
          <Column
            key={column.id}
            config={column}
            tasks={tasksByStatus[column.id]}
            onAddTask={() => {
              openModal({
                id: '',
                title: '',
                description: '',
                status: column.id,
                priority: 'medium',
                deadline: null,
                project: null,
                tagIds: [],
                attachments: [],
                comments: [],
                createdAt: '',
                updatedAt: '',
              });
            }}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
