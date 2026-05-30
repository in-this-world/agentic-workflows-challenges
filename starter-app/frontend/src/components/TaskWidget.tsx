import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as api from '../services/api';
import type { Task } from '../services/api';

export const TaskWidget = (): React.ReactElement => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Memoized filtering to prevent unnecessary calculations and re-renders
  const filteredTasks = useMemo((): Task[] => {
    return tasks.filter((task) => {
      if (statusFilter === 'all') return true;
      return task.status === statusFilter;
    });
  }, [tasks, statusFilter]);

  const loadTasks = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.fetchTasks();
      setTasks(data);
    } catch (err) {
      setError('Error loading tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreateTask = useCallback(async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    const trimmedTitle = newTaskTitle.trim();
    if (!trimmedTitle) {
      setValidationError('Title is required');
      return;
    }
    if (trimmedTitle.length > 200) {
      setValidationError('Title must be 200 characters or less');
      return;
    }

    setValidationError(null);
    setLoading(true);
    setError(null);
    try {
      const newTask = await api.createTask({ title: trimmedTitle });
      setTasks((prevTasks) => [...prevTasks, newTask]);
      setNewTaskTitle('');
    } catch (err) {
      setError('Error creating task');
    } finally {
      setLoading(false);
    }
  }, [newTaskTitle]);

  const handleEdit = useCallback((task: Task): void => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setValidationError(null);
  }, []);

  const handleCancel = useCallback((): void => {
    setEditingTaskId(null);
    setEditingTitle('');
    setValidationError(null);
  }, []);

  const handleSave = useCallback(async (taskId: string): Promise<void> => {
    const trimmedTitle = editingTitle.trim();
    if (!trimmedTitle) {
      setValidationError('Title is required');
      return;
    }
    if (trimmedTitle.length > 200) {
      setValidationError('Title must be 200 characters or less');
      return;
    }

    setValidationError(null);
    setLoading(true);
    setError(null);
    try {
      const updatedTask = await api.updateTask(taskId, { title: trimmedTitle });
      setTasks((prevTasks) => prevTasks.map((t) => (t.id === taskId ? updatedTask : t)));
      setEditingTaskId(null);
      setEditingTitle('');
    } catch (err) {
      setError('Error updating task');
      // Keep edit mode active on network failure as per guidelines
    } finally {
      setLoading(false);
    }
  }, [editingTitle]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, taskId: string): void => {
    if (e.key === 'Enter') {
      handleSave(taskId);
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  }, [handleSave, handleCancel]);

  const handleRetry = useCallback((): void => {
    loadTasks();
  }, [loadTasks]);

  return (
    <div className="task-widget">
      <h1>Task Manager</h1>

      {error && (
        <div className="error" role="alert">
          {error}
          <button type="button" onClick={handleRetry}>Retry</button>
        </div>
      )}

      {validationError && (
        <div className="validation-error" role="alert">
          {validationError}
        </div>
      )}

      <form onSubmit={handleCreateTask}>
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="New task title"
          aria-label="New task title"
          disabled={loading}
        />
        <button type="submit" disabled={loading} aria-label="Create task">
          {loading ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="filters">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          aria-label="Filter tasks: all"
          aria-pressed={statusFilter === 'all'}
        >
          All Tasks
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('todo')}
          aria-label="Filter tasks: todo"
          aria-pressed={statusFilter === 'todo'}
        >
          Todo Tasks
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('in-progress')}
          aria-label="Filter tasks: in-progress"
          aria-pressed={statusFilter === 'in-progress'}
        >
          In Progress Tasks
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('done')}
          aria-label="Filter tasks: done"
          aria-pressed={statusFilter === 'done'}
        >
          Done Tasks
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          aria-label="Clear filter"
        >
          Clear Filter
        </button>
      </div>

      {loading && <div role="status" aria-live="polite">Loading...</div>}

      <ul className="task-list" role="list">
        {filteredTasks.length === 0 && !loading && (
          <li className="empty-state">
            {statusFilter === 'all' ? 'No tasks yet' : `No ${statusFilter} tasks`}
          </li>
        )}
        {filteredTasks.map((task) => (
          <li key={task.id} className="task-item">
            {editingTaskId === task.id ? (
              <input
                type="text"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onBlur={() => handleSave(task.id)}
                onKeyDown={(e) => handleKeyDown(e, task.id)}
                aria-label={`Edit task: ${task.title}`}
                autoFocus
                disabled={loading}
              />
            ) : (
              <div className="task-display">
                <span
                  className="task-title"
                  onClick={() => handleEdit(task)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleEdit(task);
                    }
                  }}
                >
                  {task.title}
                </span>
                <span className="task-status" data-status={task.status}>
                  Status: {task.status}
                </span>
                <span className="task-priority" data-priority={task.priority}>
                  Priority: {task.priority}
                </span>
                <button
                  type="button"
                  onClick={() => handleEdit(task)}
                  aria-label="Edit task"
                  className="edit-button"
                >
                  Edit
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskWidget;
