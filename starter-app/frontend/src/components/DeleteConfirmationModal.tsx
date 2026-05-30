import React from 'react';

export const DeleteConfirmationModal = ({ isOpen, taskTitle, onConfirm, onCancel }: any) => {
  if (!isOpen) return null;
  return (
    <div className="modal">
      <h2>Delete Task?</h2>
      <p>Delete "{taskTitle}"?</p>
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onConfirm}>Delete</button>
    </div>
  );
};
