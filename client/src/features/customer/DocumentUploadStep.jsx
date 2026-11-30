import React from 'react';

export default function DocumentUploadStep({
  service,
  account,
  uploadingType,
  onUploadFile,
  onDeleteDocument,
  onBack,
  onContinue,
}) {
  const acceptedTypes = service?.acceptedDocumentTypes || ['PAN Card', 'Aadhaar', 'Address Proof'];
  const mandatorySet  = new Set(service?.requiredDocuments?.mandatory || []);
  const uploadedDocs  = account?.documents || [];
  const getUploaded   = (type) => uploadedDocs.find((doc) => doc.type === type);

  const missingMandatory = Array.from(mandatorySet).filter((type) => !getUploaded(type));
  const canContinue = missingMandatory.length === 0 && !uploadingType && uploadedDocs.length > 0;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Upload KYC documents</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          Upload PDF, JPG, or PNG files (max 5 MB each). All mandatory documents must be uploaded
          before proceeding to Gemini AI verification.
        </p>
      </div>

      {missingMandatory.length > 0 && (
        <div style={{
          background: 'var(--warn-bg)',
          border: '1.5px solid #fde68a',
          borderRadius: 10,
          padding: '10px 16px',
          color: '#92400e',
          fontSize: 13.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span>📌</span>
          <span>
            Please upload mandatory document{missingMandatory.length > 1 ? 's' : ''}:{' '}
            <b>{missingMandatory.join(', ')}</b> before moving to verification.
          </span>
        </div>
      )}

      <div style={{ display: 'grid', gap: 14 }}>
        {acceptedTypes.map((type) => {
          const uploaded    = getUploaded(type);
          const isMandatory = mandatorySet.has(type);
          const isUploading = uploadingType === type;

          return (
            <div key={type} className="card card-p">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 15 }}>{type}</strong>
                  <span className={`badge ${isMandatory ? 'badge-yellow' : 'badge-gray'}`}>
                    {isMandatory ? 'Mandatory' : 'Optional'}
                  </span>
                </div>
                {uploaded
                  ? <span className="badge badge-green">Uploaded</span>
                  : <span className="muted" style={{ fontSize: 13 }}>Waiting for file</span>
                }
              </div>

              <label className="drop-zone">
                <input
                  type="file"
                  hidden
                  accept="application/pdf,image/jpeg,image/png"
                  disabled={Boolean(uploadingType)}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) onUploadFile(type, file);
                    event.target.value = '';
                  }}
                />
                {isUploading ? (
                  <strong style={{ color: 'var(--cust)' }}>Uploading {type}…</strong>
                ) : uploaded ? (
                  <>
                    <strong style={{ color: 'var(--cust-dk)' }}>{uploaded.original_name || uploaded.storage_key}</strong>
                    <div style={{ fontSize: 12.5, marginTop: 4 }}>
                      {(uploaded.size / 1024).toFixed(1)} KB • Click to replace file
                    </div>
                  </>
                ) : (
                  <>
                    <strong>Click to upload {type}</strong>
                    <div style={{ fontSize: 12.5, marginTop: 4 }}>PDF, PNG, or JPG up to 5 MB</div>
                  </>
                )}
              </label>

              {uploaded?.storage_key && (
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onDeleteDocument(uploaded.storage_key)}
                    disabled={Boolean(uploadingType)}
                    style={{ color: 'var(--bad)', borderColor: '#fecdd3' }}
                  >
                    Remove {type}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', paddingTop: 6 }}>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← Back to Details
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {!canContinue && (
            <span className="muted" style={{ fontSize: 12.5, fontWeight: 600 }}>
              * Upload mandatory documents to proceed
            </span>
          )}
          <button
            type="button"
            className="btn btn-cust"
            disabled={!canContinue}
            onClick={onContinue}
          >
            Review &amp; Compare with Gemini AI →
          </button>
        </div>
      </div>
    </div>
  );
}
