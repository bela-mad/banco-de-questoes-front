import { useEffect, useId, useRef } from 'react';

export const ConfirmationDialog = ({ title, description, confirmLabel, onConfirm, onCancel, confirmTone = 'danger', cancelLabel = 'Cancelar' }) => {
    const dialogRef = useRef(null);
    const titleId = useId();
    const descriptionId = useId();
    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return <dialog ref={dialogRef} className="review-confirm-dialog" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={event => { event.preventDefault(); onCancel(); }}>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        <div className="review-confirm-actions">
            <button type="button" onClick={onCancel}>{cancelLabel}</button>
            <button type="button" className={confirmTone === 'approve' ? 'confirm-approve' : 'confirm-reject'} onClick={onConfirm}>{confirmLabel}</button>
        </div>
    </dialog>;
};
