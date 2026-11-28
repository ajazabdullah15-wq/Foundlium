import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ItemCard } from '../components/ItemCard';
import { ClaimModal } from '../components/ClaimModal';

const CATEGORIES = ['All', 'Electronics', 'Documents', 'Keys', 'Bags', 'Pets', 'Clothing', 'Other'];
const STATUSES = ['All', 'open', 'claimed', 'resolved'];

export function ExplorePage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [claimTarget, setClaimTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (category !== 'All') params.set('category', category);
      if (status !== 'All') params.set('status', status);
      if (search.trim()) params.set('search', search.trim());

      const queryStr = params.toString();
      const data = await apiClient.get(`/api/items${queryStr ? `?${queryStr}` : ''}`);
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, category, status, search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => fetchItems();
    socket.on('item:created', refresh);
    socket.on('item:updated', refresh);
    socket.on('item:deleted', refresh);
    return () => {
      socket.off('item:created', refresh);
      socket.off('item:updated', refresh);
      socket.off('item:deleted', refresh);
    };
  }, [socket, fetchItems]);

  function handleClaimClick(item) {
    if (!user) {
      navigate('/login');
      return;
    }
    setClaimTarget(item);
  }

  function handleEditClick(item) {
    navigate(`/report?edit=${item._id}`);
  }

  async function handleDeleteClick(id) {
    const confirmed = window.confirm('Are you sure you want to delete this item report?');
    if (!confirmed) return;

    try {
      await apiClient.delete(`/api/items/${id}`);
      setFeedback('Item deleted successfully.');
      fetchItems();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <h2>Explore Lost &amp; Found Items</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
            Browse reported items in real time. Filter by lost/found status, category, or keyword.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/report')}>
          + Report an Item
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="filter-panel">
        <div className="segmented-toggle" role="group" aria-label="Filter by report type">
          {['all', 'lost', 'found'].map((t) => (
            <button
              key={t}
              type="button"
              className={`segmented-btn ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'all' ? 'All Items' : t === 'lost' ? 'Lost Only' : 'Found Only'}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <input
            type="text"
            placeholder="Search title, location, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search items"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setTypeFilter('all');
              setCategory('All');
              setStatus('All');
              setSearch('');
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading items...</p>
      ) : items.length === 0 ? (
        <div className="card">No matching items found. Try adjusting your filters.</div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <ItemCard
              key={item._id}
              item={item}
              currentUser={user}
              onClaim={handleClaimClick}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {claimTarget && (
        <ClaimModal
          item={claimTarget}
          onClose={() => setClaimTarget(null)}
          onSuccess={() => {
            setFeedback('Claim submitted! Track its progress in My Claims.');
            fetchItems();
          }}
        />
      )}
    </div>
  );
}
