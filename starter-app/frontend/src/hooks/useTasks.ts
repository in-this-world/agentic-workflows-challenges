import { useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';
import type { Task } from '../services/api';

export type SortPreference = 'priority' | 'createdAt';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortPreference, setSortPreference] = useState<SortPreference>('createdAt');

  const loadTasks = useCallback(async () => {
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

  const createTaskOptimistically = async (title: string) => {
    const newTask = await api.createTask({ title });
    setTasks(prev => [...prev, newTask]);
  };

  const updateTaskOptimistically = async (id: string, title: string) => {
    const updatedTask = await api.updateTask(id, { title });
    setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
  };

  const deleteTaskOptimistically = async (id: string) => {
    const previousTasks = [...tasks];
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await api.deleteTask(id);
    } catch (err) {
      setTasks(previousTasks);
      setError('Error deleting task');
      throw err;
    }
  };

  // Agent A assumes client-side sorting
  const sortedTasks = [...tasks].sort((a, b) => {
    if (sortPreference === 'priority') {
      const w = { high: 3, medium: 2, low: 1 };
      return (w[b.priority] || 0) - (w[a.priority] || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return {
    tasks: sortedTasks, loading, error, sortPreference, setSortPreference,
    loadTasks, createTaskOptimistically, updateTaskOptimistically, deleteTaskOptimistically, setError
  };
};
