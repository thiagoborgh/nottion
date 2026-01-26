import React, { useEffect, useState } from 'react'
import { api } from './api'

function LoginForm({ onLogin }: any) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  async function submit(e: any) {
    e.preventDefault()
    const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    localStorage.setItem('token', res.token)
    onLogin(res.user)
  }
  return (
    <form onSubmit={submit} style={{display:'grid',gap:8}}>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  )
}

function RegisterForm({ onLogin }: any) {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  async function submit(e: any) {
    e.preventDefault()
    const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, name, password }) })
    localStorage.setItem('token', res.token)
    onLogin(res.user)
  }
  return (
    <form onSubmit={submit} style={{display:'grid',gap:8}}>
      <input placeholder="name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button type="submit">Register</button>
    </form>
  )
}

function TasksView({ onLogout, selectedProjectId, selectedSprintId, projectSprints }: any) {
  const [tasks, setTasks] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editStatus, setEditStatus] = useState('')
  const [editSprintId, setEditSprintId] = useState<string | null>(null)
  useEffect(()=>{
    const q: any = {}
    if (selectedProjectId) q.projectId = selectedProjectId
    if (selectedSprintId) q.sprintId = selectedSprintId
    const qs = new URLSearchParams(q).toString()
    api('/api/tasks' + (qs ? `?${qs}` : '')).then(setTasks).catch(()=>setTasks([]))
  }, [selectedProjectId, selectedSprintId])
  const [selectedSprintForNew, setSelectedSprintForNew] = useState<string | null>(selectedSprintId || null)

  useEffect(()=>{ setSelectedSprintForNew(selectedSprintId || null) }, [selectedSprintId])

  async function add(e: any) {
    e.preventDefault()
    try {
      const body: any = { title }
      if (selectedSprintForNew) body.sprintId = selectedSprintForNew
      const t = await api('/api/tasks', { method: 'POST', body: JSON.stringify(body) })
      setTasks(s=>[t,...s])
      setTitle('')
    } catch (err:any) {
      alert(err.error || JSON.stringify(err))
    }
  }
  async function startEdit(t:any){
    setEditingId(t.id)
    setEditTitle(t.title)
    setEditStatus(t.status)
  }
  async function saveEdit(e:any){
    e.preventDefault()
    try{
      const updated = await api(`/api/tasks/${editingId}`, { method: 'PATCH', body: JSON.stringify({ title: editTitle, status: editStatus, sprintId: editSprintId }) })
      setTasks(s=>s.map(x=> x.id===updated.id? updated : x))
      setEditingId(null)
    }catch(err:any){ alert(err.error || JSON.stringify(err)) }
  }
  async function del(id:string){
    if(!confirm('Delete task?')) return
    try{
      await api(`/api/tasks/${id}`, { method: 'DELETE' })
      setTasks(s=>s.filter(x=>x.id!==id))
    }catch(err:any){ alert(err.error || JSON.stringify(err)) }
  }
  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h2>Tasks</h2>
        <button onClick={()=>{ localStorage.removeItem('token'); onLogout() }}>Logout</button>
      </div>
      <form onSubmit={add} style={{display:'flex',gap:8,alignItems:'center'}}>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="New task title" />
        <select value={selectedSprintForNew||''} onChange={e=>setSelectedSprintForNew(e.target.value||null)}>
          <option value="">-- no sprint --</option>
          {(projectSprints||[]).map(s=> <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map(t=> (
          <li key={t.id} style={{marginBottom:8}}>
            {editingId===t.id ? (
              <form onSubmit={saveEdit} style={{display:'inline-flex',gap:8,alignItems:'center'}}>
                <input value={editTitle} onChange={e=>setEditTitle(e.target.value)} />
                <input value={editStatus} onChange={e=>setEditStatus(e.target.value)} />
                <select value={t.sprint?.id || ''} onChange={e=> setEditSprintId(e.target.value || null)}>
                  <option value="">-- no sprint --</option>
                  {(projectSprints||[]).map(s=> <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button type="submit">Save</button>
                <button type="button" onClick={()=>setEditingId(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <strong>{t.title}</strong> — {t.status} {t.assignee ? `@${t.assignee.email}` : ''}
                <div style={{display:'inline-block', marginLeft:12}}>
                  <button onClick={()=>startEdit(t)}>Edit</button>
                  <button onClick={()=>del(t.id)} style={{marginLeft:8}}>Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function App(){
  const [user, setUser] = useState<any>(null)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [selectedSprintId, setSelectedSprintId] = useState<string | null>(null)
  const [projectSprints, setProjectSprints] = useState<any[]>([])

  useEffect(()=>{
    const token = localStorage.getItem('token')
    if (token) api('/api/me').then(u=>setUser(u)).catch(()=>setUser(null))
  },[])
  if (!user) return (
    <div style={{padding:20,fontFamily:'sans-serif',display:'grid',gap:16}}>
      <h1>Nottion — Governança (MVP)</h1>
      <div style={{display:'flex',gap:24}}>
        <div><h3>Login</h3><LoginForm onLogin={setUser} /></div>
        <div><h3>Register</h3><RegisterForm onLogin={setUser} /></div>
      </div>
    </div>
  )
  async function handleSelectProject(pid: string | null){
    setSelectedProjectId(pid)
    setSelectedSprintId(null)
    setProjectSprints([])
    if (pid) {
      try{
        const s = await api(`/api/projects/${pid}/sprints`)
        setProjectSprints(s)
      }catch(e){ setProjectSprints([]) }
    }
  }

  function handleSelectSprint(sid: string | null){
    setSelectedSprintId(sid)
  }

  return (
    <div style={{padding:20,fontFamily:'sans-serif'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h1>Nottion — Governança (MVP)</h1>
        <div style={{fontSize:12,color:'#444'}}>
          {selectedProjectId ? (
            <span>Filtro: Project <strong>{selectedProjectId}</strong></span>
          ) : <span>Sem projeto selecionado</span>}
          {selectedSprintId ? (
            <span style={{marginLeft:12}}> / Sprint <strong>{selectedSprintId}</strong></span>
          ) : null}
          {(selectedProjectId || selectedSprintId) && (
            <button style={{marginLeft:12}} onClick={()=>{ setSelectedProjectId(null); setSelectedSprintId(null); setProjectSprints([]) }}>Clear</button>
          )}
        </div>
      </div>
      <div style={{display:'flex',gap:24,marginTop:12}}>
        <div style={{width:420}}>
          <TasksView onLogout={()=>setUser(null)} selectedProjectId={selectedProjectId} selectedSprintId={selectedSprintId} projectSprints={projectSprints} />
        </div>
        <div style={{flex:1}}>
          <ProjectsView onSelectProject={handleSelectProject} onSelectSprint={handleSelectSprint} />
        </div>
      </div>
    </div>
  )
}

function ProjectsView({ onSelectProject, onSelectSprint }: any){
  const [projects, setProjects] = useState<any[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [sprintName, setSprintName] = useState('')

  useEffect(()=>{ api('/api/projects').then(setProjects).catch(()=>setProjects([])) }, [])

  async function addProject(e:any){
    e.preventDefault()
    const p = await api('/api/projects', { method: 'POST', body: JSON.stringify({ name, description }) })
    setProjects(s=>[p,...s])
    setName(''); setDescription('')
  }

  async function addSprint(projectId:string){
    if(!sprintName) return
    const s = await api(`/api/projects/${projectId}/sprints`, { method: 'POST', body: JSON.stringify({ name: sprintName }) })
    setProjects(ps => ps.map(p => p.id===projectId ? { ...p, sprints: [...(p.sprints||[]), s] } : p))
    setSprintName('')
  }

  async function loadSprints(projectId:string){
    const s = await api(`/api/projects/${projectId}/sprints`)
    setProjects(ps => ps.map(p => p.id===projectId ? { ...p, sprints: s } : p))
    setExpanded(projectId)
    if (onSelectProject) onSelectProject(projectId)
  }

  return (
    <div>
      <h2>Projects</h2>
      <form onSubmit={addProject} style={{display:'grid',gap:8,marginBottom:12}}>
        <input placeholder="Project name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
        <button type="submit">Create Project</button>
      </form>
      <div>
        {projects.map(p=> (
          <div key={p.id} style={{border:'1px solid #ddd',padding:8,marginBottom:8}}>
            <div style={{display:'flex',justifyContent:'space-between'}}>
              <div>
                <strong>{p.name}</strong>
                <div style={{fontSize:12,color:'#666'}}>{p.description}</div>
              </div>
              <div>
                <button onClick={()=> loadSprints(p.id)}>Open</button>
              </div>
            </div>
            {expanded===p.id && (
              <div style={{marginTop:8}}>
                <h4>Sprints</h4>
                <ul>
                  {(p.sprints||[]).map((s:any)=> <li key={s.id}><a href="#" onClick={(e)=>{ e.preventDefault(); if (onSelectSprint) onSelectSprint(s.id) }}>{s.name}</a> — {s.startDate ? new Date(s.startDate).toLocaleDateString() : ''}</li>)}
                </ul>
                <div style={{display:'flex',gap:8}}>
                  <input placeholder="Sprint name" value={sprintName} onChange={e=>setSprintName(e.target.value)} />
                  <button onClick={()=>addSprint(p.id)}>Add Sprint</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
