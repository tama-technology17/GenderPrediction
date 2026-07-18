# Gender Prediction API

Production-ready REST API for predicting gender from first names using Node.js, Express, and Groq AI.

## Features

- **Multi-layer caching**: Memory cache (TTL) → JSON file cache → Groq AI
- **Request debouncing**: Identical simultaneous requests share one AI call
- **Rate limiting**: Global (100 req/15min) and AI endpoint (3 req/sec)
- **Input validation**: Strict Zod validation with regex
- **Security**: Helmet, CORS, compression, input sanitization
- **Error handling**: Centralized error handler with graceful AI failure handling
- **Auto-recovery**: Corrupted JSON database is backed up and recreated
- **Statistics endpoint**: Track cache hits, AI requests, and uptime

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# 3. Start development server
npm run dev

# 4. Start production server
npm start
```

## Environment Variables

| Variable      | Description                | Default              |
|---------------|----------------------------|----------------------|
| PORT          | Server port                | 3000                 |
| GROQ_API_KEY  | Your Groq API key          | (required)           |
| MODEL         | Groq model to use          | openai/gpt-oss-20b   |

## API Endpoints

### Predict Gender
```
GET /api/gender?name=andi
```

**Response (cached):**
```json
{
  "success": true,
  "cached": true,
  "source": "database",
  "data": {
    "name": "andi",
    "gender": "male",
    "confidence": 0.98
  },
  "responseTime": "2ms"
}
```

**Response (new AI prediction):**
```json
{
  "success": true,
  "cached": false,
  "source": "groq",
  "data": {
    "name": "andi",
    "gender": "male",
    "confidence": 0.97
  },
  "responseTime": "450ms"
}
```

### Health Check
```
GET /health
```

### Statistics
```
GET /stats
```

## Project Structure

```
backend/
├── data/
│   └── genders.json          # Local JSON database
├── routes/
│   ├── gender.js             # Gender prediction endpoint
│   ├── health.js             # Health check endpoint
│   └── stats.js              # Statistics endpoint
├── services/
│   ├── ai.js                 # Groq AI integration
│   ├── genderService.js      # Business logic & caching
│   └── jsonDatabase.js       # File-based JSON storage
├── middleware/
│   ├── rateLimit.js          # Rate limiters
│   ├── validation.js         # Input validation (Zod)
│   ├── errorHandler.js       # Centralized error handling
│   └── notFound.js           # 404 handler
├── utils/
│   ├── normalize.js          # Name normalization
│   ├── logger.js             # Morgan logger setup
│   ├── mutex.js              # Async mutex for file safety
│   └── ttlCache.js           # In-memory TTL cache
├── app.js                    # Express app configuration
├── server.js                 # Server entry point
├── package.json
└── .env.example
```

## Scripts

| Script         | Description                    |
|----------------|--------------------------------|
| `npm start`    | Start production server        |
| `npm run dev`  | Start with auto-reload (Node 18+) |
| `npm run lint` | Run ESLint                     |
| `npm run format`| Format code with Prettier     |

## Validation Rules

- Name is required
- Minimum 2 characters, maximum 30
- Only letters and spaces allowed
- No numbers, symbols, or emojis
- Automatically trimmed and lowercased

## License

MIT
