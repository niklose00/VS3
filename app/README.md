# MongoDB Atlas Consistency Demo

Eine Express.js-Anwendung, die tunable consistency mit MongoDB Atlas demonstriert.

## Features

- **Horizontale Skalierung**: Mehrere App-Instanzen können parallel laufen
- **Tunable Consistency**: 
  - `mode=fast` → w:1, readConcern:"local", readPreference:"secondaryPreferred"
  - `mode=safe` → w:"majority", readConcern:"majority", readPreference:"primary"
- **Latenz-Messung**: Alle Operationen messen und returnen Latenz in ms

## Setup

### 1. Dependencies installieren

```bash
cd app
npm install
```

### 2. MongoDB Atlas vorbereiten

- Cluster0 (Free M0, Replica Set) ist bereits erstellt
- `.env` Datei ist bereits konfiguriert (nicht committen!)

### 3. Server starten

```bash
npm run dev
```

Server läuft auf: http://localhost:3000

## API Endpunkte

### Health Check
```bash
GET /health
```

### Like/Upvote hinzufügen
```bash
POST /items/:id/like?mode=fast|safe
```

**Beispiel:**
```bash
curl -X POST "http://localhost:3000/items/42/like?mode=fast"
```

**Response:**
```json
{
  "ok": true,
  "mode": "fast",
  "ms": 12.34
}
```

### Likes abrufen
```bash
GET /items/:id/likes?mode=fast|safe
```

**Beispiel:**
```bash
curl "http://localhost:3000/items/42/likes?mode=safe"
```

**Response:**
```json
{
  "ok": true,
  "mode": "safe",
  "readConcern": "majority",
  "readPreference": "primary",
  "ms": 7.89,
  "likes": 17
}
```

## Smoke Tests

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Fast Mode (10x writes + read)
```bash
# PowerShell
for ($i=1; $i -le 10; $i++) { 
  curl -X POST "http://localhost:3000/items/42/like?mode=fast" -UseBasicParsing | Out-Null 
}
curl "http://localhost:3000/items/42/likes?mode=fast" -UseBasicParsing
```

### 3. Safe Mode (10x writes + read)
```bash
# PowerShell  
for ($i=1; $i -le 10; $i++) { 
  curl -X POST "http://localhost:3000/items/42/like?mode=safe" -UseBasicParsing | Out-Null 
}
curl "http://localhost:3000/items/42/likes?mode=safe" -UseBasicParsing
```

## Consistency-Modi Vergleich

| Mode | Write Concern | Read Concern | Read Preference | Latenz | Konsistenz |
|------|---------------|--------------|-----------------|---------|------------|
| `fast` | w: 1 | local | secondaryPreferred | Niedrig | Eventual |
| `safe` | w: "majority" | majority | primary | Höher | Strong |

## Erwartete Beobachtungen

- **Fast Mode**: Niedrigere Latenz, aber mögliche stale reads bei secondaries
- **Safe Mode**: Höhere Latenz, aber garantierte Konsistenz über Replica Set
- **Horizontale Skalierung**: Mehrere App-Instanzen können parallel laufen

## Projektstruktur

```
app/
├── .env                 # MongoDB Atlas Connection (nicht committen!)
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── server.js        # Express Bootstrap
    ├── mongo.js         # MongoDB Verbindung + Helpers
    └── routes.js        # HTTP Endpunkte
```

## Produktive Nutzung

Für Production sollten folgende Verbesserungen umgesetzt werden:

- Connection Pooling optimieren
- Request Rate Limiting
- Logging/Monitoring (z.B. Winston + New Relic)
- Error Handling verfeinern
- Health Checks erweitern (DB-Status, Memory, etc.)
- Environment-spezifische Configs