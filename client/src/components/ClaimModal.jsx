import React, { useState } from 'react';
import { apiClient } from '../services/apiClient';

export function ClaimModal({ item, onClose, onSuccess }) {
  const [proofDetails, setProofDetails] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/api/claims', {
        itemId: item._id,
        proofDetails,
        contactInfo
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.errors ? err.errors.join('. ') : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="claim-title">
      <div className="modal-card">
        <h3 id="claim-title" style={{ marginTop: 0 }}>
          {item.type === 'found' ? 'Submit Ownership Claim' : 'Report Found Match'}
        </h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
          Item: <strong>{item.title}</strong> ({item.location})
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="proofDetails">Proof of ownership or identifying details</label>
            <textarea
              id="proofDetails"
              value={proofDetails}
              onChange={(e) => setProofDetails(e.target.value)}
              placeholder="Describe unique marks, contents, serial number, or where you found it..."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contactInfo">Preferred contact (email or phone)</label>
            <input
              id="contactInfo"
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="e.g. your.email@example.com"
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
