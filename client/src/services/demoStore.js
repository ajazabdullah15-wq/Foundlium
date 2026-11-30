const DEMO_KEY = 'foundlium_demo_store_v1';

function createInitialDemoState() {
  const now = Date.now();
  return {
    users: [
      {
        id: 'demo-user-1',
        name: 'Muhammad Abdullah Ajaz',
        email: 'ajazabdullah15@gmail.com',
        password: 'password123',
        role: 'admin'
      },
      {
        id: 'demo-user-2',
        name: 'Sara Khan',
        email: 'sara@foundlium.local',
        password: 'password123',
        role: 'member'
      },
      {
        id: 'demo-user-3',
        name: 'Bilal Ahmed',
        email: 'bilal@foundlium.local',
        password: 'password123',
        role: 'member'
      }
    ],
    items: [
      {
        _id: 'item-1',
        title: 'Black Sony Wireless Headphones',
        type: 'found',
        category: 'Electronics',
        location: 'Main Campus Library - 2nd Floor',
        dateOccurred: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
        description:
          'Found inside a grey zip case near study table 14. Left with the library front desk for safekeeping.',
        contactHint: 'Submit a claim with the serial number or case mark',
        status: 'open',
        reportedBy: 'demo-user-2',
        reporterName: 'Sara Khan',
        createdAt: new Date(now - 1000 * 60 * 60 * 18).toISOString()
      },
      {
        _id: 'item-2',
        title: 'Brown Leather Wallet with Student ID',
        type: 'lost',
        category: 'Documents',
        location: 'City Bus Stop 4 - University Road',
        dateOccurred: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
        description:
          'Lost around 5:30 PM while boarding route 12. Contains university ID card and two transit cards.',
        contactHint: 'Reply via Foundlium Claims or Community board',
        status: 'open',
        reportedBy: 'demo-user-1',
        reporterName: 'Muhammad Abdullah Ajaz',
        createdAt: new Date(now - 1000 * 60 * 60 * 36).toISOString()
      },
      {
        _id: 'item-3',
        title: 'Silver House Keys with Blue Lanyard',
        type: 'found',
        category: 'Keys',
        location: 'Central Park North Gate',
        dateOccurred: new Date(now - 1000 * 60 * 60 * 60).toISOString(),
        description:
          'Set of three silver keys attached to a faded blue lanyard and a small brass tag.',
        contactHint: 'Describe the engraving on the brass tag',
        status: 'claimed',
        reportedBy: 'demo-user-3',
        reporterName: 'Bilal Ahmed',
        createdAt: new Date(now - 1000 * 60 * 60 * 60).toISOString()
      },
      {
        _id: 'item-4',
        title: 'Navy Canvas Backpack',
        type: 'lost',
        category: 'Bags',
        location: 'Engineering Block Cafeteria',
        dateOccurred: new Date(now - 1000 * 60 * 60 * 96).toISOString(),
        description:
          'Medium navy backpack holding two spiral notebooks, a calculator, and a stainless steel water bottle.',
        contactHint: 'Contact through Foundlium Claims',
        status: 'open',
        reportedBy: 'demo-user-2',
        reporterName: 'Sara Khan',
        createdAt: new Date(now - 1000 * 60 * 60 * 96).toISOString()
      },
      {
        _id: 'item-5',
        title: 'Casio Digital Watch',
        type: 'found',
        category: 'Other',
        location: 'Sports Complex Locker Area',
        dateOccurred: new Date(now - 1000 * 60 * 60 * 140).toISOString(),
        description:
          'Classic black strap digital watch found on bench near locker row B. Returned to owner after verification.',
        contactHint: 'Returned safely',
        status: 'resolved',
        reportedBy: 'demo-user-1',
        reporterName: 'Muhammad Abdullah Ajaz',
        createdAt: new Date(now - 1000 * 60 * 60 * 140).toISOString()
      }
    ],
    claims: [
      {
        _id: 'claim-1',
        itemId: 'item-3',
        claimantId: 'demo-user-1',
        claimantName: 'Muhammad Abdullah Ajaz',
        proofDetails:
          'The brass tag has the initials M.A. and apartment number 4B engraved on the back.',
        contactInfo: 'ajazabdullah15@gmail.com',
        status: 'approved',
        resolutionNote: 'Verified initials match. Handover arranged at Central Library reception.',
        createdAt: new Date(now - 1000 * 60 * 60 * 12).toISOString()
      }
    ],
    posts: [
      {
        _id: 'post-1',
        title: 'Keys handed in at Main Campus Security Desk',
        tag: 'Sighting',
        location: 'Main Campus Gate 2',
        content:
          'If anyone dropped a set of car keys near the parking barriers this morning, security staff confirmed they are holding them at the reception window.',
        authorId: 'demo-user-3',
        authorName: 'Bilal Ahmed',
        createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString(),
        replies: [
          {
            _id: 'rep-1',
            authorId: 'demo-user-2',
            authorName: 'Sara Khan',
            message: 'Thanks for sharing this! I will forward it to our class group.'
          }
        ]
      },
      {
        _id: 'post-2',
        title: 'Quick tip: Always check the cafe lost-property box first',
        tag: 'Tip',
        location: 'Engineering Block',
        content:
          'Staff clear tables every hour and move forgotten bottles, chargers, and notebooks into the labelled box behind the counter.',
        authorId: 'demo-user-2',
        authorName: 'Sara Khan',
        createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
        replies: []
      },
      {
        _id: 'post-3',
        title: 'Reunited with my Casio watch in under 24 hours!',
        tag: 'Success Story',
        location: 'Sports Complex',
        content:
          'Using the verification claim flow made meeting up safe and simple. Thank you to everyone checking Foundlium regularly.',
        authorId: 'demo-user-1',
        authorName: 'Muhammad Abdullah Ajaz',
        createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
        replies: []
      }
    ]
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure
  }
  const initial = createInitialDemoState();
  saveStore(initial);
  return initial;
}

