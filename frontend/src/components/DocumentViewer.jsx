import { useState, useEffect } from 'react';
import { getFileUrl, isPdf, isDocx } from '../utils/fileUrl';

export default function DocumentViewer({ fileUrl, fileName, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [docxHtml, setDocxHtml] = useState('');
  const url = getFileUrl(fileUrl);
  const pdf = isPdf(fileName);
  const docx = isDocx(fileName);

  useEffect(() => {
    if (!docx) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Could not load file');
        const buffer = await res.arrayBuffer();
        const mammoth = await import('mammoth');
        const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
        if (!cancelled) {
          setDocxHtml(result.value);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('Could not preview this document. Try downloading it instead.');
          setLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [url, docx]);

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content document-viewer">
        <div className="modal-header">
          <h2><i className="fas fa-file-alt"></i> {fileName || 'Document'}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={url} download={fileName} className="icon-btn" title="Download">
              <i className="fas fa-download"></i>
            </a>
            <button className="icon-btn" onClick={onClose}><i className="fas fa-times"></i></button>
          </div>
        </div>
        <div className="modal-body document-viewer-body">
          {loading && (
            <div className="document-viewer-loading">
              <div className="spinner" />
              <p>Loading document...</p>
            </div>
          )}
          {!loading && error && (
            <div className="document-viewer-fallback">
              <i className="fas fa-file-word"></i>
              <p>{error}</p>
              <a href={url} download={fileName} className="btn-primary">
                <i className="fas fa-download"></i> Download File
              </a>
            </div>
          )}
          {!loading && !error && pdf && (
            <iframe src={url} title={fileName} className="document-viewer-frame" />
          )}
          {!loading && !error && docx && (
            <div className="document-viewer-docx" dangerouslySetInnerHTML={{ __html: docxHtml }} />
          )}
          {!loading && !error && !pdf && !docx && (
            <div className="document-viewer-fallback">
              <i className="fas fa-file"></i>
              <p>This file type cannot be previewed in the browser.</p>
              <a href={url} download={fileName} className="btn-primary">
                <i className="fas fa-download"></i> Download to Open
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
