# SimuPoll — AI-Powered Synthetic Survey Simulator

> **An experimental tool to explore hypotheses, segments and possible reactions — fast.**

SimuPoll is an experimental tool that generates synthetic consumer personas from real demographic distributions and uses a language model to simulate how such personas *might* react to a product. It produces quantitative ratings and qualitative insights to help you explore ideas early.

**What SimuPoll is not:** the responses are simulations produced by a single language model, **not** observations of real, independent consumers. SimuPoll does **not** replace real surveys, focus groups, or validation with actual customers. Treat its output as a directional exploration of hypotheses, not as statistically representative market evidence.

---

## Why SimuPoll?

SimuPoll is meant to sit *before* real research, not to replace it. Where a traditional survey costs weeks and thousands of euros, SimuPoll lets you sketch and pressure-test ideas in minutes for the cost of a few API calls — so you can decide what is actually worth researching for real.

| | Traditional Survey | SimuPoll |
|---|---|---|
| Time | 2–4 weeks recruitment | Minutes |
| Cost | €5,000–€50,000 | Cost of a few API calls |
| Sample | 200–400 real respondents | Configurable N (10–500+) synthetic personas |
| Nature of data | Real, independent human responses | Model-generated simulations, not real people |

Use SimuPoll to narrow down hypotheses and segments quickly, then validate the promising ones with real respondents.

---

## How It Works

1. **Describe your product** — upload an image and write a brief description
2. **Define your universe** — pick market (Italy, UK, USA…), sample size, and product category
3. **AI generates personas** — each with realistic demographics, psychographics, and behavioral patterns
4. **SSR Algorithm rates responses** — Semantic Similarity Rating uses OpenAI embeddings to convert natural language feedback into 1–5 ratings
5. **Get insights** — rating distribution, demographic breakdown, qualitative archetypes, and geographic maps

---

## Features

- Synthetic personas built on public demographic distributions (see [SOURCES.md](SOURCES.md))
- SSR (Semantic Similarity Rating) algorithm for quantitative ratings
- **Population Universe** visualizations: age, gender, income, geography
- Interactive geographic maps (D3.js) for Italy, UK, USA, France, Germany
- CSV export with full persona data
- Bilingual UI (Italian / English)
- SQLite caching for persona reuse across studies

---

## Quick Start

### Prerequisites
- Node.js 18+
- OpenAI API key ([get one here](https://platform.openai.com))

### Installation

```bash
git clone https://github.com/PMIScoutAI/simupoll.git
cd simupoll
npm install
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
npm start
```

Open [http://localhost:3000](http://localhost:3000)

> **On cost:** SimuPoll is free and open source (MIT). It is **not** free to run — every simulation calls the OpenAI API, and those API costs are billed to you by OpenAI. Set `MAX_SIMULATIONS` and the rate limit to keep spend under control.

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
- **Exports:** CSV (generated client-side, no external library)

---

## Data Sources

Demographic distributions used to generate personas are documented in [SOURCES.md](SOURCES.md), including year, provider, link and license where available.

---

## License

MIT — Copyright (c) 2026 PMIScoutAI. See [LICENSE](LICENSE).
