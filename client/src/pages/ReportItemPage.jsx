import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../services/apiClient';

const CATEGORIES = ['Electronics', 'Documents', 'Keys', 'Bags', 'Pets', 'Clothing', 'Other'];

export function ReportItemPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState({
    title: '',
    type: 'lost',
    category: 'Electronics',
    location: '',
    dateOccurred: new Date().toISOString().slice(0, 10),
    description: '',
    contactHint: 'Message via Foundlium Claims',
    status: 'open'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editId) return;
    apiClient
      .get(`/api/items/${editId}`)
      .then((data) => {
        const item = data.item;
        setForm({
          title: item.title || '',
          type: item.type || 'lost',
          category: item.category || 'Other',
          location: item.location || '',
          dateOccurred: item.dateOccurred
            ? new Date(item.dateOccurred).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          description: item.description || '',
          contactHint: item.contactHint || '',
          status: item.status || 'open'
        });
      })
      .catch((err) => setError(err.message));
  }, [editId]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (editId) {
        await apiClient.put(`/api/items/${editId}`, form);
      } else {
        await apiClient.post('/api/items', form);
      }
      navigate('/explore');
    } catch (err) {
      setError(err.errors ? err.errors.join('. ') : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card form-card">
        <h2 style={{ marginTop: 0 }}>{editId ? 'Update Item Report' : 'Report a Lost or Found Item'}</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Share clear details so the right person can identify the item. Avoid posting sensitive
          ID numbers publicly.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="type">Report Type</label>
              <select id="type" name="type" value={form.type} onChange={handleChange}>
                <option value="lost">Lost Item</option>
                <option value="found">Found Item</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="title">Item Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Black Leather Wallet, Silver MacBook Charger"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="location">Location Lost / Found</label>
              <input
                id="location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Central Library 2nd Floor"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateOccurred">Date</label>
              <input
                id="dateOccurred"
                name="dateOccurred"
                type="date"
                value={form.dateOccurred}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe colour, brand, condition, or where it was handed in..."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contactHint">Verification / Handover Note</label>
              <input
                id="contactHint"
                name="contactHint"
                type="text"
                value={form.contactHint}
                onChange={handleChange}
                placeholder="e.g. Describe keychain colour to claim"
              />
            </div>

            {editId && (
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={form.status} onChange={handleChange}>
                  <option value="open">Open</option>
                  <option value="claimed">Claimed</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/explore')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editId ? 'Save Changes' : 'Publish Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
