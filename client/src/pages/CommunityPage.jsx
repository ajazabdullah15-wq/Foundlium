import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const TAGS = ['All', 'Sighting', 'Tip', 'Success Story', 'Question'];

export function CommunityPage() {
  const { user } = useAuth();
  const { socket, onlineCount } = useSocket();

  const [posts, setPosts] = useState([]);
  const [selectedTag, setSelectedTag] = useState('All');
  const [postForm, setPostForm] = useState({
    title: '',
    tag: 'Sighting',
    location: '',
    content: ''
  });
  const [replyText, setReplyText] = useState({});
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState('');

  const loadPosts = useCallback(async () => {
    try {
      const query = selectedTag !== 'All' ? `?tag=${encodeURIComponent(selectedTag)}` : '';
      const data = await apiClient.get(`/api/community${query}`);
      setPosts(data.posts || []);
    } catch {
      setPosts([]);
    }
  }, [selectedTag]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleHistory = (history) => setChatMessages(history || []);
    const handleChatMessage = (msg) => setChatMessages((prev) => [...prev, msg]);
    const refreshPosts = () => loadPosts();

    socket.on('chat:history', handleHistory);
    socket.on('chat:message', handleChatMessage);
    socket.on('community:postCreated', refreshPosts);
    socket.on('community:postUpdated', refreshPosts);
    socket.on('community:postDeleted', refreshPosts);

    return () => {
      socket.off('chat:history', handleHistory);
      socket.off('chat:message', handleChatMessage);
      socket.off('community:postCreated', refreshPosts);
      socket.off('community:postUpdated', refreshPosts);
      socket.off('community:postDeleted', refreshPosts);
    };
  }, [socket, loadPosts]);

  async function handleCreatePost(e) {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/api/community', postForm);
      setPostForm({ title: '', tag: 'Sighting', location: '', content: '' });
      loadPosts();
    } catch (err) {
      setError(err.errors ? err.errors.join('. ') : err.message);
    }
  }

  async function handleReplySubmit(e, postId) {
    e.preventDefault();
    const message = (replyText[postId] || '').trim();
    if (!message) return;
    try {
      await apiClient.post(`/api/community/${postId}/replies`, { message });
      setReplyText((prev) => ({ ...prev, [postId]: '' }));
      loadPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeletePost(postId) {
    if (!window.confirm('Delete this community post?')) return;
    try {
      await apiClient.delete(`/api/community/${postId}`);
      loadPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSendChat(e) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !socket) return;
    socket.emit('chat:message', {
      sender: user ? user.name : 'Guest Visitor',
      text
    });
    setChatInput('');
  }

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <h2>Foundlium Community</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
            Share sightings, post helpful tips, or chat live with other users online right now.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="community-layout">
        <div>
          {user ? (
            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ marginTop: 0 }}>Start a Community Post</h3>
              <form onSubmit={handleCreatePost}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="post-title">Title</label>
                    <input
                      id="post-title"
                      type="text"
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      placeholder="e.g. Keys handed in at Bus Terminal"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="post-tag">Tag</label>
                    <select
                      id="post-tag"
                      value={postForm.tag}
                      onChange={(e) => setPostForm({ ...postForm, tag: e.target.value })}
                    >
                      {TAGS.filter((t) => t !== 'All').map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="post-location">Area / Location</label>
                  <input
                    id="post-location"
                    type="text"
                    value={postForm.location}
                    onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
                    placeholder="e.g. Main Campus, City Centre"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="post-content">Message</label>
                  <textarea
                    id="post-content"
                    value={postForm.content}
                    onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                    placeholder="Write details that could help others..."
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Publish Post
                </button>
              </form>
            </div>
          ) : (
            <div className="card" style={{ marginBottom: '20px' }}>
              <Link to="/login">Log in</Link> or <Link to="/register">sign up</Link> to publish
              community posts and reply to threads.
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`btn btn-sm ${selectedTag === tag ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {posts.map((post) => {
              const canDelete =
                user && (user.id === post.authorId || user.role === 'admin');
              return (
                <article key={post._id} className="card">
                  <div className="item-badges">
                    <span className="badge badge-category">{post.tag}</span>
                    <span className="item-meta">{post.location}</span>
                  </div>
                  <h3 className="item-title">{post.title}</h3>
                  <p className="item-meta">
                    Posted by <strong>{post.authorName}</strong> &middot;{' '}
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  <p className="item-desc">{post.content}</p>

                  {canDelete && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeletePost(post._id)}
                    >
                      Delete Post
                    </button>
                  )}

                  <div className="reply-list">
                    {(post.replies || []).map((reply) => (
                      <div key={reply._id} className="reply-item">
                        <strong>{reply.authorName}:</strong> {reply.message}
                      </div>
                    ))}
                    {user && (
                      <form
                        onSubmit={(e) => handleReplySubmit(e, post._id)}
                        style={{ display: 'flex', gap: '8px', marginTop: '8px' }}
                      >
                        <input
                          type="text"
                          placeholder="Write a helpful reply..."
                          value={replyText[post._id] || ''}
                          onChange={(e) =>
                            setReplyText((prev) => ({ ...prev, [post._id]: e.target.value }))
                          }
                        />
                        <button type="submit" className="btn btn-outline btn-sm">
                          Reply
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="card chat-box" aria-label="Live community chat">
          <div className="section-header" style={{ marginBottom: '10px' }}>
            <h3 style={{ margin: 0 }}>Live Community Chat</h3>
            <span className="online-pill">{onlineCount} online</span>
          </div>
          <p className="item-meta" style={{ marginTop: 0 }}>
            Real-time WebSocket channel shared across all active visitors.
          </p>

          <div className="chat-messages">
            {chatMessages.length === 0 ? (
              <p className="item-meta">
                No messages yet. Say hello or ask if anyone spotted a lost item!
              </p>
            ) : (
              chatMessages.map((msg) => (
                <div key={msg.id} className="chat-message">
                  <div className="chat-meta">
                    <strong>{msg.sender}</strong> &middot;{' '}
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                  <div>{msg.text}</div>
                </div>
              ))
            )}
          </div>

          <form className="chat-form" onSubmit={handleSendChat}>
            <input
              type="text"
              placeholder="Send a live message..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              aria-label="Live chat message"
            />
            <button type="submit" className="btn btn-accent btn-sm">
              Send
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
