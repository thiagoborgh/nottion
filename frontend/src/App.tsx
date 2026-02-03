import React, { useEffect, useState } from 'react'
import { api } from './api'
import { signInEmail, signUpEmail, signInWithGoogle, signOut as firebaseSignOut } from './firebaseClient'

function LoginForm({ onLogin }: any) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  async function submit(e: any) {
    e.preventDefault()
    if (import.meta.env.VITE_USE_FIREBASE_AUTH === 'true') {
      try {
        await signInEmail(email, password)
        const user = await api('/api/me')
        onLogin(user)
      } catch (e:any) { alert(e.message || JSON.stringify(e)) }
    } else {
      const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      localStorage.setItem('token', res.token)
      onLogin(res.user)
    }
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
    if (import.meta.env.VITE_USE_FIREBASE_AUTH === 'true') {
      try {
        await signUpEmail(email, password)
        const user = await api('/api/me')
        onLogin(user)
      } catch (e:any) { alert(e.message || JSON.stringify(e)) }
    } else {
      const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, name, password }) })
      localStorage.setItem('token', res.token)
      onLogin(res.user)
    }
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
        <button onClick={async()=>{ if (import.meta.env.VITE_USE_FIREBASE_AUTH === 'true') { await firebaseSignOut() } else { localStorage.removeItem('token') } onLogout() }}>Logout</button>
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
  const [headerMsg, setHeaderMsg] = useState<string | null>(null)

  useEffect(()=>{
    const token = localStorage.getItem('token')
    if (token) api('/api/me').then(u=>setUser(u)).catch(()=>setUser(null))
  },[])
  if (!user) return (
    <div style={{padding:20,fontFamily:'Inter, system-ui, -apple-system, sans-serif',display:'grid',gap:16}}>
      <h1 style={{margin:0}}>Nottion — Governança (MVP)</h1>
      <div style={{display:'flex',gap:24,alignItems:'flex-start'}}>
        <div style={{minWidth:320}}>
          <h3 style={{marginTop:8}}>Login</h3>
          <LoginForm onLogin={setUser} />
        </div>
        <div style={{minWidth:320}}>
          <h3 style={{marginTop:8}}>Register</h3>
          <RegisterForm onLogin={setUser} />
        </div>
        {import.meta.env.VITE_USE_FIREBASE_AUTH === 'true' && (
          <div style={{minWidth:220}}>
            <h3 style={{marginTop:8}}>OAuth</h3>
            <GoogleButton onSuccess={async(u:any)=>{ setUser(u); setHeaderMsg('Logged in via Google') }} onError={(e:any)=>alert(e.message||JSON.stringify(e))} />
          </div>
        )}
      </div>
      {headerMsg && <div style={{marginTop:8,color:'#0a0'}}>{headerMsg}</div>}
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
        <div>
          <h1 style={{margin:0}}>Nottion — Governança (MVP)</h1>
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
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <UserHeader user={user} onLogout={()=>{ setUser(null); setHeaderMsg('Logged out') }} />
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

function GoogleButton({ onSuccess, onError }: any){
  const [loading, setLoading] = useState(false)
  async function click() {
    setLoading(true)
    try{
      await signInWithGoogle()
      const u = await api('/api/me')
      onSuccess && onSuccess(u)
    }catch(e:any){ onError && onError(e) }
    setLoading(false)
  }
  return (
    <button onClick={click} disabled={loading} style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px',borderRadius:8,border:'1px solid #ddd',background:'#fff',cursor:'pointer'}}>
      <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M21.6 11.2h-9.6v2.8h5.6c-.4 2-2 5.2-5.6 5.2-3.2 0-5.8-2.8-5.8-6.2s2.6-6.2 5.8-6.2c1.9 0 3.2.8 3.9 1.4l2.6-2.6C17.2 3.4 15 2.4 12 2.4 6.4 2.4 2 7 2 12.6S6.4 23 12 23c6.4 0 10-4.4 10-10 0-.8-.1-1.4-.4-1.8z" fill="#EA4335"/></svg>
      <span style={{fontWeight:600}}>Sign in with Google</span>
      {loading && <span style={{marginLeft:8,fontSize:12,color:'#666'}}>Loading…</span>}
    </button>
  )
}

function UserHeader({ user, onLogout }: any){
  const initials = (user?.name || user?.email || '').split(' ').map((s:any)=>s[0]).join('').slice(0,2).toUpperCase()
  return (
    <div style={{display:'flex',alignItems:'center',gap:12}}>
      <div style={{width:40,height:40,borderRadius:20,background:'#1976d2',color:'#fff,',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>{initials}</div>
      <div style={{textAlign:'right'}}>
        <div style={{fontSize:13,fontWeight:600}}>{user?.name || user?.email}</div>
        <div style={{fontSize:12,color:'#666'}}>{user?.email}</div>
      </div>
      <button onClick={onLogout} style={{padding:'6px 10px',borderRadius:6,border:'1px solid #ddd',background:'#fff'}}>Logout</button>
    </div>
  )
}
