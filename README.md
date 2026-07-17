# SimuPoll — AI-Powered Synthetic Survey Simulator

> **Test your product with hundreds of AI consumers — in minutes, not weeks.**

SimuPoll generates synthetic consumer personas using real demographic data and simulates their honest reactions to your product. Get quantitative ratings and qualitative insights without recruiting a single real participant.

---

## Why SimuPoll?

| Traditional Survey | SimuPoll AI |
|---|---|
| 2–4 weeks recruitment | Results in 10 minutes |
| €5,000–€50,000 cost | Cost of a few API calls |
| 200–400 respondents | Configurable N (10–500+) |
| Biased self-selection | Statistically distributed sample |

---

## How It Works

1. **Describe your product** — upload an image and write a brief description
2. **Define your universe** — pick market (Italy, UK, USA…), sample size, and product category
3. **AI generates personas** — each with realistic demographics, psychographics, and behavioral patterns
4. **SSR Algorithm rates responses** — Semantic Similarity Rating uses OpenAI embeddings to convert natural language feedback into 1–5 ratings
5. **Get insights** — rating distribution, demographic breakdown, qualitative archetypes, and geographic maps

---

## Features

- Synthetic personas with ISTAT 2025 demographic distributions (Italy)
- SSR (Semantic Similarity Rating) algorithm for quantitative ratings
- **Population Universe** visualizations: age, gender, income, geography
- Interactive geographic maps (D3.js) for Italy, UK, USA, France, Germany
- Excel export with full persona data
- Bilingual UI (Italian / English)
- SQLite caching for persona reuse across studies

---

## Quick Start

### Prerequisites
- Node.js 18+
- OpenAI API key ([get one here](https://platform.openai.com))

### Installation

```bash
git clone https://github.com/your-username/simupoll.git
cd simupoll
npm install
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Configuration

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | required | Your OpenAI API key |
| `PORT` | 3000 | Server port |
| `OPENAI_MODEL` | gpt-4o-mini | Model used for persona generation |
| `MAX_TOKENS` | 2000 | Max tokens per API call |
| `MAX_SIMULATIONS` | 500 | Maximum personas per request |
| `SIMULATION_RATE_LIMIT` | 10 | Maximum simulations per IP every 15 minutes |
| `CORS_ORIGIN` | local URLs | Comma-separated frontend origins allowed to call the API |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/simulate` | Run a survey simulation |
| GET | `/api/studies` | List all studies |
| GET | `/api/studies/:id` | Get a specific study |
| GET | `/api/cache/stats` | Cache statistics |
| GET | `/api/health` | Health check |

---

## Tech Stack

- **Backend:** Node.js, Express.js, OpenAI API, SQLite3
- **Frontend:** Vanilla JS, Tailwind CSS, Chart.js, D3.js
- **Exports:** ExcelJS

---

## License

MIT — see [LICENSE](LICENSE)
