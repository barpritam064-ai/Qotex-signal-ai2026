# Pocket Option AI Analyzer

Read-only mobile web analyzer for Pocket Option OTC and Pocket Option live FX feed. It does not log into Pocket Option or place trades.

## Data provider
Uses the independent OTCharts API: https://otcharts.com/api
- OTC venue: `otc` (example symbol `EURUSD_otc`)
- Pocket Option live FX venue: `po_live` (confirm exact symbol via `GET /v1/symbols?venue=po_live`)
- Candle history: `GET /v1/candles?venue=...&symbol=...&tf=60&limit=150`
- Live ticks: `GET /v1/stream?venue=...&symbol=...` (Server-Sent Events)
- Free API tier has no live streaming. Live use requires an eligible paid data plan.

## Deploy
1. Create an OTCharts API key at https://otcharts.com/api-key.
2. Deploy this folder as a Node.js web service.
3. Set `OTCHARTS_API_KEY` in the hosting provider's environment variables. Never put the key in frontend code or GitHub.
4. Start command: `npm start`.
5. Open the HTTPS service URL in Android Chrome.

## Local run
Node.js 18+. Run `npm install`, set `OTCHARTS_API_KEY`, then `npm start`; visit http://localhost:3000.

The app computes RSI(14), EMA(9/21), MACD and a confluence score from the latest candles. Score is not a probability or a guarantee. Demo-test first.