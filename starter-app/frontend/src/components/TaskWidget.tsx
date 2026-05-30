import { useState } from 'react';
import { useTasks, SortPreference } from '../hooks/useTasks';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import type { Task } from '../services/api';

export const TaskWidget = () => {
  const {
    tasks,
    loading,
    error,
    sortPreference,
    setSortPreference,
    loadTasks,
    createTaskOptimistically,
    updateTaskOptimistically,
    deleteTaskOptimistically,
    setError
  } = useTasks();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'all') return true;
    return task.status === statusFilter;
  });

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createTaskOptimistically(newTaskTitle);
    setNewTaskTitle('');
  };

  const confirmDelete = async () => {
    if (taskToDelete) {
      await deleteTaskOptimistically(taskToDelete.id);
      setTaskToDelete(null);
    }
  };

  return (
    <div className="task-widget">
      <h1>Task Manager</h1>
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleCreateTask}>
        <input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} />
        <button type="submit">Add Task</button>
      </form>

      <div className="sorting-controls">
        <select value={sortPreference} onChange={(e) => setSortPreference(e.target.value as SortPreference)}>
          <option value="createdAt">Date Created</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      <ul className="task-list">
        {filteredTasks.map((task) => (
          <li key={task.id} className="task-item">
            {task.title} - {task.priority}
            <button onClick={() => setTaskToDelete(task)}>Delete</button>
          </li>
        ))}
      </ul>

      <DeleteConfirmationModal 
        isOpen={!!taskToDelete}
        taskTitle={taskToDelete?.title}
        onConfirm={confirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
};

export default TaskWidget;
