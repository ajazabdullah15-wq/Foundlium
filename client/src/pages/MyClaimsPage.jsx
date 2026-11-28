import React, { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export function MyClaimsPage() {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadClaims = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get('/api/claims');
      setClaims(data.claims || []);
    } catch {
      setClaims([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  async function updateStatus(claimId, status) {
    try {
      await apiClient.put(`/api/claims/${claimId}`, {
        status,
        resolutionNote: `Updated to ${status} by ${user.name}`
      });
      setMessage(`Claim status updated to "${status}".`);
      loadClaims();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function withdrawClaim(claimId) {
    if (!window.confirm('Withdraw this ownership claim?')) return;
    try {
      await apiClient.delete(`/api/claims/${claimId}`);
      setMessage('Claim withdrawn.');
      loadClaims();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="container">
      <h2>My Claims &amp; Handovers</h2>
      <p style={{ color: 'var(--muted)' }}>
        Review claims you have submitted and verify incoming claims on items you reported.
      </p>

      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <p>Loading claims...</p>
      ) : claims.length === 0 ? (
        <div className="card">You do not have any active claims yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {claims.map((claim) => {
            const isItemOwner =
              claim.itemId &&
              (claim.itemId.reportedBy === user.id || user.role === 'admin');
            const isClaimant = claim.claimantId === user.id;

            return (
              <div key={claim._id} className="card">
                <div className="item-badges">
                  <span className={`badge badge-${claim.status === 'returned' ? 'resolved' : 'claimed'}`}>
                    {claim.status}
                  </span>
                  {claim.itemId && (
                    <span className={`badge badge-${claim.itemId.type}`}>
                      {claim.itemId.type}
                    </span>
                  )}
                </div>

                <h3 className="item-title">
                  {claim.itemId ? claim.itemId.title : 'Removed Item'}
                </h3>
                <p className="item-meta">
                  <strong>Claimant:</strong> {claim.claimantName} &middot;{' '}
                  <strong>Contact:</strong> {claim.contactInfo}
                </p>
                <p className="item-desc">
                  <strong>Verification proof:</strong> {claim.proofDetails}
                </p>
                {claim.resolutionNote && (
                  <p className="item-meta">
                    <strong>Note:</strong> {claim.resolutionNote}
                  </p>
                )}

                <div className="item-actions">
                  {isItemOwner && claim.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => updateStatus(claim._id, 'approved')}
                      >
                        Approve Claim
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => updateStatus(claim._id, 'rejected')}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {isItemOwner && claim.status === 'approved' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => updateStatus(claim._id, 'returned')}
                    >
                      Mark Item Returned
                    </button>
                  )}
                  {isClaimant && claim.status === 'pending' && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => withdrawClaim(claim._id)}
                    >
                      Withdraw Claim
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
