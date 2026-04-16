# ⚡ Obsidian Search — Redis-Powered Search Engine

A high-performance search engine integrated with a **custom-built Redis clone from scratch**. No libraries. No shortcuts. Pure Node.js implementation of an in-memory key-value store with LRU eviction, AOF persistence, and real-time Pub/Sub — all wired into a full-stack search application.

![Obsidian Search UI](https://img.shields.io/badge/UI-Glassmorphism-blueviolet?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)

---

## 🧠 Why I Built This

Most developers use Redis as a black box — `npm install redis` and move on. I wanted to understand **how Redis actually works under the hood**:

- How does LRU eviction achieve O(1) time complexity?
- How does AOF persistence replay commands to rebuild state?
- How do TCP sockets handle concurrent client connections?
- How does Pub/Sub deliver real-time messages across processes?

So I built the entire thing from scratch and integrated it into a real-world search engine to prove it works.

---

## ✨ Features

### Custom Redis Clone
| Feature | Implementation |
|---------|---------------|
| **Key-Value Store** | `Map`-based store with SET, GET, DEL, KEYS |
| **LRU Eviction** | Doubly Linked List + HashMap — O(1) for all operations |
| **TTL Expiry** | Hybrid strategy: lazy expiry on GET + active sweep every 5s |
| **AOF Persistence** | Append-only file with full replay on server restart |
| **Pub/Sub** | Channel-based messaging over raw TCP sockets |
| **TCP Server** | Raw `net` module — no HTTP, no Express, just sockets |
| **KEYS Pattern** | Supports `KEYS *` and `KEYS prefix*` glob matching |

### Search Engine
| Feature | Detail |
|---------|--------|
| **MongoDB Backend** | Full-text regex search on document titles |
| **Redis Caching** | Search results cached with 60s TTL |
| **Cache Hit/Miss** | Real-time status indicator in the UI |
| **Trending Analytics** | Pub/Sub tracks every search query in real-time |
| **Debounced Search** | 300ms debounce prevents API flooding |

### Premium UI
| Feature | Detail |
|---------|--------|
| **Glassmorphism** | Frosted glass cards with backdrop blur |
| **Animated Orbs** | Floating gradient background animations |
| **Live Trending** | Auto-refreshing trending section (every 5s) |
| **Micro-animations** | Staggered result entries, hover effects, glow pulses |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND                           │
│               Glassmorphism UI (Vite)                       │
│                  localhost:5173                              │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (REST API)
                           ▼
┌──────────────────────────────────────────────────────────────┐
│                    EXPRESS SERVER                             │
│                    localhost:5000                             │
│              /search  /trending  /health                     │
└────────┬──────────────────┬───────────────────┬──────────────┘
         │ TCP :6380        │ TCP :6380         │ MongoDB
         ▼                  ▼                   ▼
┌────────────────┐ ┌────────────────┐  ┌────────────────┐
│  REDIS CLONE   │ │   TRENDING     │  │    MONGODB      │
│  TCP SERVER    │ │   SUBSCRIBER   │  │    searchDB     │
│                │ │                │  │                 │
│  ┌──────────┐  │ │  Listens for   │  │  Source of      │
│  │  PARSER  │  │ │  PUBLISH msgs  │  │  truth for      │
│  │          │  │ │  on "trending" │  │  search data    │
│  └────┬─────┘  │ │  channel       │  │                 │
│       ▼        │ └────────────────┘  └────────────────┘
│  ┌──────────┐  │
│  │  STORE   │  │
│  │ SET/GET  │  │
│  │ DEL/KEYS │  │
│  └────┬─────┘  │
│  ┌────┴────┐   │
│  │   LRU   │   │
│  │  Cache  │   │
│  └────┬────┘   │
│  ┌────┴─────┐  │
│  │   AOF    │  │
│  │ Persist  │──┼──▶ data/appendonly.aof
│  └──────────┘  │
│  ┌──────────┐  │
│  │ PUB/SUB  │  │
│  │ Channels │  │
│  └──────────┘  │
└────────────────┘
```

---

## 📂 Project Structure

```
obsidian-search-redis-engine/
├── src/
│   ├── redis/                      # 🔥 Custom Redis Clone
│   │   ├── core/
│   │   │   ├── store.js            # Key-value store with TTL & LRU
│   │   │   ├── lru.js              # Doubly-linked list + HashMap
│   │   │   ├── persistence.js      # AOF write & replay logic
│   │   │   └── pubsub.js           # Pub/Sub channel management
│   │   ├── parser/
│   │   │   └── parser.js           # Command tokenizer & parser
│   │   ├── server/
│   │   │   └── tcpServer.js        # Raw TCP server & command router
│   │   └── index.js                # Redis entry point
│   │
│   ├── controllers/
│   │   └── searchController.js     # Search request handler
│   ├── models/
│   │   └── searchModel.js          # MongoDB schema
│   ├── routes/
│   │   ├── searchRoutes.js         # GET /search?q=...
│   │   └── trending.js             # GET /trending
│   ├── services/
│   │   ├── redisClient.js          # Persistent TCP client
│   │   └── searchService.js        # Cache-first search logic
│   ├── trendingSubscriber.js       # Pub/Sub trending tracker
│   └── index.js                    # Express + Redis startup
│
├── client/
│   └── cli.js                      # Interactive Redis CLI
│
├── search-frontend/                # React + Vite UI
│   └── src/
│       ├── App.jsx                 # Main search component
│       ├── App.css                 # Glassmorphism styles
│       └── index.css               # Design system tokens
│
├── data/                           # AOF persistence (runtime)
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on port 27017

### Installation

```bash
# Clone the repo
git clone https://github.com/Prash-codehub/obsidian-search-redis-engine.git
cd obsidian-search-redis-engine

# Install backend dependencies
npm install

# Install frontend dependencies
cd search-frontend && npm install && cd ..
```

### Seed MongoDB (Optional)
To have search data to work with, insert some documents:

```bash
mongosh searchDB --eval '
  db.searches.insertMany([
    { title: "react tutorial" },
    { title: "react hooks" },
    { title: "node js guide" },
    { title: "express middleware" },
    { title: "mongodb aggregation" },
    { title: "javascript closures" },
    { title: "typescript generics" },
    { title: "docker containers" },
    { title: "kubernetes pods" },
    { title: "redis caching strategies" }
  ])
'
```

### Running

Open **3 terminal windows**, all in the project root:

```bash
# Terminal 1: Start Express API + Redis Server
npm start

# Terminal 2: Start Trending Subscriber
npm run subscriber

# Terminal 3: Start Frontend
cd search-frontend && npm run dev
```

Then open **http://localhost:5173** in your browser.

### Testing the Redis CLI

```bash
# Terminal 4: Interactive Redis CLI
npm run cli
```

```
> SET name prashant
< OK

> GET name
< prashant

> SET session token123 EX 60
< OK

> KEYS *
< name
< session

> DEL name
< 1

> KEYS *
< session
```

---

## 🔬 How It Works

### LRU Eviction
The LRU cache uses a **Doubly Linked List + HashMap** — the same approach used by real Redis and commonly asked in coding interviews.

```
Most Recent                              Least Recent
HEAD ←→ [key3] ←→ [key1] ←→ [key5] ←→ TAIL
                                          ↑ evicted first
```

- **GET** or **SET** an existing key → move it to the head (most recent)
- Cache full + new key → evict the tail node (least recent)
- All operations are **O(1)** thanks to the HashMap for direct node access

### AOF Persistence
Every write command (`SET`, `DEL`) is appended to `data/appendonly.aof`:

```
SET name prashant
SET session abc123 EX 60
DEL session
```

On server restart, the AOF file is replayed line-by-line to rebuild in-memory state — exactly how Redis's AOF persistence works.

### TTL Expiry
Keys with `EX` get a timestamp stored in an expiry map. Two cleanup mechanisms:

1. **Lazy expiry** — checked on `GET` (if expired, delete & return null)
2. **Active sweep** — background `setInterval` every 5 seconds purges expired keys

This mirrors Redis's hybrid expiry strategy.

### Cache-First Search Flow
```
User types "react"
       │
       ▼
  PUBLISH trending react  ──▶  Subscriber increments trend:react
       │
       ▼
  GET search:react
       │
  ┌────┴────┐
  │ Cached? │
  └────┬────┘
   Yes │  No
   ▼      ▼
Return   MongoDB regex search
cache    cache result with TTL 60s
         return results
```

---

## 🛣️ Roadmap

- [x] SET / GET / DEL with TTL
- [x] LRU eviction (O(1) Doubly LL + HashMap)
- [x] AOF persistence & replay
- [x] Pub/Sub messaging
- [x] KEYS pattern matching
- [x] Glassmorphism UI with trending
- [ ] RESP protocol support (connect with real `redis-cli`)
- [ ] INCR / DECR — atomic counters
- [ ] LPUSH / RPUSH / LRANGE — list data structures
- [ ] HSET / HGET — hash maps
- [ ] AOF compaction / rewrite
- [ ] RDB snapshotting
- [ ] Connection pooling

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Cache** | Custom Redis Clone (raw TCP + `net` module) |
| **Backend** | Express.js, Node.js |
| **Database** | MongoDB with Mongoose |
| **Frontend** | React 19, Vite |
| **Styling** | Vanilla CSS, Glassmorphism |
| **Protocol** | Raw TCP sockets (port 6380) |

---

## 📄 License

This project is licensed under the ISC License.

---

Built with ❤️ to understand how Redis works under the hood.
