import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  LayoutDashboard,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  X,
  ClipboardList,
  ChevronLeft,
  ChevronRight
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
import {
  initialProjects,
  initialTasks,
  members,
  notificationsSeed,
  priorities,
  projectStages,
  projectStatuses,
  resourceData,
  taskStatuses,
  taskTypes
} from './data/seed'

const TODAY = new Date('2026-03-10')

const menuItems = [
  { key: 'dashboard', label: '대시보드', icon: LayoutDashboard },
  { key: 'projects', label: '프로젝트', icon: FolderKanban },
  { key: 'tasks', label: '작업', icon: ClipboardList },
  { key: 'resources', label: '리소스', icon: Users },
  { key: 'settings', label: '설정', icon: Settings }
]

const emptyProjectForm = {
  name: '',
  client: '',
  manager: '조성래',
  stage: '기획',
  progress: 0,
  status: '진행중',
  dueDate: '',
  priority: '보통',
  summary: ''
}

const emptyTaskForm = {
  title: '',
  projectId: '',
  assignee: '조성래',
  type: '퍼블리싱',
  progress: 0,
  status: '진행중',
  priority: '보통',
  dueDate: '',
  isNew: true
}

function formatDate(value) {
  if (!value) return '-'
  return value
}

function diffDaysFromToday(dateText) {
  const date = new Date(dateText)
  const diff = date.setHours(0, 0, 0, 0) - new Date(TODAY).setHours(0, 0, 0, 0)
  return Math.round(diff / (1000 * 60 * 60 * 24))
}

function getDdayLabel(dateText) {
  const diff = diffDaysFromToday(dateText)
  if (diff === 0) return 'D-day'
  if (diff > 0) return `D-${diff}`
  return `D+${Math.abs(diff)}`
}

function isDueWithinDays(dateText, days) {
  const diff = diffDaysFromToday(dateText)
  return diff >= 0 && diff <= days
}

function getStatusTone(status) {
  if (status === '지연') return 'warning'
  if (status === '완료') return 'success'
  if (status === '검수대기') return 'info'
  return 'default'
}

function getPriorityTone(priority) {
  if (priority === '높음') return 'warning'
  if (priority === '낮음') return 'muted'
  return 'info'
}

