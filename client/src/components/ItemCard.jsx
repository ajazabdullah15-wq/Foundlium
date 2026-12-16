import React from 'react';

export function ItemCard({ item, currentUser, onClaim, onEdit, onDelete }) {
  const isReporter =
    currentUser &&
    (currentUser.id === item.reportedBy || currentUser.id === item.reportedBy?._id);
  const canManage = Boolean(isReporter || (currentUser && currentUser.role === 'admin'));

  const dateLabel = item.dateOccurred
    ? new Date(item.dateOccurred).toLocaleDateString()
    : 'Recently';

  return (
    <article className="card item-card" data-testid="item-card">
      <div>
        <div className="item-badges">
          <span className={`badge badge-${item.type}`}>{item.type}</span>
          <span className={`badge badge-${item.status}`}>{item.status}</span>
          <span className="badge badge-category">{item.category}</span>
        </div>

        <h3 className="item-title">{item.title}</h3>
        <p className="item-meta">
          <strong>Location:</strong> {item.location}
        </p>
        <p className="item-meta">
          <strong>Date:</strong> {dateLabel} &middot; <strong>By:</strong> {item.reporterName}
        </p>
        <p className="item-desc">{item.description}</p>
        {item.contactHint && (
          <p className="item-meta">
            <strong>Handover note:</strong> {item.contactHint}
          </p>
        )}
      </div>

      <div className="item-actions">
        {!isReporter && item.status !== 'resolved' && onClaim && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onClaim(item)}>
            {item.type === 'found' ? 'Claim This Item' : 'I Found This'}
          </button>
        )}
        {canManage && onEdit && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onEdit(item)}>
            Edit
          </button>
        )}
        {canManage && onDelete && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(item._id)}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
