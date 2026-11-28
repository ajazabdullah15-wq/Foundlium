const bcrypt = require('bcryptjs');
const { getModels } = require('./models/registry');

async function seedDemoData() {
  const { User, Item, Claim, CommunityPost } = getModels();
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const passwordHash = await bcrypt.hash('password123', 10);

  const [abdullah, sara, bilal] = await User.create([
    {
      name: 'Muhammad Abdullah Ajaz',
      email: 'ajazabdullah15@gmail.com',
      passwordHash,
      role: 'admin'
    },
    {
      name: 'Sara Khan',
      email: 'sara@foundlium.local',
      passwordHash,
      role: 'member'
    },
    {
      name: 'Bilal Ahmed',
      email: 'bilal@foundlium.local',
      passwordHash,
      role: 'member'
    }
  ]);

  const createdItems = await Item.create([
    {
      title: 'Black Sony Wireless Headphones',
      type: 'found',
      category: 'Electronics',
      location: 'Main Campus Library - 2nd Floor',
      dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 18),
      description: 'Found inside a grey zip case near study table 14. Left with the library front desk for safekeeping.',
      contactHint: 'Submit a claim with the serial number or case mark',
      status: 'open',
      reportedBy: sara._id,
      reporterName: sara.name
    },
    {
      title: 'Brown Leather Wallet with Student ID',
      type: 'lost',
      category: 'Documents',
      location: 'City Bus Stop 4 - University Road',
      dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 36),
      description: 'Lost around 5:30 PM while boarding route 12. Contains university ID card and two transit cards.',
      contactHint: 'Reply via Foundlium Claims or Community board',
      status: 'open',
      reportedBy: abdullah._id,
      reporterName: abdullah.name
    },
    {
      title: 'Silver House Keys with Blue Lanyard',
      type: 'found',
      category: 'Keys',
      location: 'Central Park North Gate',
      dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 60),
      description: 'Set of three silver keys attached to a faded blue lanyard and a small brass tag.',
      contactHint: 'Describe the engraving on the brass tag',
      status: 'claimed',
      reportedBy: bilal._id,
      reporterName: bilal.name
    },
    {
      title: 'Navy Canvas Backpack',
      type: 'lost',
      category: 'Bags',
      location: 'Engineering Block Cafeteria',
      dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 96),
      description: 'Medium navy backpack holding two spiral notebooks, a calculator, and a stainless steel water bottle.',
      contactHint: 'Contact through Foundlium Claims',
      status: 'open',
      reportedBy: sara._id,
      reporterName: sara.name
    },
    {
      title: 'Casio Digital Watch',
      type: 'found',
      category: 'Other',
      location: 'Sports Complex Locker Area',
      dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 140),
      description: 'Classic black strap digital watch found on bench near locker row B. Returned to owner after verification.',
      contactHint: 'Returned safely',
      status: 'resolved',
      reportedBy: abdullah._id,
      reporterName: abdullah.name
    }
  ]);

  await Claim.create([
    {
      itemId: createdItems[2]._id,
      claimantId: abdullah._id,
      claimantName: abdullah.name,
      proofDetails: 'The brass tag has the initials M.A. and apartment number 4B engraved on the back.',
      contactInfo: 'ajazabdullah15@gmail.com',
      status: 'approved',
      resolutionNote: 'Verified initials match. Handover arranged at Central Library reception.'
    }
  ]);

  await CommunityPost.create([
    {
      title: 'Keys handed in at Main Campus Security Desk',
      tag: 'Sighting',
      location: 'Main Campus Gate 2',
      content: 'If anyone dropped a set of car keys near the parking barriers this morning, security staff confirmed they are holding them at the reception window.',
      authorId: bilal._id,
      authorName: bilal.name,
      replies: [
        {
          authorId: sara._id,
          authorName: sara.name,
          message: 'Thanks for sharing this! I will forward it to our class group.'
        }
      ]
    },
    {
      title: 'Quick tip: Always check the café lost-property box first',
      tag: 'Tip',
      location: 'Engineering Block',
      content: 'Staff clear tables every hour and move forgotten bottles, chargers, and notebooks into the labelled box behind the counter.',
      authorId: sara._id,
      authorName: sara.name,
      replies: []
    },
    {
      title: 'Reunited with my Casio watch in under 24 hours!',
      tag: 'Success Story',
      location: 'Sports Complex',
      content: 'Using the verification claim flow made meeting up safe and simple. Thank you to everyone checking Foundlium regularly.',
      authorId: abdullah._id,
      authorName: abdullah.name,
      replies: []
    }
  ]);

  console.log('Seeded Foundlium demo data');
}

module.exports = { seedDemoData };
