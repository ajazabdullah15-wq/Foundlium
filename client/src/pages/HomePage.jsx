import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../services/apiClient';
import { ItemCard } from '../components/ItemCard';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalLost: 0, totalFound: 0, totalResolved: 0 });
  const [recentItems, setRecentItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    apiClient
      .get('/api/items/stats')
      .then((data) => setStats(data))
      .catch(() => {});

    apiClient
      .get('/api/items')
      .then((data) => setRecentItems((data.items || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  function handleQuickSearch(e) {
    e.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/explore?search=${encodeURIComponent(query)}` : '/explore');
  }

  return (
    <div className="container">
      <section className="hero">
        <h1>Lost something? Foundlium helps bring it back.</h1>
        <p>
          Foundlium is a community-driven Lost and Found platform where people report missing
          belongings, post found items, verify ownership safely, and coordinate returns in real
          time.
        </p>

        <div className="hero-actions">
          <Link to="/report" className="btn btn-accent">
            Report a Lost or Found Item
          </Link>
          <Link to="/explore" className="btn btn-outline">
            Explore Listings
          </Link>
          <Link to="/community" className="btn btn-outline">
            Join Live Community
          </Link>
        </div>

        <form className="hero-search" onSubmit={handleQuickSearch}>
          <input
            type="text"
            placeholder="Search by item name, location, or description (e.g. wallet, keys, library)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Quick search lost and found items"
          />
          <button type="submit" className="btn btn-accent">
            Search
          </button>
        </form>
      </section>

      <section className="stats-grid" aria-label="Platform statistics">
        <div className="stat-card">
          <div className="stat-value">{stats.totalLost}</div>
          <div className="stat-label">Active Lost Reports</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalFound}</div>
          <div className="stat-label">Found Items Listed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalResolved}</div>
          <div className="stat-label">Items Reunited</div>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2>Recent Lost &amp; Found Reports</h2>
          <Link to="/explore" className="btn btn-outline btn-sm">
            View All Items
          </Link>
        </div>

        {recentItems.length === 0 ? (
          <div className="card">No items listed yet. Be the first to report an item.</div>
        ) : (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard
                key={item._id}
                item={item}
                currentUser={user}
                onClaim={() => navigate('/explore')}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