function saveStore(state) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

function currentUserFromStorage() {
  try {
    const raw = localStorage.getItem('foundlium_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function makeError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function handleDemoRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, queryStr = ''] = path.split('?');
  const params = new URLSearchParams(queryStr);
  const store = loadStore();
  const user = currentUserFromStorage();

  // Auth routes
  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const found = store.users.find((u) => u.email === email && u.password === body.password);
    if (!found) throw makeError('Invalid email or password', 401);
    const safe = { id: found.id, name: found.name, email: found.email, role: found.role };
    return { user: safe, token: `demo-token-${found.id}` };
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    if (store.users.some((u) => u.email === email)) {
      throw makeError('An account with this email already exists', 409);
    }
    const created = {
      id: `demo-user-${Date.now()}`,
      name: (body.name || '').trim(),
      email,
      password: body.password,
      role: 'member'
    };
    store.users.push(created);
    saveStore(store);
    const safe = { id: created.id, name: created.name, email: created.email, role: created.role };
    return { user: safe, token: `demo-token-${created.id}` };
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!user) throw makeError('Authentication required', 401);
    return { user };
  }

  // Items routes
  if (pathname === '/api/items/stats' && method === 'GET') {
    return {
      totalLost: store.items.filter((i) => i.type === 'lost').length,
      totalFound: store.items.filter((i) => i.type === 'found').length,
      totalResolved: store.items.filter((i) => i.status === 'resolved').length
    };
  }

  if (pathname === '/api/items' && method === 'GET') {
    let list = [...store.items];
    const type = params.get('type');
    const category = params.get('category');
    const status = params.get('status');
    const search = (params.get('search') || '').trim().toLowerCase();

    if (type && ['lost', 'found'].includes(type)) list = list.filter((i) => i.type === type);
    if (category && category !== 'All') list = list.filter((i) => i.category === category);
    if (status && status !== 'All') list = list.filter((i) => i.status === status);
    if (search) {
      list = list.filter((i) =>
        `${i.title} ${i.location} ${i.description}`.toLowerCase().includes(search)
      );
    }
    return { items: list };
  }

  if (pathname === '/api/items' && method === 'POST') {
    if (!user) throw makeError('Please log in first', 401);
    const newItem = {
      _id: `item-${Date.now()}`,
      title: body.title,
      type: body.type,
      category: body.category,
      location: body.location,
      dateOccurred: body.dateOccurred || new Date().toISOString(),
      description: body.description,
      contactHint: body.contactHint || 'Message via Foundlium Claims',
      status: 'open',
      reportedBy: user.id,
      reporterName: user.name,
      createdAt: new Date().toISOString()
    };
    store.items.unshift(newItem);
    saveStore(store);
    return { item: newItem };
  }

  const itemMatch = pathname.match(/^\/api\/items\/([^/]+)$/);
  if (itemMatch) {
    const id = itemMatch[1];
    const idx = store.items.findIndex((i) => i._id === id);
    if (idx === -1) throw makeError('Item not found', 404);
    if (method === 'GET') return { item: store.items[idx] };
    if (method === 'PUT') {
      store.items[idx] = { ...store.items[idx], ...body };
      saveStore(store);
      return { item: store.items[idx] };
    }
    if (method === 'DELETE') {
      store.items.splice(idx, 1);
      saveStore(store);
      return { message: 'Item deleted', id };
    }
  }

  // Claims routes
  if (pathname === '/api/claims' && method === 'GET') {
    if (!user) throw makeError('Please log in first', 401);
    const hydrated = store.claims.map((c) => ({
      ...c,
      itemId: store.items.find((i) => i._id === c.itemId) || null
    }));
    return { claims: hydrated };
  }

  if (pathname === '/api/claims' && method === 'POST') {
    if (!user) throw makeError('Please log in first', 401);
    const newClaim = {
      _id: `claim-${Date.now()}`,
      itemId: body.itemId,
      claimantId: user.id,
      claimantName: user.name,
      proofDetails: body.proofDetails,
      contactInfo: body.contactInfo,
      status: 'pending',
      resolutionNote: '',
      createdAt: new Date().toISOString()
    };
    store.claims.unshift(newClaim);
    saveStore(store);
    return { claim: newClaim };
  }

  const claimMatch = pathname.match(/^\/api\/claims\/([^/]+)$/);
  if (claimMatch) {
    const id = claimMatch[1];
    const idx = store.claims.findIndex((c) => c._id === id);
    if (idx === -1) throw makeError('Claim not found', 404);
    if (method === 'PUT') {
      store.claims[idx] = { ...store.claims[idx], ...body };
      const itemIdx = store.items.findIndex((i) => i._id === store.claims[idx].itemId);
      if (itemIdx !== -1) {
        if (body.status === 'approved') store.items[itemIdx].status = 'claimed';
        if (body.status === 'returned') store.items[itemIdx].status = 'resolved';
      }
      saveStore(store);
      return { claim: store.claims[idx] };
    }
    if (method === 'DELETE') {
      store.claims.splice(idx, 1);
      saveStore(store);
      return { message: 'Claim withdrawn', id };
    }
  }

  // Community routes
  if (pathname === '/api/community' && method === 'GET') {
    const tag = params.get('tag');
    const posts = tag && tag !== 'All' ? store.posts.filter((p) => p.tag === tag) : store.posts;
    return { posts };
  }

  if (pathname === '/api/community' && method === 'POST') {
    if (!user) throw makeError('Please log in first', 401);
    const newPost = {
      _id: `post-${Date.now()}`,
      title: body.title,
      tag: body.tag || 'Question',
      location: body.location || 'General',
      content: body.content,
      authorId: user.id,
      authorName: user.name,
      createdAt: new Date().toISOString(),
      replies: []
    };
    store.posts.unshift(newPost);
    saveStore(store);
    return { post: newPost };
  }

  const replyMatch = pathname.match(/^\/api\/community\/([^/]+)\/replies$/);
  if (replyMatch && method === 'POST') {
    if (!user) throw makeError('Please log in first', 401);
    const post = store.posts.find((p) => p._id === replyMatch[1]);
    if (!post) throw makeError('Post not found', 404);
    post.replies.push({
      _id: `rep-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      message: body.message
    });
    saveStore(store);
    return { post };
  }

  const postMatch = pathname.match(/^\/api\/community\/([^/]+)$/);
  if (postMatch && method === 'DELETE') {
    const idx = store.posts.findIndex((p) => p._id === postMatch[1]);
    if (idx !== -1) {
      store.posts.splice(idx, 1);
      saveStore(store);
    }
    return { message: 'Post deleted', id: postMatch[1] };
  }

  throw makeError('Demo route not found', 404);
}
