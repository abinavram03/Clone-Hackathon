import express from 'express';
import cors from 'cors';

/**
 * FlowForge API (skeleton)
 *
 * The frontend prototype runs fully on localStorage.
 * This server skeleton defines the REST structure for a future PostgreSQL + Prisma integration.
 *
 * To enable:
 * 1. Copy .env.example to .env and set DATABASE_URL
 * 2. npm install (in /server)
 * 3. npx prisma migrate dev
 * 4. npm run dev
 */
const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'flowforge-api' });
});

// Planned routes (to be implemented with Prisma):
// GET/POST        /api/projects
// GET/PATCH/DELETE /api/projects/:id
// GET/POST        /api/tasks
// GET/PATCH/DELETE /api/tasks/:id
// GET/POST        /api/team
// GET/PATCH/DELETE /api/team/:id
// GET             /api/activities

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`FlowForge API listening on http://localhost:${port}`);
});
