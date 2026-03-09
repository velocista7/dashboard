import { useMemo, useState } from 'react'
import {
  Bell,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  BriefcaseBusiness
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { initialProjects, resourceData } from './data/seed'

const menuItems = [
  { key: 'dashboard', label: '대시보드', icon: LayoutDashboard },
  { key: 'projects', label: '프로젝트', icon: FolderKanban },
  { key: 'resources', label: '리소스', icon: Users },
  { key: 'settings', label: '설정', icon: Settings }
]

const emptyForm = {
  name: '',
  client: '',
  manager: '',
  progress: 0,
  status: '진행중',
  dueDate: '',
  priority: '보통',
  summary: ''
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const [projects, setProjects] = useState(initialProjects)
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('전체')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesKeyword =
        project.name.toLowerCase().includes(keyword.toLowerCase()) ||
        project.client.toLowerCase().includes(keyword.toLowerCase()) ||
        project.manager.toLowerCase().includes(keyword.toLowerCase())
      const matchesStatus = statusFilter === '전체' || project.status === statusFilter
      return matchesKeyword && matchesStatus
    })
  }, [projects, keyword, statusFilter])

  const dashboardStats = useMemo(() => {
    const today = new Date('2026-03-07')
    const start = new Date(today)
    const end = new Date(today)
    end.setDate(today.getDate() + 7)

    const activeCount = projects.filter((item) => item.status === '진행중').length
    const delayedCount = projects.filter((item) => item.status === '지연').length
    const doneCount = projects.filter((item) => item.status === '완료').length
    const thisWeekDue = projects.filter((item) => {
      const due = new Date(item.dueDate)
      return due >= start && due <= end
    }).length

    return { activeCount, delayedCount, doneCount, thisWeekDue }
  }, [projects])

  const trendData = useMemo(() => {
    const base = [35, 42, 48, 57, 64, 72]
    return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((week, index) => ({
      week,
      progress: base[index] + Math.max(projects.length - 5, 0) * 2
    }))
  }, [projects.length])

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 3)
  }, [projects])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEditModal(project) {
    setEditingId(project.id)
    setForm(project)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.name || !form.client || !form.manager || !form.dueDate) {
      alert('프로젝트명, 클라이언트, 담당자, 마감일은 필수입니다.')
      return
    }

    const normalizedForm = {
      ...form,
      progress: Number(form.progress)
    }

    if (editingId) {
      setProjects((prev) => prev.map((item) => (item.id === editingId ? { ...normalizedForm, id: editingId } : item)))
    } else {
      setProjects((prev) => [{ ...normalizedForm, id: Date.now() }, ...prev])
    }
    closeModal()
  }

  function removeProject(id) {
    const target = projects.find((item) => item.id === id)
    const ok = window.confirm(`'${target?.name ?? '프로젝트'}'를 삭제하시겠습니까?`)
    if (!ok) return
    setProjects((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <div className="brand-mark">M</div>
            <div>
              <strong>M4NC</strong>
              <p>Project Workspace</p>
            </div>
          </div>

          <nav className="menu-list">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  className={`menu-item ${activeMenu === item.key ? 'active' : ''}`}
                  onClick={() => setActiveMenu(item.key)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="sidebar-bottom-card">
          <p className="eyebrow">이번 주 요약</p>
          <strong>{dashboardStats.thisWeekDue}건 마감 예정</strong>
          <span>진행 상황을 마지막까지 체크하세요.</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">웹에이전시 프로젝트 운영</p>
            <h1>프로젝트 관리 대시보드</h1>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="검색(프로젝트 목록)"
              />
            </label>
            <button className="icon-button" type="button" aria-label="알림">
              <Bell size={16} />
            </button>
            <button className="primary-button" onClick={openCreateModal}>
              <Plus size={16} />
              프로젝트 추가
            </button>
          </div>
        </header>

        {activeMenu === 'dashboard' && (
          <section className="content-stack">
            <div className="stats-grid">
              <StatCard title="진행중" value={`${dashboardStats.activeCount}건`} icon={BriefcaseBusiness} tone="default" />
              <StatCard title="지연" value={`${dashboardStats.delayedCount}건`} icon={AlertTriangle} tone="warning" />
              <StatCard title="이번주 마감" value={`${dashboardStats.thisWeekDue}건`} icon={CalendarDays} tone="info" />
              <StatCard title="완료" value={`${dashboardStats.doneCount}건`} icon={CheckCircle2} tone="success" />
            </div>

            <div className="dashboard-grid">
              <section className="panel panel-wide">
                <div className="panel-head between">
                  <div>
                    <h3>프로젝트 목록</h3>
                    <p>검색/필터 기준 결과를 확인합니다.</p>
                  </div>
                  <div className="inline-controls">
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option>전체</option>
                      <option>진행중</option>
                      <option>지연</option>
                      <option>완료</option>
                    </select>
                  </div>
                </div>
                <ProjectTable projects={filteredProjects} onEdit={openEditModal} onDelete={removeProject} />
              </section>

              <section className="panel panel-side">
                <div className="panel-head">
                  <div>
                    <h3>리소스 현황</h3>
                    <p>팀별 배정 인원과 가용 인원입니다.</p>
                  </div>
                </div>
                <div className="chart-wrap chart-wrap--small">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={resourceData} barCategoryGap={18}>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="team" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="assigned" radius={[6, 6, 0, 0]} fill="#334155" />
                      <Bar dataKey="available" radius={[6, 6, 0, 0]} fill="#cbd5e1" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className="dashboard-grid bottom-grid">
              <section className="panel panel-wide">
                <div className="panel-head">
                  <div>
                    <h3>프로젝트 진행 추이</h3>
                    <p>주차별 평균 진행률 변화입니다.</p>
                  </div>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={290}>
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="progress" stroke="#2563eb" strokeWidth={2.5} fill="url(#progressFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel panel-side">
                <div className="panel-head">
                  <div>
                    <h3>마감 임박 프로젝트</h3>
                    <p>가까운 일정 기준 상위 3건</p>
                  </div>
                </div>
                <div className="stack-list">
                  {recentProjects.map((project) => (
                    <div className="project-brief" key={project.id}>
                      <div className="project-brief__top">
                        <strong>{project.name}</strong>
                        <StatusBadge status={project.status} />
                      </div>
                      <p>{project.client} · {project.manager}</p>
                      <div className="progress-line"><span style={{ width: `${project.progress}%` }} /></div>
                      <div className="project-brief__meta">
                        <span>{project.progress}%</span>
                        <span>{project.dueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </section>
        )}

        {activeMenu === 'projects' && (
          <section className="content-stack">
            <div className="section-header-row">
              <div>
                <h2>프로젝트 관리</h2>
                <p>추가 / 수정 / 삭제 작업이 가능한 전체 목록입니다.</p>
              </div>
              <button className="primary-button" onClick={openCreateModal}>
                <Plus size={16} />
                새 프로젝트
              </button>
            </div>
            <section className="panel">
              <ProjectTable projects={filteredProjects} onEdit={openEditModal} onDelete={removeProject} />
            </section>
          </section>
        )}

        {activeMenu === 'resources' && (
          <section className="content-stack">
            <div className="section-header-row">
              <div>
                <h2>리소스 관리</h2>
                <p>현재 샘플 데이터 기준으로 팀별 리소스를 확인합니다.</p>
              </div>
            </div>
            <div className="resource-grid">
              {resourceData.map((item) => (
                <article className="panel resource-card" key={item.team}>
                  <div className="resource-card__header">
                    <strong>{item.team}</strong>
                    <span>가용 {item.available}명</span>
                  </div>
                  <div className="resource-metric"><span>배정 인원</span><strong>{item.assigned}명</strong></div>
                  <div className="progress-line resource-line"><span style={{ width: `${Math.min((item.assigned / (item.assigned + item.available)) * 100, 100)}%` }} /></div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeMenu === 'settings' && (
          <section className="content-stack">
            <div className="section-header-row">
              <div>
                <h2>설정</h2>
                <p>대시보드 데모 프로젝트용 간단 설정 영역입니다.</p>
              </div>
            </div>
            <section className="panel settings-panel">
              <div className="settings-item"><span>테마 스타일</span><strong>Modern Slate</strong></div>
              <div className="settings-item"><span>기본 뷰</span><strong>Dashboard</strong></div>
              <div className="settings-item"><span>알림 상태</span><strong>사용</strong></div>
            </section>
          </section>
        )}
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h3>{editingId ? '프로젝트 수정' : '프로젝트 추가'}</h3>
                <p>기본 정보와 진행 상태를 입력하세요.</p>
              </div>
              <button className="icon-button" onClick={closeModal}>
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <label>
                <span>프로젝트명</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="예: 운영 리포트 대시보드" />
              </label>
              <label>
                <span>클라이언트</span>
                <input value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} placeholder="예: 미디어포스앤컴퍼니" />
              </label>
              <label>
                <span>담당자</span>
                <input value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} placeholder="예: 조성래" />
              </label>
              <label>
                <span>마감일</span>
                <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </label>
              <label>
                <span>진행률</span>
                <input type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} />
              </label>
              <label>
                <span>상태</span>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>진행중</option>
                  <option>지연</option>
                  <option>완료</option>
                </select>
              </label>
              <label>
                <span>우선순위</span>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option>높음</option>
                  <option>보통</option>
                  <option>낮음</option>
                </select>
              </label>
              <label className="form-span-2">
                <span>요약</span>
                <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="프로젝트 설명을 입력하세요." rows="4" />
              </label>

              <div className="modal-actions form-span-2">
                <button type="button" className="secondary-button" onClick={closeModal}>취소</button>
                <button type="submit" className="primary-button">{editingId ? '수정 저장' : '프로젝트 저장'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon: Icon, tone = 'default' }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
      </div>
      <div className="stat-icon">
        <Icon size={18} />
      </div>
    </article>
  )
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{status}</span>
}

function PriorityBadge({ priority }) {
  return <span className={`priority-badge priority-${priority}`}>{priority}</span>
}

function ProjectTable({ projects, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="project-table">
        <thead>
          <tr>
            <th>프로젝트</th>
            <th>클라이언트</th>
            <th>담당자</th>
            <th>진행률</th>
            <th>상태</th>
            <th>우선순위</th>
            <th>마감일</th>
            <th>관리</th>
          </tr>
        </thead>
        <tbody>
          {projects.length === 0 ? (
            <tr>
              <td colSpan="8" className="empty-row">검색 결과가 없습니다.</td>
            </tr>
          ) : (
            projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <div className="table-title-cell">
                    <strong>{project.name}</strong>
                    <span>{project.summary}</span>
                  </div>
                </td>
                <td>{project.client}</td>
                <td>{project.manager}</td>
                <td>
                  <div className="table-progress">
                    <div className="progress-line"><span style={{ width: `${project.progress}%` }} /></div>
                    <span>{project.progress}%</span>
                  </div>
                </td>
                <td><StatusBadge status={project.status} /></td>
                <td><PriorityBadge priority={project.priority} /></td>
                <td>{project.dueDate}</td>
                <td>
                  <div className="table-actions">
                    <button className="table-icon-button" onClick={() => onEdit(project)}><Pencil size={15} /></button>
                    <button className="table-icon-button danger" onClick={() => onDelete(project.id)}><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
