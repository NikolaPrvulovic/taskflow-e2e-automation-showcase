import React, { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Attachment } from '../types';
import { projectsApi } from '../api/projects';
import { useToast } from '../context/ToastContext';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'application/pdf', 'text/plain'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const fileIcon = (mime: string) => {
  if (mime.startsWith('image/')) return '🖼';
  if (mime === 'application/pdf') return '📄';
  return '📎';
};

interface Props {
  projectId: string;
  attachments: Attachment[];
  onAttachmentsChange: (attachments: Attachment[]) => void;
  readOnly?: boolean;
}

export const FileUpload = ({ projectId, attachments, onAttachmentsChange, readOnly }: Props) => {
  const { showToast } = useToast();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploadError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError(`File type "${file.type}" is not allowed. Accepted: PNG, JPG, GIF, PDF, TXT.`);
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError(`File "${file.name}" exceeds the 5 MB size limit.`);
      return;
    }
    setIsUploading(true);
    try {
      const att = await projectsApi.uploadAttachment(projectId, file);
      onAttachmentsChange([...attachments, att]);
      showToast('success', 'File uploaded', `"${file.name}" was attached successfully.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDelete = async (att: Attachment) => {
    try {
      await projectsApi.deleteAttachment(projectId, att.id);
      onAttachmentsChange(attachments.filter(a => a.id !== att.id));
      showToast('info', 'Attachment removed', `"${att.filename}" was deleted.`);
    } catch {
      showToast('error', 'Failed to delete attachment');
    }
  };

  return (
    <div data-testid="file-upload">
      {!readOnly && (
        <>
          <div
            className={`file-upload-zone${isDragOver ? ' drag-over' : ''}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            aria-label="Upload file"
            data-testid="file-upload-zone"
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
          >
            <div className="upload-icon">⬆</div>
            <strong>{isUploading ? 'Uploading…' : 'Drop file here or click to browse'}</strong>
            <p>PNG, JPG, GIF, PDF, TXT — up to 5 MB</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.gif,.pdf,.txt"
            style={{ display: 'none' }}
            onChange={handleInputChange}
            data-testid="file-input"
          />
          {uploadError && (
            <p className="form-error" data-testid="upload-error">⚠ {uploadError}</p>
          )}
        </>
      )}

      {attachments.length > 0 && (
        <div className="file-list" data-testid="file-list">
          {attachments.map(att => (
            <div key={att.id} className="file-item" data-testid="file-item">
              <span className="file-item-icon">{fileIcon(att.mimeType)}</span>
              <div className="file-item-info">
                <div className="file-item-name" data-testid="file-item-name">{att.filename}</div>
                <div className="file-item-size">{formatSize(att.size)}</div>
              </div>
              {!readOnly && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleDelete(att)}
                  aria-label={`Remove ${att.filename}`}
                  data-testid="file-delete-btn"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {attachments.length === 0 && readOnly && (
        <p className="text-muted text-sm">No attachments.</p>
      )}
    </div>
  );
};