function paginate(items, page, size) {
  const total = Math.max(1, Math.ceil(items.length / size))
  const currentPage = Math.min(page, total)
  const start = (currentPage - 1) * size
  return {
    pageItems: items.slice(start, start + size),
    totalPages: total,
    currentPage
  }
}

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  if (currentPage <= 4) return [1, 2, 3, 4, 5, '...', totalPages]
  if (currentPage >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const [projects, setProjects] = useState(initialProjects)
  const [tasks, setTasks] = useState(initialTasks)
  const [notifications, setNotifications] = useState(notificationsSeed)
  const [globalKeyword, setGlobalKeyword] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const [projectKeyword, setProjectKeyword] = useState('')
  const [projectStatusFilter, setProjectStatusFilter] = useState('전체')
  const [projectStageFilter, setProjectStageFilter] = useState('전체')
  const [projectPriorityFilter, setProjectPriorityFilter] = useState('전체')
  const [projectManagerFilter, setProjectManagerFilter] = useState('전체')
  const [projectPage, setProjectPage] = useState(1)

  const [taskKeyword, setTaskKeyword] = useState('')
  const [taskStatusFilter, setTaskStatusFilter] = useState('전체')
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState('전체')
  const [taskTypeFilter, setTaskTypeFilter] = useState('전체')
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('전체')
  const [taskPage, setTaskPage] = useState(1)

  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [projectEditingId, setProjectEditingId] = useState(null)
  const [projectForm, setProjectForm] = useState(emptyProjectForm)

  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [taskEditingId, setTaskEditingId] = useState(null)
  const [taskForm, setTaskForm] = useState(emptyTaskForm)

  const unreadNotifications = useMemo(() => notifications.filter((item) => item.unread).length, [notifications])

  const normalizedGlobalKeyword = globalKeyword.trim().toLowerCase()

  const visibleProjectsForSearch = useMemo(() => {
    if (!normalizedGlobalKeyword) return projects
    return projects.filter((project) => {
      return [
        project.name,
        project.client,
        project.manager,
        project.stage,
        project.summary
      ].some((field) => String(field).toLowerCase().includes(normalizedGlobalKeyword))
    })
  }, [projects, normalizedGlobalKeyword])

  const visibleTasksForSearch = useMemo(() => {
    if (!normalizedGlobalKeyword) return tasks
    return tasks.filter((task) => {
      return [
        task.title,
        task.projectName,
        task.assignee,
        task.type
      ].some((field) => String(field).toLowerCase().includes(normalizedGlobalKeyword))
    })
  }, [tasks, normalizedGlobalKeyword])

  const dashboardStats = useMemo(() => {
    const activeCount = projects.filter((item) => item.status === '진행중').length
    const delayedCount = projects.filter((item) => item.status === '지연').length
    const doneCount = projects.filter((item) => item.status === '완료').length
    const thisWeekDue = tasks.filter((item) => isDueWithinDays(item.dueDate, 7) && item.status !== '완료').length
    return { activeCount, delayedCount, doneCount, thisWeekDue }
  }, [projects, tasks])

  const trendData = useMemo(() => {
    const base = [39, 45, 52, 61, 68, 74]
    return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((week, index) => ({
      week,
      progress: base[index] + Math.max(projects.length - 6, 0)
    }))
  }, [projects.length])

  const stageChartData = useMemo(() => {
    return projectStages.map((stage) => ({
      stage,
      count: projects.filter((item) => item.stage === stage).length
    }))
  }, [projects])

  const resourceChartData = useMemo(() => {
    return resourceData.map((item) => ({
      team: item.team,
      utilization: item.utilization
    }))
  }, [])

  const urgentTasks = useMemo(() => {
    return [...tasks]
      .filter((task) => task.status !== '완료')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 3)
  }, [tasks])

  const latestProjects = useMemo(() => {
    return [...visibleProjectsForSearch]
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5)
  }, [visibleProjectsForSearch])

  const recentActivity = useMemo(() => {
    return [
      { id: 1, text: '브랜드 리뉴얼 · 메인 페이지 퍼블리싱 진행률 75%', meta: '오늘' },
      { id: 2, text: '기업 사이트 고도화 · 접근성 QA 검수대기', meta: '오늘' },
      { id: 3, text: '캠페인 랜딩페이지 제작 · 완료 처리', meta: '어제' },
      { id: 4, text: '고객센터 개편 · 지연 상태 유지', meta: '어제' }
    ]
  }, [])

  const filteredProjects = useMemo(() => {
    return visibleProjectsForSearch.filter((project) => {
      const joined = [project.name, project.client, project.manager, project.summary].join(' ').toLowerCase()
      const matchesKeyword = !projectKeyword.trim() || joined.includes(projectKeyword.trim().toLowerCase())
      const matchesStatus = projectStatusFilter === '전체' || project.status === projectStatusFilter
      const matchesStage = projectStageFilter === '전체' || project.stage === projectStageFilter
      const matchesPriority = projectPriorityFilter === '전체' || project.priority === projectPriorityFilter
      const matchesManager = projectManagerFilter === '전체' || project.manager === projectManagerFilter
      return matchesKeyword && matchesStatus && matchesStage && matchesPriority && matchesManager
    })
  }, [
    visibleProjectsForSearch,
    projectKeyword,
    projectStatusFilter,
    projectStageFilter,
    projectPriorityFilter,
    projectManagerFilter
  ])

  const filteredTasks = useMemo(() => {
    return visibleTasksForSearch.filter((task) => {
      const joined = [task.title, task.projectName, task.assignee, task.type].join(' ').toLowerCase()
      const matchesKeyword = !taskKeyword.trim() || joined.includes(taskKeyword.trim().toLowerCase())
      const matchesStatus = taskStatusFilter === '전체' || task.status === taskStatusFilter
      const matchesAssignee = taskAssigneeFilter === '전체' || task.assignee === taskAssigneeFilter
      const matchesType = taskTypeFilter === '전체' || task.type === taskTypeFilter
      const matchesPriority = taskPriorityFilter === '전체' || task.priority === taskPriorityFilter
      return matchesKeyword && matchesStatus && matchesAssignee && matchesType && matchesPriority
    })
  }, [
    visibleTasksForSearch,
    taskKeyword,
    taskStatusFilter,
    taskAssigneeFilter,
    taskTypeFilter,
    taskPriorityFilter
  ])

  const projectPagination = useMemo(() => paginate(filteredProjects, projectPage, 7), [filteredProjects, projectPage])
  const taskPagination = useMemo(() => paginate(filteredTasks, taskPage, 7), [filteredTasks, taskPage])

  function changeMenu(menu) {
    setActiveMenu(menu)
    setNotificationsOpen(false)
  }

  function openCreateProjectModal() {
    setProjectEditingId(null)
    setProjectForm(emptyProjectForm)
    setProjectModalOpen(true)
  }

  function openEditProjectModal(project) {
    setProjectEditingId(project.id)
    setProjectForm({ ...project })
    setProjectModalOpen(true)
  }

  function closeProjectModal() {
    setProjectEditingId(null)
    setProjectForm(emptyProjectForm)
    setProjectModalOpen(false)
  }

  function submitProject(event) {
    event.preventDefault()

    if (!projectForm.name || !projectForm.client || !projectForm.manager || !projectForm.dueDate) {
      alert('프로젝트명, 클라이언트, 담당자, 마감일은 필수입니다.')
      return
    }

    const normalized = {
      ...projectForm,
      progress: Number(projectForm.progress)
    }

    if (projectEditingId) {
      setProjects((prev) =>
        prev.map((item) => (item.id === projectEditingId ? { ...normalized, id: projectEditingId } : item))
      )
      setTasks((prev) =>
        prev.map((task) =>
          task.projectId === projectEditingId
            ? { ...task, projectName: normalized.name }
            : task
        )
      )
    } else {
      const newId = Date.now()
      setProjects((prev) => [{ ...normalized, id: newId }, ...prev])
    }

    closeProjectModal()
  }

  function removeProject(id) {
    const target = projects.find((item) => item.id === id)
    if (!window.confirm(`'${target?.name ?? '프로젝트'}'를 삭제하시겠습니까?`)) return
    setProjects((prev) => prev.filter((item) => item.id !== id))
    setTasks((prev) => prev.filter((task) => task.projectId !== id))
  }

  function openCreateTaskModal() {
    setTaskEditingId(null)
    setTaskForm({
      ...emptyTaskForm,
      projectId: projects[0]?.id ?? ''
    })
    setTaskModalOpen(true)
  }

  function openEditTaskModal(task) {
    setTaskEditingId(task.id)
    setTaskForm({
      title: task.title,
      projectId: task.projectId,
      assignee: task.assignee,
      type: task.type,
      progress: task.progress,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      isNew: task.isNew
    })
    setTaskModalOpen(true)
  }

  function closeTaskModal() {
    setTaskEditingId(null)
    setTaskForm(emptyTaskForm)
    setTaskModalOpen(false)
  }

  function submitTask(event) {
    event.preventDefault()

    if (!taskForm.title || !taskForm.projectId || !taskForm.assignee || !taskForm.dueDate) {
      alert('작업명, 프로젝트, 담당자, 마감일은 필수입니다.')
      return
    }

    const project = projects.find((item) => item.id === Number(taskForm.projectId))
    if (!project) {
      alert('연결된 프로젝트를 찾을 수 없습니다.')
      return
    }

    const normalized = {
      title: taskForm.title,
      projectId: Number(taskForm.projectId),
      projectName: project.name,
      assignee: taskForm.assignee,
      type: taskForm.type,
      progress: Number(taskForm.progress),
      status: taskForm.status,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate,
      isNew: Boolean(taskForm.isNew)
    }

    if (taskEditingId) {
      setTasks((prev) => prev.map((item) => (item.id === taskEditingId ? { ...normalized, id: taskEditingId } : item)))
    } else {
      setTasks((prev) => [{ ...normalized, id: Date.now() }, ...prev])
    }

    closeTaskModal()
  }

  function removeTask(id) {
    const target = tasks.find((item) => item.id === id)
    if (!window.confirm(`'${target?.title ?? '작업'}'을 삭제하시겠습니까?`)) return
    setTasks((prev) => prev.filter((item) => item.id !== id))
  }

  function markNotificationsRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })))
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <div className="brand-mark">M</div>
            <div>
              <strong>M4NC</strong>
              <p>Project Workspace v7</p>
            </div>
          </div>

          <nav className="menu-list">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  className={`menu-item ${activeMenu === item.key ? 'active' : ''}`}
                  onClick={() => changeMenu(item.key)}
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
          <span>지연 {dashboardStats.delayedCount}건 · 읽지 않은 알림 {unreadNotifications}건</span>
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
                value={globalKeyword}
                onChange={(e) => setGlobalKeyword(e.target.value)}
                placeholder="프로젝트 / 작업 / 담당자 통합 검색"
              />
            </label>

            <div className="notification-wrap">
              <button
                className="icon-button icon-button--relative"
                type="button"
                aria-label="알림"
                onClick={() => setNotificationsOpen((prev) => !prev)}
              >
                <Bell size={16} />
                {unreadNotifications > 0 && <span className="notification-dot">{unreadNotifications}</span>}
              </button>

              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-head">
                    <strong>알림</strong>
                    <button type="button" className="mini-link-button" onClick={markNotificationsRead}>
                      모두 읽음 처리
                    </button>
                  </div>

                  <div className="notification-list">
                    {notifications.map((item) => (
                      <div key={item.id} className={`notification-item ${item.unread ? 'unread' : ''}`}>
                        <div className="notification-title-row">
                          <strong>{item.title}</strong>
                          {item.unread && <span className="pill pill-blue">New</span>}
                        </div>
                        <p>{item.target}</p>
                        <span>{item.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {activeMenu === 'projects' && (
              <button className="primary-button" onClick={openCreateProjectModal}>
                <Plus size={16} />
                프로젝트 추가
              </button>
            )}

            {activeMenu === 'tasks' && (
              <button className="primary-button" onClick={openCreateTaskModal}>
                <Plus size={16} />
                작업 추가
              </button>
            )}

            {(activeMenu === 'dashboard' || activeMenu === 'resources' || activeMenu === 'settings') && (
              <button className="primary-button" onClick={openCreateProjectModal}>
                <Plus size={16} />
                프로젝트 추가
              </button>
            )}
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

            <div className="dashboard-v7-grid">
              <section className="panel panel-wide">
                <div className="panel-head">
                  <div>
                    <h3>프로젝트 목록</h3>
                    <p>마감일 기준 정렬 · 전체 현황 확인</p>
                  </div>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>프로젝트명</th>
                        <th>클라이언트</th>
                        <th>담당 PM</th>
                        <th>단계</th>
                        <th>진행률</th>
                        <th>상태</th>
                        <th>마감일</th>
                        <th>우선순위</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestProjects.map((project) => (
                        <tr key={project.id}>
                          <td>
                            <div className="cell-title">
                              <strong>{project.name}</strong>
                              <span>{project.summary}</span>
                            </div>
                          </td>
                          <td>{project.client}</td>
                          <td>{project.manager}</td>
                          <td>{project.stage}</td>
                          <td>
                            <div className="progress-cell">
                              <div className="progress-line">
                                <span style={{ width: `${project.progress}%` }} />
                              </div>
                              <em>{project.progress}%</em>
                            </div>
                          </td>
                          <td><StatusBadge status={project.status} /></td>
                          <td>{project.dueDate}</td>
                          <td><PriorityBadge priority={project.priority} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel panel-side">
                <div className="panel-head">
                  <div>
                    <h3>마감 임박 작업</h3>
                    <p>오늘 기준 가까운 작업</p>
                  </div>
                </div>

                <div className="stack-list">
                  {urgentTasks.map((task) => (
                    <div className="task-brief" key={task.id}>
                      <div className="task-brief__top">
                        <strong>{task.title}</strong>
                        <span className={`dday ${diffDaysFromToday(task.dueDate) <= 1 ? 'danger' : ''}`}>
                          {getDdayLabel(task.dueDate)}
                        </span>
                      </div>
                      <p>{task.projectName}</p>
                      <div className="task-brief__meta">
                        <span>{task.assignee}</span>
                        <StatusBadge status={task.status} />
                      </div>
                      <div className="task-brief__meta">
                        <PriorityBadge priority={task.priority} />
                        {task.isNew && <span className="pill pill-blue">New</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="dashboard-grid bottom-grid">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>프로젝트 단계 분포</h3>
                    <p>현재 프로젝트가 어느 단계에 집중되어 있는지 확인</p>
                  </div>
                </div>

                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={270}>
                    <BarChart data={stageChartData}>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[10, 10, 0, 0]} fill="#2563eb" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>팀 리소스 현황</h3>
                    <p>투입률이 높은 팀을 빠르게 체크</p>
                  </div>
                </div>

                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={270}>
                    <AreaChart data={resourceChartData}>
                      <defs>
                        <linearGradient id="resourceFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0f172a" stopOpacity={0.26} />
                          <stop offset="100%" stopColor="#0f172a" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="team" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="utilization" stroke="#0f172a" strokeWidth={2.5} fill="url(#resourceFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className="dashboard-grid bottom-grid">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>프로젝트 진행 추이</h3>
                    <p>주차별 평균 진행률 변화</p>
                  </div>
                </div>

                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={250}>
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

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>최근 활동</h3>
                    <p>오늘 확인할 변경 사항</p>
                  </div>
                </div>

                <div className="stack-list">
                  {recentActivity.map((item) => (
                    <div className="activity-item" key={item.id}>
                      <strong>{item.text}</strong>
                      <span>{item.meta}</span>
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
                <p>검색, 상태, 단계, 우선순위, 담당자 기준으로 프로젝트를 관리합니다.</p>
              </div>
            </div>

            <section className="panel">
              <div className="filters-grid">
                <label className="field">
                  <span>검색</span>
                  <input value={projectKeyword} onChange={(e) => { setProjectKeyword(e.target.value); setProjectPage(1) }} placeholder="프로젝트명 / 클라이언트 / 담당자" />
                </label>

                <label className="field">
                  <span>상태</span>
                  <select value={projectStatusFilter} onChange={(e) => { setProjectStatusFilter(e.target.value); setProjectPage(1) }}>
                    <option>전체</option>
                    {projectStatuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>단계</span>
                  <select value={projectStageFilter} onChange={(e) => { setProjectStageFilter(e.target.value); setProjectPage(1) }}>
                    <option>전체</option>
                    {projectStages.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>우선순위</span>
                  <select value={projectPriorityFilter} onChange={(e) => { setProjectPriorityFilter(e.target.value); setProjectPage(1) }}>
                    <option>전체</option>
                    {priorities.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>담당자</span>
                  <select value={projectManagerFilter} onChange={(e) => { setProjectManagerFilter(e.target.value); setProjectPage(1) }}>
                    <option>전체</option>
                    {members.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>프로젝트명</th>
                      <th>클라이언트</th>
                      <th>담당 PM</th>
                      <th>단계</th>
                      <th>진행률</th>
                      <th>상태</th>
                      <th>우선순위</th>
                      <th>마감일</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectPagination.pageItems.map((project) => (
                      <tr key={project.id}>
                        <td>
                          <div className="cell-title">
                            <strong>{project.name}</strong>
                            <span>{project.summary}</span>
                          </div>
                        </td>
                        <td>{project.client}</td>
                        <td>{project.manager}</td>
                        <td>{project.stage}</td>
                        <td>
                          <div className="progress-cell">
                            <div className="progress-line">
                              <span style={{ width: `${project.progress}%` }} />
                            </div>
                            <em>{project.progress}%</em>
                          </div>
                        </td>
                        <td><StatusBadge status={project.status} /></td>
                        <td><PriorityBadge priority={project.priority} /></td>
                        <td>{project.dueDate}</td>
                        <td>
                          <div className="table-actions">
                            <button className="table-icon-button" type="button" onClick={() => openEditProjectModal(project)}>
                              <Pencil size={15} />
                            </button>
                            <button className="table-icon-button danger" type="button" onClick={() => removeProject(project.id)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {projectPagination.pageItems.length === 0 && (
                      <tr>
                        <td colSpan="9">
                          <div className="empty-state">검색 결과가 없습니다.</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={projectPagination.currentPage}
                totalPages={projectPagination.totalPages}
                onChange={setProjectPage}
              />
            </section>
          </section>
        )}

        {activeMenu === 'tasks' && (
          <section className="content-stack">
            <div className="stats-grid">
              <StatCard title="전체 작업" value={`${tasks.length}건`} icon={ClipboardList} tone="default" />
              <StatCard title="진행중" value={`${tasks.filter((item) => item.status === '진행중').length}건`} icon={BriefcaseBusiness} tone="default" />
              <StatCard title="검수대기" value={`${tasks.filter((item) => item.status === '검수대기').length}건`} icon={CalendarDays} tone="info" />
              <StatCard title="지연" value={`${tasks.filter((item) => item.status === '지연').length}건`} icon={AlertTriangle} tone="warning" />
            </div>

            <section className="panel">
              <div className="filters-grid">
                <label className="field">
                  <span>검색</span>
                  <input value={taskKeyword} onChange={(e) => { setTaskKeyword(e.target.value); setTaskPage(1) }} placeholder="작업명 / 프로젝트명 / 담당자" />
                </label>

                <label className="field">
                  <span>상태</span>
                  <select value={taskStatusFilter} onChange={(e) => { setTaskStatusFilter(e.target.value); setTaskPage(1) }}>
                    <option>전체</option>
                    {taskStatuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>담당자</span>
                  <select value={taskAssigneeFilter} onChange={(e) => { setTaskAssigneeFilter(e.target.value); setTaskPage(1) }}>
                    <option>전체</option>
                    {members.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>작업 유형</span>
                  <select value={taskTypeFilter} onChange={(e) => { setTaskTypeFilter(e.target.value); setTaskPage(1) }}>
                    <option>전체</option>
                    {taskTypes.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>

                <label className="field">
                  <span>우선순위</span>
                  <select value={taskPriorityFilter} onChange={(e) => { setTaskPriorityFilter(e.target.value); setTaskPage(1) }}>
                    <option>전체</option>
                    {priorities.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>작업명</th>
                      <th>프로젝트명</th>
                      <th>담당자</th>
                      <th>유형</th>
                      <th>진행률</th>
                      <th>상태</th>
                      <th>우선순위</th>
                      <th>마감일</th>
                      <th>New</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taskPagination.pageItems.map((task) => (
                      <tr key={task.id}>
                        <td><strong>{task.title}</strong></td>
                        <td>{task.projectName}</td>
                        <td>{task.assignee}</td>
                        <td>{task.type}</td>
                        <td>
                          <div className="progress-cell">
                            <div className="progress-line">
                              <span style={{ width: `${task.progress}%` }} />
                            </div>
                            <em>{task.progress}%</em>
                          </div>
                        </td>
                        <td><StatusBadge status={task.status} /></td>
                        <td><PriorityBadge priority={task.priority} /></td>
                        <td>
                          <div className="due-cell">
                            <span>{task.dueDate}</span>
                            <em className={`dday-inline ${diffDaysFromToday(task.dueDate) <= 1 ? 'danger' : ''}`}>
                              {getDdayLabel(task.dueDate)}
                            </em>
                          </div>
                        </td>
                        <td>{task.isNew ? <span className="pill pill-blue">New</span> : '-'}</td>
                        <td>
                          <div className="table-actions">
                            <button className="table-icon-button" type="button" onClick={() => openEditTaskModal(task)}>
                              <Pencil size={15} />
                            </button>
                            <button className="table-icon-button danger" type="button" onClick={() => removeTask(task.id)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {taskPagination.pageItems.length === 0 && (
                      <tr>
                        <td colSpan="10">
                          <div className="empty-state">검색 결과가 없습니다.</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={taskPagination.currentPage}
                totalPages={taskPagination.totalPages}
                onChange={setTaskPage}
              />
            </section>
          </section>
        )}

        {activeMenu === 'resources' && (
          <section className="content-stack">
            <div className="section-header-row">
              <div>
                <h2>리소스 관리</h2>
                <p>팀별 투입률과 병목 가능성을 빠르게 점검합니다.</p>
              </div>
            </div>

            <div className="resource-card-grid">
              {resourceData.map((item) => (
                <section className="panel resource-panel" key={item.team}>
                  <div className="resource-panel__head">
                    <div>
                      <h3>{item.team}</h3>
                      <p>{item.issue}</p>
                    </div>
                    <span className={`pill ${item.utilization >= 100 ? 'pill-red' : item.utilization >= 90 ? 'pill-amber' : 'pill-green'}`}>
                      {item.utilization}%
                    </span>
                  </div>

                  <div className="resource-stats">
                    <div>
                      <span>배정 인원</span>
                      <strong>{item.assigned}명</strong>
                    </div>
                    <div>
                      <span>가용 인원</span>
                      <strong>{item.available}명</strong>
                    </div>
                  </div>

                  <div className="progress-line large">
                    <span style={{ width: `${Math.min(item.utilization, 100)}%` }} />
                  </div>
                </section>
              ))}
            </div>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h3>팀별 투입률 차트</h3>
                  <p>100%를 넘는 팀은 병목 가능성이 있습니다.</p>
                </div>
              </div>

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={resourceChartData}>
                    <CartesianGrid vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="team" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="utilization" radius={[12, 12, 0, 0]} fill="#0f172a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </section>
        )}

        {activeMenu === 'settings' && (
          <section className="content-stack">
            <div className="section-header-row">
              <div>
                <h2>설정</h2>
                <p>대시보드 사용 기본값을 관리합니다.</p>
              </div>
            </div>

            <div className="settings-grid">
              <section className="panel settings-panel">
                <h3>알림 설정</h3>
                <div className="setting-row">
                  <span>마감 임박 알림</span>
                  <button className="toggle active">사용</button>
                </div>
                <div className="setting-row">
                  <span>지연 프로젝트 알림</span>
                  <button className="toggle active">사용</button>
                </div>
                <div className="setting-row">
                  <span>검수 완료 알림</span>
                  <button className="toggle">사용 안함</button>
                </div>
              </section>

              <section className="panel settings-panel">
                <h3>기본 보기 설정</h3>
                <div className="setting-row">
                  <span>기본 시작 화면</span>
                  <strong>대시보드</strong>
                </div>
                <div className="setting-row">
                  <span>기본 페이지 크기</span>
                  <strong>7개</strong>
                </div>
                <div className="setting-row">
                  <span>오늘 기준일</span>
                  <strong>2026-03-10</strong>
                </div>
              </section>

              <section className="panel settings-panel">
                <h3>상태 기준</h3>
                <div className="setting-row">
                  <span>진행중</span>
                  <StatusBadge status="진행중" />
                </div>
                <div className="setting-row">
                  <span>검수대기</span>
                  <StatusBadge status="검수대기" />
                </div>
                <div className="setting-row">
                  <span>지연</span>
                  <StatusBadge status="지연" />
                </div>
                <div className="setting-row">
                  <span>완료</span>
                  <StatusBadge status="완료" />
                </div>
              </section>

              <section className="panel settings-panel">
                <h3>데이터 초기화 안내</h3>
                <p className="muted-copy">
                  현재 버전은 프론트 시드 데이터 기반입니다.
                  새로고침하면 편집 내용은 초기 상태로 돌아옵니다.
                </p>
              </section>
            </div>
          </section>
        )}
      </main>

      {projectModalOpen && (
        <Modal title={projectEditingId ? '프로젝트 수정' : '프로젝트 추가'} onClose={closeProjectModal}>
          <form className="modal-form" onSubmit={submitProject}>
            <div className="form-grid">
              <label className="field">
                <span>프로젝트명</span>
                <input value={projectForm.name} onChange={(e) => setProjectForm((prev) => ({ ...prev, name: e.target.value }))} />
              </label>

              <label className="field">
                <span>클라이언트</span>
                <input value={projectForm.client} onChange={(e) => setProjectForm((prev) => ({ ...prev, client: e.target.value }))} />
              </label>

              <label className="field">
                <span>담당 PM</span>
                <select value={projectForm.manager} onChange={(e) => setProjectForm((prev) => ({ ...prev, manager: e.target.value }))}>
                  {members.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>단계</span>
                <select value={projectForm.stage} onChange={(e) => setProjectForm((prev) => ({ ...prev, stage: e.target.value }))}>
                  {projectStages.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>진행률</span>
                <input type="number" min="0" max="100" value={projectForm.progress} onChange={(e) => setProjectForm((prev) => ({ ...prev, progress: e.target.value }))} />
              </label>

              <label className="field">
                <span>상태</span>
                <select value={projectForm.status} onChange={(e) => setProjectForm((prev) => ({ ...prev, status: e.target.value }))}>
                  {projectStatuses.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>우선순위</span>
                <select value={projectForm.priority} onChange={(e) => setProjectForm((prev) => ({ ...prev, priority: e.target.value }))}>
                  {priorities.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>마감일</span>
                <input type="date" value={projectForm.dueDate} onChange={(e) => setProjectForm((prev) => ({ ...prev, dueDate: e.target.value }))} />
              </label>
            </div>

            <label className="field field-full">
              <span>요약</span>
              <textarea rows="4" value={projectForm.summary} onChange={(e) => setProjectForm((prev) => ({ ...prev, summary: e.target.value }))} />
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={closeProjectModal}>취소</button>
              <button type="submit" className="primary-button">{projectEditingId ? '수정 저장' : '프로젝트 등록'}</button>
            </div>
          </form>
        </Modal>
      )}

      {taskModalOpen && (
        <Modal title={taskEditingId ? '작업 수정' : '작업 추가'} onClose={closeTaskModal}>
          <form className="modal-form" onSubmit={submitTask}>
            <div className="form-grid">
              <label className="field">
                <span>작업명</span>
                <input value={taskForm.title} onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))} />
              </label>

              <label className="field">
                <span>프로젝트</span>
                <select value={taskForm.projectId} onChange={(e) => setTaskForm((prev) => ({ ...prev, projectId: e.target.value }))}>
                  <option value="">선택</option>
                  {projects.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>담당자</span>
                <select value={taskForm.assignee} onChange={(e) => setTaskForm((prev) => ({ ...prev, assignee: e.target.value }))}>
                  {members.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>작업 유형</span>
                <select value={taskForm.type} onChange={(e) => setTaskForm((prev) => ({ ...prev, type: e.target.value }))}>
                  {taskTypes.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>진행률</span>
                <input type="number" min="0" max="100" value={taskForm.progress} onChange={(e) => setTaskForm((prev) => ({ ...prev, progress: e.target.value }))} />
              </label>

              <label className="field">
                <span>상태</span>
                <select value={taskForm.status} onChange={(e) => setTaskForm((prev) => ({ ...prev, status: e.target.value }))}>
                  {taskStatuses.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>우선순위</span>
                <select value={taskForm.priority} onChange={(e) => setTaskForm((prev) => ({ ...prev, priority: e.target.value }))}>
                  {priorities.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="field">
                <span>마감일</span>
                <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm((prev) => ({ ...prev, dueDate: e.target.value }))} />
              </label>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={taskForm.isNew}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, isNew: e.target.checked }))}
              />
              <span>New 표시</span>
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={closeTaskModal}>취소</button>
              <button type="submit" className="primary-button">{taskEditingId ? '수정 저장' : '작업 등록'}</button>
            </div>
          </form>
        </Modal>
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
        <Icon size={20} />
      </div>
    </article>
  )
}

function StatusBadge({ status }) {
  return <span className={`status-badge tone-${getStatusTone(status)}`}>{status}</span>
}

function PriorityBadge({ priority }) {
  return <span className={`priority-badge tone-${getPriorityTone(priority)}`}>{priority}</span>
}

function Pagination({ currentPage, totalPages, onChange }) {
  const pages = getPageNumbers(currentPage, totalPages)
  if (totalPages <= 1) return null

  return (
    <div className="pagination">
      <button className="page-nav" disabled={currentPage === 1} onClick={() => onChange(currentPage - 1)}>
        <ChevronLeft size={15} />
      </button>

      {pages.map((page, index) =>
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="page-ellipsis">...</span>
        ) : (
          <button
            key={page}
            className={`page-button ${currentPage === page ? 'active' : ''}`}
            onClick={() => onChange(page)}
          >
            {page}
          </button>
        )
      )}

      <button className="page-nav" disabled={currentPage === totalPages} onClick={() => onChange(currentPage + 1)}>
        <ChevronRight size={15} />
      </button>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="table-icon-button" type="button" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
