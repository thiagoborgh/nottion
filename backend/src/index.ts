import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './db'
import { admin } from './firebase'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.get('/api/tasks', authMiddleware, async (req: any, res) => {
  const userId = req.userId
  const { projectId, sprintId } = req.query

  const baseOr = [
    { assigneeId: userId },
    { assigneeId: null }
  ]

  const andFilters: any[] = [{ OR: baseOr }]

  if (sprintId) {
    andFilters.push({ sprintId: String(sprintId) })
  }

  if (projectId) {
    andFilters.push({ sprint: { projectId: String(projectId) } })
  }

  const where = andFilters.length === 1 ? andFilters[0] : { AND: andFilters }

  const tasks = await prisma.task.findMany({
    where,
    include: { assignee: true, sprint: true }
  })
  res.json(tasks)
})

// Auth helper
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

async function authMiddleware(req: any, res: any, next: any) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'Missing authorization' })
  const parts = auth.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Invalid auth header' })

  const token = parts[1]

  // If configured, verify Firebase ID token first
  if (process.env.USE_FIREBASE_AUTH === 'true') {
    try {
      const decoded: any = await admin.auth().verifyIdToken(token)
      // map Firebase user to local prisma user (by email) and set req.userId to prisma id
      const email = decoded.email
      if (email) {
        let user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
          user = await prisma.user.create({ data: { email, name: decoded.name || null } })
        }
        req.userId = user.id
        return next()
      }
      // fallback: set firebase uid directly (may not match prisma ids)
      req.userId = decoded.uid
      return next()
    } catch (e) {
      console.error('Firebase token verification failed', e)
      return res.status(401).json({ error: 'Invalid Firebase token' })
    }
  }

  // Fallback to local JWT verification
  try {
    const payload: any = jwt.verify(token, JWT_SECRET)
    req.userId = payload.userId
    next()
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

app.post('/api/tasks', authMiddleware, async (req: any, res) => {
  const { title, description, assigneeEmail, sprintId, metadata } = req.body

  let assignee = undefined
  if (assigneeEmail) {
    assignee = await prisma.user.upsert({
      where: { email: assigneeEmail },
      update: {},
      create: { email: assigneeEmail }
    })
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      assigneeId: assignee?.id || req.userId,
      sprintId: sprintId || null,
      metadata: metadata ? JSON.stringify(metadata) : null
    }
  })

  res.status(201).json(task)
})

app.patch('/api/tasks/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const { title, description, status, sprintId, metadata } = req.body
  const existing = await prisma.task.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ error: 'Not found' })
  if (existing.assigneeId && existing.assigneeId !== req.userId) return res.status(403).json({ error: 'Not allowed' })

  const updated = await prisma.task.update({
    where: { id },
    data: {
      title: title ?? existing.title,
      description: description ?? existing.description,
      status: status ?? existing.status,
      sprintId: sprintId ?? existing.sprintId,
      metadata: metadata ? JSON.stringify(metadata) : existing.metadata
    }
  })
  res.json(updated)
})

app.delete('/api/tasks/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const existing = await prisma.task.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ error: 'Not found' })
  if (existing.assigneeId && existing.assigneeId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  await prisma.task.delete({ where: { id } })
  res.json({ success: true })
})

// Projects endpoints
app.get('/api/projects', authMiddleware, async (req: any, res) => {
  const userId = req.userId
  const projects = await prisma.project.findMany({ where: { ownerId: userId } })
  res.json(projects)
})

app.post('/api/projects', authMiddleware, async (req: any, res) => {
  const { name, description } = req.body
  const project = await prisma.project.create({ data: { name, description: description || null, ownerId: req.userId } })
  res.status(201).json(project)
})

app.get('/api/projects/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) return res.status(404).json({ error: 'Not found' })
  if (project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  res.json(project)
})

app.patch('/api/projects/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const { name, description } = req.body
  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) return res.status(404).json({ error: 'Not found' })
  if (project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  const updated = await prisma.project.update({ where: { id }, data: { name: name ?? project.name, description: description ?? project.description } })
  res.json(updated)
})

app.delete('/api/projects/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) return res.status(404).json({ error: 'Not found' })
  if (project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  await prisma.project.delete({ where: { id } })
  res.json({ success: true })
})

// Sprints endpoints
app.get('/api/projects/:projectId/sprints', authMiddleware, async (req: any, res) => {
  const { projectId } = req.params
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) return res.status(404).json({ error: 'Project not found' })
  if (project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  const sprints = await prisma.sprint.findMany({ where: { projectId } })
  res.json(sprints)
})

app.post('/api/projects/:projectId/sprints', authMiddleware, async (req: any, res) => {
  const { projectId } = req.params
  const { name, startDate, endDate } = req.body
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) return res.status(404).json({ error: 'Project not found' })
  if (project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  const sprint = await prisma.sprint.create({ data: { name, startDate: startDate ? new Date(startDate) : undefined, endDate: endDate ? new Date(endDate) : undefined, projectId } })
  res.status(201).json(sprint)
})

app.patch('/api/sprints/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const { name, startDate, endDate } = req.body
  const sprint = await prisma.sprint.findUnique({ where: { id } })
  if (!sprint) return res.status(404).json({ error: 'Not found' })
  const project = await prisma.project.findUnique({ where: { id: sprint.projectId } })
  if (!project || project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  const updated = await prisma.sprint.update({ where: { id }, data: { name: name ?? sprint.name, startDate: startDate ? new Date(startDate) : sprint.startDate, endDate: endDate ? new Date(endDate) : sprint.endDate } })
  res.json(updated)
})

app.delete('/api/sprints/:id', authMiddleware, async (req: any, res) => {
  const { id } = req.params
  const sprint = await prisma.sprint.findUnique({ where: { id } })
  if (!sprint) return res.status(404).json({ error: 'Not found' })
  const project = await prisma.project.findUnique({ where: { id: sprint.projectId } })
  if (!project || project.ownerId !== req.userId) return res.status(403).json({ error: 'Not allowed' })
  await prisma.sprint.delete({ where: { id } })
  res.json({ success: true })
})

app.get('/api/me', authMiddleware, async (req: any, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { id: true, email: true, name: true } })
  res.json(user)
})

app.post('/api/auth/register', async (req, res) => {
  const { email, name, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return res.status(400).json({ error: 'User already exists' })
  const hash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { email, name: name || null, password: hash } })
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
  res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.password) return res.status(400).json({ error: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' })
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`Backend running at http://localhost:${port}`))
