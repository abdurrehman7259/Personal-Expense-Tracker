import { useState } from 'react';
import { formatDay, formatMoney } from '../utils.js';
import Modal from './Modal.jsx';

export default function ConfirmDelete({ expense, onConfirm, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [failure, setFailure] = useState('');

  async function confirm() {
    setIsDeleting(true);
    setFailure('');
    try {
      await onConfirm(expense);
    } catch (error) {
      setFailure(error.message);
      setIsDeleting(false);
    }
  }

  return (
    <Modal labelledBy="delete-title" onClose={onClose} className="modal-small">
      <h2 id="delete-title">Delete this entry?</h2>
      <p>
        <strong>{expense.title}</strong>, {formatMoney(expense.amount)} on {formatDay(expense.date)}. This cannot be
        undone.
      </p>
      {failure && (
        <p className="form-failure" role="alert">
          {failure}
        </p>
      )}
      <div className="modal-actions">
        <button type="button" className="button button-plain" onClick={onClose} autoFocus>
          Keep it
        </button>
        <button type="button" className="button button-danger" onClick={confirm} disabled={isDeleting}>
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
