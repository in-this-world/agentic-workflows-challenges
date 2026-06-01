import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskWidget } from '../src/components/TaskWidget';
import * as api from '../src/services/api';

// Mock the API module
vi.mock('../src/services/api');

const mockTasks = [
  {
    id: '1',
    title: 'Task 1',
    status: 'todo' as const,
    priority: 'high' as const,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Task 2',
    status: 'in-progress' as const,
    priority: 'medium' as const,
    createdAt: '2025-01-02T00:00:00.000Z',
    updatedAt: '2025-01-02T00:00:00.000Z',
  },
  {
    id: '3',
    title: 'Task 3',
    status: 'done' as const,
    priority: 'low' as const,
    createdAt: '2025-01-03T00:00:00.000Z',
    updatedAt: '2025-01-03T00:00:00.000Z',
  },
];

describe('TaskWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Task List Display', () => {
    it('should display list of tasks', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
        expect(screen.getByText('Task 3')).toBeInTheDocument();
      });
    });

    it('should display task status for each task', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      // Assert — use data-status to avoid colliding with filter button text
      await waitFor(() => {
        expect(document.querySelector('[data-status="todo"]')).toBeInTheDocument();
        expect(document.querySelector('[data-status="in-progress"]')).toBeInTheDocument();
        expect(document.querySelector('[data-status="done"]')).toBeInTheDocument();
      });
    });

    it('should display task priority for each task', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/high/i)).toBeInTheDocument();
        expect(screen.getByText(/medium/i)).toBeInTheDocument();
        expect(screen.getByText(/low/i)).toBeInTheDocument();
      });
    });

    it('should display empty state when no tasks exist', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/no tasks/i)).toBeInTheDocument();
      });
    });
  });

  describe('Task Filtering', () => {
    it('should show all tasks by default', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
        expect(screen.getByText('Task 3')).toBeInTheDocument();
      });
    });

    it('should filter tasks by todo status', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const todoFilter = screen.getByLabelText(/filter.*todo/i);
      fireEvent.click(todoFilter);

      // Assert
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
      expect(screen.queryByText('Task 3')).not.toBeInTheDocument();
    });

    it('should filter tasks by in-progress status', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 2')).toBeInTheDocument();
      });

      const inProgressFilter = screen.getByLabelText(/filter.*in-progress/i);
      fireEvent.click(inProgressFilter);

      // Assert
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.queryByText('Task 3')).not.toBeInTheDocument();
    });

    it('should filter tasks by done status', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 3')).toBeInTheDocument();
      });

      const doneFilter = screen.getByLabelText(/filter.*done/i);
      fireEvent.click(doneFilter);

      // Assert
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
      expect(screen.getByText('Task 3')).toBeInTheDocument();
    });

    it('should clear filter and show all tasks', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Filter to todo
      const todoFilter = screen.getByLabelText(/filter.*todo/i);
      fireEvent.click(todoFilter);
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();

      // Clear filter
      const allFilter = screen.getByLabelText(/filter.*all/i);
      fireEvent.click(allFilter);

      // Assert
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Task 3')).toBeInTheDocument();
    });

    it('should show empty state message when filter has no matches', async () => {
      // Arrange
      const todoOnlyTasks = [mockTasks[0]];
      vi.mocked(api.fetchTasks).mockResolvedValue(todoOnlyTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const doneFilter = screen.getByLabelText(/filter.*done/i);
      fireEvent.click(doneFilter);

      // Assert
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      expect(screen.getByText(/no done tasks/i)).toBeInTheDocument();
    });
  });

  describe('Creating Tasks', () => {
    it('should create new task when form is submitted', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);
      const newTask = {
        id: '4',
        title: 'New Task',
        status: 'todo' as const,
        priority: 'medium' as const,
        createdAt: '2025-01-04T00:00:00.000Z',
        updatedAt: '2025-01-04T00:00:00.000Z',
      };
      vi.mocked(api.createTask).mockResolvedValue(newTask);

      // Act
      render(<TaskWidget />);
      await waitFor(() => expect(screen.getByRole('button', { name: /create/i })).not.toBeDisabled());

      const input = screen.getByLabelText(/task title/i);
      const submitButton = screen.getByRole('button', { name: /create/i });

      await userEvent.type(input, 'New Task');
      fireEvent.click(submitButton);

      // Assert
      await waitFor(() => {
        expect(api.createTask).toHaveBeenCalledWith({ title: 'New Task' });
      });
    });

    it('should display newly created task in the list', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);
      const newTask = {
        id: '4',
        title: 'New Task',
        status: 'todo' as const,
        priority: 'medium' as const,
        createdAt: '2025-01-04T00:00:00.000Z',
        updatedAt: '2025-01-04T00:00:00.000Z',
      };
      vi.mocked(api.createTask).mockResolvedValue(newTask);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const input = screen.getByLabelText(/task title/i);
      const submitButton = screen.getByRole('button', { name: /create/i });

      await userEvent.type(input, 'New Task');
      fireEvent.click(submitButton);

      // Assert
      await waitFor(() => {
        expect(screen.getByText('New Task')).toBeInTheDocument();
      });
    });

    it('should clear input field after task creation', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);
      const newTask = {
        id: '4',
        title: 'New Task',
        status: 'todo' as const,
        priority: 'medium' as const,
        createdAt: '2025-01-04T00:00:00.000Z',
        updatedAt: '2025-01-04T00:00:00.000Z',
      };
      vi.mocked(api.createTask).mockResolvedValue(newTask);

      // Act
      render(<TaskWidget />);

      const input = screen.getByLabelText(/task title/i) as HTMLInputElement;
      const submitButton = screen.getByRole('button', { name: /create/i });

      await userEvent.type(input, 'New Task');
      fireEvent.click(submitButton);

      // Assert
      await waitFor(() => {
        expect(input.value).toBe('');
      });
    });

    it('should not create task when title is empty', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);

      // Act
      render(<TaskWidget />);
      await waitFor(() => expect(screen.getByRole('button', { name: /create/i })).not.toBeDisabled());

      const submitButton = screen.getByRole('button', { name: /create/i });
      fireEvent.click(submitButton);

      // Assert
      expect(api.createTask).not.toHaveBeenCalled();
    });

    it('should show validation error when trying to submit empty title', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);

      // Act
      render(<TaskWidget />);
      await waitFor(() => expect(screen.getByRole('button', { name: /create/i })).not.toBeDisabled());

      const submitButton = screen.getByRole('button', { name: /create/i });
      fireEvent.click(submitButton);

      // Assert
      expect(screen.getByText(/title.*required/i)).toBeInTheDocument();
    });
  });

  describe('Editing Tasks', () => {
    it('should enter edit mode when task title is clicked', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      // Assert
      const editInput = screen.getByDisplayValue('Task 1');
      expect(editInput).toBeInTheDocument();
      expect(editInput).toHaveFocus();
    });

    it('should save edited task title on blur', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);
      const updatedTask = { ...mockTasks[0], title: 'Updated Task' };
      vi.mocked(api.updateTask).mockResolvedValue(updatedTask);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      const editInput = screen.getByDisplayValue('Task 1');
      await userEvent.clear(editInput);
      await userEvent.type(editInput, 'Updated Task');
      fireEvent.blur(editInput);

      // Assert
      await waitFor(() => {
        expect(api.updateTask).toHaveBeenCalledWith('1', { title: 'Updated Task' });
      });
    });

    it('should save edited task title on Enter key', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);
      const updatedTask = { ...mockTasks[0], title: 'Updated Task' };
      vi.mocked(api.updateTask).mockResolvedValue(updatedTask);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      const editInput = screen.getByDisplayValue('Task 1');
      await userEvent.clear(editInput);
      await userEvent.type(editInput, 'Updated Task{Enter}');

      // Assert
      await waitFor(() => {
        expect(api.updateTask).toHaveBeenCalledWith('1', { title: 'Updated Task' });
      });
    });

    it('should cancel edit on Escape key', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      const editInput = screen.getByDisplayValue('Task 1');
      await userEvent.clear(editInput);
      await userEvent.type(editInput, 'Changed{Escape}');

      // Assert
      expect(api.updateTask).not.toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });
    });

    it('should not save empty title when editing', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      const editInput = screen.getByDisplayValue('Task 1');
      await userEvent.clear(editInput);
      fireEvent.blur(editInput);

      // Assert
      expect(api.updateTask).not.toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });
    });
  });

  describe('Loading State', () => {
    it('should show loading indicator while fetching tasks', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockTasks), 100))
      );

      // Act
      render(<TaskWidget />);

      // Assert
      expect(screen.getByText(/loading/i)).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
      });
    });

    it('should hide loading indicator after tasks are loaded', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });
    });

    it('should show loading state when creating task', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);
      const newTask = {
        id: '4',
        title: 'New Task',
        status: 'todo' as const,
        priority: 'medium' as const,
        createdAt: '2025-01-04T00:00:00.000Z',
        updatedAt: '2025-01-04T00:00:00.000Z',
      };
      vi.mocked(api.createTask).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(newTask), 100))
      );

      // Act
      render(<TaskWidget />);
      await waitFor(() => expect(screen.getByRole('button', { name: /create/i })).not.toBeDisabled());

      const input = screen.getByLabelText(/task title/i);
      const submitButton = screen.getByRole('button', { name: /create/i });

      await userEvent.type(input, 'New Task');
      fireEvent.click(submitButton);

      // Assert
      expect(submitButton).toBeDisabled();

      await waitFor(() => {
        expect(submitButton).not.toBeDisabled();
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error message when fetching tasks fails', async () => {
      // Arrange
      const error = new Error('Failed to fetch tasks');
      vi.mocked(api.fetchTasks).mockRejectedValue(error);

      // Act
      render(<TaskWidget />);

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/error.*loading tasks/i)).toBeInTheDocument();
      });
    });

    it('should display error message when creating task fails', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue([]);
      const error = new Error('Failed to create task');
      vi.mocked(api.createTask).mockRejectedValue(error);

      // Act
      render(<TaskWidget />);
      await waitFor(() => expect(screen.getByRole('button', { name: /create/i })).not.toBeDisabled());

      const input = screen.getByLabelText(/task title/i);
      const submitButton = screen.getByRole('button', { name: /create/i });

      await userEvent.type(input, 'New Task');
      fireEvent.click(submitButton);

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/error.*creating task/i)).toBeInTheDocument();
      });
    });

    it('should display error message when updating task fails', async () => {
      // Arrange
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);
      const error = new Error('Failed to update task');
      vi.mocked(api.updateTask).mockRejectedValue(error);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      const taskTitle = screen.getByText('Task 1');
      fireEvent.click(taskTitle);

      const editInput = screen.getByDisplayValue('Task 1');
      await userEvent.clear(editInput);
      await userEvent.type(editInput, 'Updated{Enter}');

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/error.*updating task/i)).toBeInTheDocument();
      });
    });

    it('should allow retrying after error', async () => {
      // Arrange
      const error = new Error('Failed to fetch tasks');
      vi.mocked(api.fetchTasks)
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(mockTasks);

      // Act
      render(<TaskWidget />);

      await waitFor(() => {
        expect(screen.getByText(/error.*loading tasks/i)).toBeInTheDocument();
      });

      const retryButton = screen.getByRole('button', { name: /retry/i });
      fireEvent.click(retryButton);

      // Assert
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });
    });
  });

  describe('Task Deletion with Undo', () => {
    beforeEach(() => {
      vi.mocked(api.fetchTasks).mockResolvedValue(mockTasks);
      vi.mocked(api.deleteTask).mockResolvedValue();
      vi.mocked(api.createTask).mockImplementation((input) => Promise.resolve({
        id: `restored-${Math.random()}`,
        title: input.title,
        status: input.status || 'todo',
        priority: input.priority || 'medium',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
    });

    it('should delete a task and remove it from the list when the delete button is clicked', async () => {
      // Arrange
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Act
      const deleteBtn = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn);

      // Assert
      await waitFor(() => {
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
        expect(api.deleteTask).toHaveBeenCalledWith('1');
      });
    });

    it('should display an undo banner with an undo button after a task is deleted', async () => {
      // Arrange
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Act
      const deleteBtn = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn);

      // Assert
      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(/task deleted/i);
        expect(screen.getByRole('button', { name: /undo/i })).toBeInTheDocument();
      });
    });

    it('should restore the deleted task and put it back in the list when the undo button is clicked', async () => {
      // Arrange
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Act 1: Delete task
      const deleteBtn = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn);

      await waitFor(() => {
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      });

      // Act 2: Click undo
      const undoBtn = screen.getByRole('button', { name: /undo/i });
      fireEvent.click(undoBtn);

      // Assert
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(api.createTask).toHaveBeenCalledWith(expect.objectContaining({ title: 'Task 1' }));
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
      });
    });

    it('should support multiple sequential deletions and undo them in reverse LIFO order', async () => {
      // Arrange
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
      });

      // Act 1: Delete Task 1, then Task 2
      const deleteBtn1 = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn1);
      await waitFor(() => expect(screen.queryByText('Task 1')).not.toBeInTheDocument());

      const deleteBtn2 = screen.getByRole('button', { name: /delete task 2/i });
      fireEvent.click(deleteBtn2);
      await waitFor(() => expect(screen.queryByText('Task 2')).not.toBeInTheDocument());

      // Act 2: Click undo first time (should restore Task 2)
      const undoBtn = screen.getByRole('button', { name: /undo/i });
      fireEvent.click(undoBtn);

      // Assert 2: Task 2 is back, Task 1 is still gone
      await waitFor(() => {
        expect(screen.getByText('Task 2')).toBeInTheDocument();
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      });

      // Act 3: Click undo second time (should restore Task 1)
      fireEvent.click(undoBtn);

      // Assert 3: Both are back
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
      });
    });

    it('should do nothing and not show an undo button when the undo stack is empty', async () => {
      // Arrange & Act
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Assert
      expect(screen.queryByRole('button', { name: /undo/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('should limit the undo stack to a maximum of 10 operations', async () => {
      // Arrange
      const elevenTasks = Array.from({ length: 11 }, (_, i) => ({
        id: `${i + 1}`,
        title: `Task ${i + 1}`,
        status: 'todo' as const,
        priority: 'medium' as const,
        createdAt: `2025-01-01T00:00:0${i}.000Z`,
        updatedAt: `2025-01-01T00:00:0${i}.000Z`,
      }));
      vi.mocked(api.fetchTasks).mockResolvedValue(elevenTasks);

      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 11')).toBeInTheDocument();
      });

      // Act 1: Delete all 11 tasks in sequence
      for (let i = 1; i <= 11; i++) {
        const deleteBtn = screen.getByRole('button', { name: new RegExp(`delete task ${i}`, 'i') });
        fireEvent.click(deleteBtn);
        await waitFor(() => expect(screen.queryByText(`Task ${i}`)).not.toBeInTheDocument());
      }

      // Act 2: Click undo 10 times (the maximum limit)
      const undoBtn = screen.getByRole('button', { name: /undo/i });
      for (let i = 0; i < 10; i++) {
        fireEvent.click(undoBtn);
      }

      // Assert
      await waitFor(() => {
        // Task 11 down to Task 2 should be restored (10 tasks)
        expect(screen.getByText('Task 11')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
        // Task 1 should NOT be restored because it was evicted (11th deletion back)
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
        expect(api.createTask).toHaveBeenCalledTimes(10);
        expect(api.createTask).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'Task 1' }));
      });
    });

    it('should not persist the undo stack when the component remounts', async () => {
      // Arrange
      const { unmount } = render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Act 1: Delete task
      const deleteBtn = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn);
      await waitFor(() => {
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      });

      // Act 2: Remount component
      unmount();
      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Assert
      expect(screen.queryByRole('button', { name: /undo/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('should revert the optimistic deletion and show an error when the API delete request fails', async () => {
      // Arrange
      const error = new Error('Failed to delete task');
      vi.mocked(api.deleteTask).mockRejectedValueOnce(error);

      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
      });

      // Act
      const deleteBtn = screen.getByRole('button', { name: /delete task 1/i });
      fireEvent.click(deleteBtn);

      // Assert
      await waitFor(() => {
        // Optimistic UI might temporarily hide it, but it should be reverted and show up again
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText(/error.*deleting task/i)).toBeInTheDocument();
      });
    });

    it('should handle concurrent deletions gracefully and revert only the failed one when one fails', async () => {
      // Arrange
      let resolveDelete1: () => void = () => {};
      let rejectDelete2: (reason: Error) => void = () => {};

      vi.mocked(api.deleteTask).mockImplementation((id) => {
        if (id === '1') {
          return new Promise((resolve) => {
            resolveDelete1 = resolve;
          });
        } else {
          return new Promise((_, reject) => {
            rejectDelete2 = reject;
          });
        }
      });

      render(<TaskWidget />);
      await waitFor(() => {
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
      });

      // Act 1: Click delete on both Tasks
      const deleteBtn1 = screen.getByRole('button', { name: /delete task 1/i });
      const deleteBtn2 = screen.getByRole('button', { name: /delete task 2/i });
      fireEvent.click(deleteBtn1);
      fireEvent.click(deleteBtn2);

      // Both should be optimistically hidden
      await waitFor(() => {
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
        expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
      });

      // Act 2: Complete the API requests (Task 1 succeeds, Task 2 fails)
      resolveDelete1();
      rejectDelete2(new Error('Failed to delete Task 2'));

      // Assert: Task 1 remains deleted, Task 2 is restored due to failure
      await waitFor(() => {
        expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
        expect(screen.getByText(/error.*deleting task/i)).toBeInTheDocument();
      });
    });
  });
});
