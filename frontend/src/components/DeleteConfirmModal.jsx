import React from 'react';
import Modal from './Modal';
import { AlertTriangle, Loader2 } from 'lucide-react';

export const DeleteConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  leadName = '', 
  companyName = '', 
  isDeleting = false, 
  error = '' 
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Lead">
      <div className="delete-confirm-content">
        {error && (
          <div className="field-error" style={{ marginBottom: '16px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
            {error}
          </div>
        )}
        
        <p style={{ marginBottom: '16px', color: 'var(--text-primary)', fontSize: '14px', lineHeight: '1.5' }}>
          Are you sure you want to delete this lead?
        </p>
        
        <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '2px' }}>Lead</span>
            <strong style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>{leadName}</strong>
          </div>
          <div>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '2px' }}>Company</span>
            <strong style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>{companyName}</strong>
          </div>
        </div>
        
        <p style={{ color: 'rgb(248, 113, 113)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, marginBottom: '24px' }}>
          <AlertTriangle size={15} /> This action cannot be undone.
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={onClose} disabled={isDeleting}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={isDeleting} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isDeleting ? (
              <>
                <Loader2 size={16} className="spin" /> Deleting...
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
export default DeleteConfirmModal;
