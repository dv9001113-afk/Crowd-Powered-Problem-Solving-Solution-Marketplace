/**
 * Database Seeds
 * Populates the database with sample problems and users for development/testing
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Problem = require('./models/Problem');
const Solution = require('./models/Solution');
const connectDB = require('./config/db');

const sampleUsers = [
  {
    name: 'You',
    email: 'dv060708@gmail.com',
    password: '123456789',
    role: 'creator',
    bio: 'Problem creator and solution explorer.',
    stats: {
      problemsPosted: 0,
      solutionsSubmitted: 0,
      totalPoints: 0,
      badges: 0,
    },
  },
  {
    name: 'Alice Chen',
    email: 'alice@example.com',
    password: 'password123',
    role: 'creator',
    bio: 'Tech enthusiast and problem creator exploring innovative solutions.',
    stats: {
      problemsPosted: 5,
      solutionsSubmitted: 2,
      totalPoints: 450,
      badges: 3,
    },
  },
  {
    name: 'Bob Johnson',
    email: 'bob@example.com',
    password: 'password123',
    role: 'solver',
    bio: 'Full-stack developer passionate about solving real-world problems.',
    stats: {
      problemsPosted: 0,
      solutionsSubmitted: 12,
      totalPoints: 1250,
      badges: 5,
    },
  },
  {
    name: 'Carol Martinez',
    email: 'carol@example.com',
    password: 'password123',
    role: 'solver',
    bio: 'AI/ML specialist looking for challenging problems to solve.',
    stats: {
      problemsPosted: 0,
      solutionsSubmitted: 8,
      totalPoints: 890,
      badges: 4,
    },
  },
  {
    name: 'David Park',
    email: 'david@example.com',
    password: 'password123',
    role: 'creator',
    bio: 'Startup founder posting business challenges.',
    stats: {
      problemsPosted: 3,
      solutionsSubmitted: 1,
      totalPoints: 320,
      badges: 2,
    },
  },
  {
    name: 'Emma Wilson',
    email: 'emma@example.com',
    password: 'password123',
    role: 'solver',
    bio: 'DevOps engineer with expertise in cloud infrastructure.',
    stats: {
      problemsPosted: 0,
      solutionsSubmitted: 15,
      totalPoints: 1520,
      badges: 6,
    },
  },
];

const sampleSolutions = [
  {
    // Solutions for problem 0 (Real-Time Collaborative Code Editor)
    problemIndex: 0,
    authorIndex: 1, // Bob Johnson
    content: `I've built a collaborative code editor using WebSocket and Operational Transformation (OT). Here's the architecture:

**Backend (Node.js + Socket.io):**
- Real-time synchronization using OT algorithm
- Document versioning to track all changes
- User presence tracking (who's editing)

**Frontend (React + Monaco Editor):**
- Local changes applied immediately for responsiveness
- Remote changes merged using OT
- User cursors visible as colored markers

**Key Features:**
- Supports JavaScript, Python, Java, C++, Go
- Syntax highlighting via Monaco Editor
- Collaborative undo/redo
- Session persistence

**Performance:**
- Handles 50+ concurrent users
- <100ms latency on LAN
- Efficient diff algorithm reduces bandwidth

The code is production-ready and includes comprehensive test coverage.`,
    status: 'accepted',
    upvotes: 45,
    downvotes: 2,
  },
  {
    problemIndex: 0,
    authorIndex: 2, // Carol Martinez
    content: `Alternative approach using CRDT (Conflict-free Replicated Data Type) instead of OT:

**Advantages of CRDT:**
- Simpler to implement than OT
- No central server needed (peer-to-peer ready)
- Better for offline scenarios
- Automatic conflict resolution

**Implementation:**
- Using Yjs library for CRDT implementation
- WebRTC for peer connections
- IndexedDB for offline storage

**Demo:** Working prototype with 10+ concurrent users tested successfully.

This approach is more resilient and scales better for very large documents.`,
    status: 'pending',
    upvotes: 28,
    downvotes: 1,
  },
  {
    // Solutions for problem 1 (Scalable Chat Application)
    problemIndex: 1,
    authorIndex: 4, // Emma Wilson
    content: `Complete system design for 1M concurrent users:

**Architecture:**
- Message Queue: Redis/RabbitMQ for load distribution
- Chat Servers: Horizontal scaling with load balancer
- Database: MongoDB sharded by user ID
- Cache Layer: Redis for active conversations
- Message Store: Elasticsearch for search
- CDN: For media delivery

**Scaling Strategy:**
- Microservices: Auth, Chat, Notifications, Search
- Database sharding across regions
- Connection pooling (2000 connections per server)
- Circuit breakers for resilience

**Performance Metrics:**
- Sub-100ms message latency
- 99.99% uptime SLA
- Handles 100K messages/second

Includes Kubernetes deployment configs and monitoring setup.`,
    status: 'accepted',
    upvotes: 52,
    downvotes: 0,
  },
  {
    // Solutions for problem 4 (Optimize Database Query)
    problemIndex: 4,
    authorIndex: 1, // Bob Johnson
    content: `Query optimization reduced execution from 45s to 0.8s:

**Original Query Issues:**
- Full collection scan (50M documents)
- Multiple lookups causing n+1 problem
- Inefficient grouping
- No indexes

**Optimizations Applied:**
1. Created composite index on (age, createdAt)
2. Used $match early to filter 80% of docs
3. Replaced $lookup with $facet
4. Used $group with $first instead of full documents

**New Query Structure:**
\`\`\`javascript
db.collection.aggregate([
  { $match: { age: { $gt: 25 } } },  // Filter early
  { $lookup: { from: 'profiles', localField: '_id', foreignField: 'userId', as: 'profile' } },
  { $unwind: '$profile' },
  { $group: { _id: '$profile.country', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])
\`\`\`

**Results:**
- Execution time: 0.8s (down from 45s)
- Memory usage: 25MB (down from 200MB)
- Can handle 100M+ documents

Includes MongoDB profiler output and benchmark tests.`,
    status: 'accepted',
    upvotes: 67,
    downvotes: 3,
  },
  {
    problemIndex: 4,
    authorIndex: 2, // Carol Martinez
    content: `Another approach using MongoDB's aggregation framework:

Using \`$facet\` for parallel aggregations and \`allowDiskUse\` for large datasets:

\`\`\`javascript
db.collection.aggregate([
  { $match: { age: { $gt: 25 } } },
  { $facet: { ... } }
],
{ allowDiskUse: true }
)
\`\`\`

This also achieved 1.2s execution time with simpler code.`,
    status: 'pending',
    upvotes: 18,
    downvotes: 5,
  },
];

const sampleProblems = [
  {
    title: 'Build a Real-Time Collaborative Code Editor',
    description:
      'Create a web-based code editor that allows multiple users to edit code simultaneously with real-time synchronization. Must support syntax highlighting, multiple languages, and user cursors visibility. Requirements: WebSocket support, operational transformation for conflict resolution, and support for at least 5 programming languages.',
    tags: ['javascript', 'typescript', 'nodejs', 'realtime'],
    difficulty: 'advanced',
    bountyPoints: 500,
    status: 'open',
  },
  {
    title: 'Design a Scalable Chat Application Architecture',
    description:
      'Architect a chat application that can handle 1 million concurrent users. Design should include message queuing, database optimization, caching strategies, and load balancing. Provide detailed system design document with trade-offs analysis.',
    tags: ['system-design', 'nodejs', 'devops', 'database'],
    difficulty: 'expert',
    bountyPoints: 800,
    status: 'open',
  },
  {
    title: 'Implement Machine Learning Model for Image Classification',
    description:
      'Build a deep learning model to classify 10,000 animal images into 100 different species. Model should achieve >95% accuracy on test set. Provide training pipeline, model evaluation metrics, and deployment-ready code.',
    tags: ['python', 'ai', 'machine-learning', 'tensorflow'],
    difficulty: 'advanced',
    bountyPoints: 600,
    status: 'open',
  },
  {
    title: 'Create an End-to-End Encrypted Messaging Platform',
    description:
      'Develop a secure messaging platform with end-to-end encryption. Implement E2E encryption using established cryptography, message signing, and key exchange protocols. Must pass security audit.',
    tags: ['security', 'encryption', 'nodejs', 'crypto'],
    difficulty: 'expert',
    bountyPoints: 1000,
    status: 'in_progress',
  },
  {
    title: 'Optimize Database Query Performance',
    description:
      'We have a MongoDB query that scans 50M documents and takes 45 seconds. Optimize this to < 2 seconds. Query details: $match on user age > 25, $lookup with profiles collection, $group by country, $sort by count.',
    tags: ['database', 'mongodb', 'sql', 'optimization'],
    difficulty: 'intermediate',
    bountyPoints: 300,
    status: 'open',
  },
  {
    title: 'Build DevOps CI/CD Pipeline for Kubernetes',
    description:
      'Create a complete CI/CD pipeline for deploying containerized applications to Kubernetes. Include automated testing, image building, registry push, and blue-green deployment strategy.',
    tags: ['devops', 'kubernetes', 'docker', 'ci-cd'],
    difficulty: 'advanced',
    bountyPoints: 550,
    status: 'open',
  },
  {
    title: 'Design a Blockchain-Based Authentication System',
    description:
      'Create a decentralized authentication system using blockchain technology. Should support NFT-based identity verification and smart contract validation.',
    tags: ['blockchain', 'security', 'web3', 'solidity'],
    difficulty: 'expert',
    bountyPoints: 900,
    status: 'open',
  },
  {
    title: 'Frontend Performance Optimization Challenge',
    description:
      'Optimize a React application bundle. Current bundle size is 2.5MB. Target: <500KB. Must maintain all functionality and pass Lighthouse performance audit with score >90.',
    tags: ['javascript', 'react', 'performance', 'frontend'],
    difficulty: 'intermediate',
    bountyPoints: 400,
    status: 'open',
  },
  {
    title: 'Implement Mobile App Push Notification System',
    description:
      'Build a scalable push notification system for iOS and Android. Support segmentation, scheduling, A/B testing, and delivery analytics. Must handle 100K notifications per minute.',
    tags: ['mobile', 'nodejs', 'firebase', 'backend'],
    difficulty: 'advanced',
    bountyPoints: 650,
    status: 'open',
  },
  {
    title: 'Create Intelligent Recommendation Engine',
    description:
      'Build a recommendation engine using collaborative filtering and content-based filtering. Should provide personalized product recommendations with >80% accuracy. Include cold-start problem solution.',
    tags: ['python', 'ai', 'machine-learning', 'data-science'],
    difficulty: 'advanced',
    bountyPoints: 700,
    status: 'open',
  },
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to DB
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Clear existing data (DISABLED for persistence)
    // await User.deleteMany({});
    // await Problem.deleteMany({});
    // await Solution.deleteMany({});
    // console.log('🗑️  Cleared existing data');

    // Create users (skip if already exists)
    const createdUsers = [];
    for (const userData of sampleUsers) {
      try {
        const existingUser = await User.findOne({ email: userData.email });
        if (existingUser) {
          console.log(`⏭️  User ${userData.email} already exists, skipping...`);
          createdUsers.push(existingUser);
        } else {
          const hashedPassword = await bcrypt.hash(userData.password, 10);
          const user = { ...userData, password: hashedPassword };
          const newUser = await User.create(user);
          createdUsers.push(newUser);
          console.log(`👤 Created user: ${userData.email}`);
        }
      } catch (err) {
        console.error(`❌ Error creating user ${userData.email}:`, err.message);
      }
    }
    console.log(`👥 Processed ${createdUsers.length} users`);

    // Create problems (assign to creators, skip if already exists)
    const creators = createdUsers.filter((u) => u.role === 'creator');
    const createdProblems = [];
    for (let idx = 0; idx < sampleProblems.length; idx++) {
      const prob = sampleProblems[idx];
      try {
        const existingProblem = await Problem.findOne({ title: prob.title });
        if (existingProblem) {
          console.log(`⏭️  Problem "${prob.title}" already exists, skipping...`);
          createdProblems.push(existingProblem);
        } else {
          const newProblem = await Problem.create({
            ...prob,
            creator: creators[idx % creators.length]._id,
          });
          createdProblems.push(newProblem);
          console.log(`📋 Created problem: ${prob.title}`);
        }
      } catch (err) {
        console.error(`❌ Error creating problem "${prob.title}":`, err.message);
      }
    }
    console.log(`📋 Processed ${createdProblems.length} sample problems`);

    // Create solutions (skip if already exists for same problem and author)
    const createdSolutions = [];
    for (const sol of sampleSolutions) {
      try {
        const problemId = createdProblems[sol.problemIndex]._id;
        const authorId = createdUsers[sol.authorIndex]._id;

        const existingSolution = await Solution.findOne({
          problem: problemId,
          author: authorId
        });

        if (existingSolution) {
          console.log(`⏭️  Solution for problem ${sol.problemIndex} by author ${sol.authorIndex} already exists, skipping...`);
          createdSolutions.push(existingSolution);
        } else {
          const newSolution = await Solution.create({
            problem: problemId,
            author: authorId,
            content: sol.content,
            status: sol.status,
            upvotes: sol.upvotes,
            downvotes: sol.downvotes,
            netVotes: sol.upvotes - sol.downvotes,
            rankScore: (sol.upvotes - sol.downvotes) * 2 + (sol.status === 'accepted' ? 50 : 0),
          });
          createdSolutions.push(newSolution);
          console.log(`💡 Created solution for problem ${sol.problemIndex}`);
        }
      } catch (err) {
        console.error(`❌ Error creating solution for problem ${sol.problemIndex}:`, err.message);
      }
    }
    console.log(`💡 Processed ${createdSolutions.length} sample solutions`);

    console.log('\n✨ Database seeding completed successfully!');
    console.log('\nSample Credentials:');
    console.log('─────────────────────');
    sampleUsers.forEach((user) => {
      console.log(`📧 ${user.email} (${user.role}) - password: ${user.password}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
