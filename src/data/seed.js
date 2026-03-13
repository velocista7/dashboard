export const initialProjects = [
  {
    id: 101,
    name: '브랜드 리뉴얼',
    client: '라이튼컴퍼니',
    manager: '조성래',
    stage: '퍼블리싱',
    progress: 68,
    status: '진행중',
    dueDate: '2026-03-12',
    priority: '높음',
    summary: '메인/서브 UI 리뉴얼 및 반응형 정리'
  },
  {
    id: 102,
    name: '쇼핑몰 템플릿 개선',
    client: '마켓온',
    manager: '김서연',
    stage: '디자인',
    progress: 42,
    status: '지연',
    dueDate: '2026-03-11',
    priority: '보통',
    summary: '상품상세·결제 흐름 개선 및 운영자 요청 반영'
  },
  {
    id: 103,
    name: 'B2B 관리자 구축',
    client: '오로라테크',
    manager: '이서준',
    stage: '개발',
    progress: 25,
    status: '진행중',
    dueDate: '2026-03-24',
    priority: '높음',
    summary: '회원/권한/프로젝트 관리 기능 구축'
  },
  {
    id: 104,
    name: '캠페인 랜딩페이지 제작',
    client: '에이펙스',
    manager: '박현우',
    stage: '운영',
    progress: 100,
    status: '완료',
    dueDate: '2026-03-05',
    priority: '낮음',
    summary: '프로모션 랜딩 제작 및 이벤트 연동'
  },
  {
    id: 105,
    name: '운영 리포트 대시보드',
    client: '미포',
    manager: '조성래',
    stage: '기획',
    progress: 56,
    status: '진행중',
    dueDate: '2026-03-18',
    priority: '보통',
    summary: '운영 지표 시각화 및 주간 보고 화면 구축'
  },
  {
    id: 106,
    name: '기업 사이트 고도화',
    client: '네오브릿지',
    manager: '최유진',
    stage: 'QA',
    progress: 82,
    status: '진행중',
    dueDate: '2026-03-14',
    priority: '높음',
    summary: '국문/영문 사이트 개편 및 접근성 점검'
  },
  {
    id: 107,
    name: '채용 플랫폼 유지보수',
    client: '잡픽',
    manager: '정하늘',
    stage: '운영',
    progress: 73,
    status: '진행중',
    dueDate: '2026-03-21',
    priority: '낮음',
    summary: '운영성 이슈 수정 및 배치 화면 개선'
  },
  {
    id: 108,
    name: '고객센터 개편',
    client: '핀플로우',
    manager: '김서연',
    stage: '퍼블리싱',
    progress: 47,
    status: '지연',
    dueDate: '2026-03-10',
    priority: '높음',
    summary: 'FAQ/문의/공지 템플릿 개편'
  },
  {
    id: 109,
    name: '입점사 관리자 개선',
    client: '셀러허브',
    manager: '이서준',
    stage: '개발',
    progress: 61,
    status: '진행중',
    dueDate: '2026-03-16',
    priority: '보통',
    summary: '정산/주문/상품 승인 UX 개선'
  }
]

export const initialTasks = [
  {
    id: 1001,
    projectId: 101,
    projectName: '브랜드 리뉴얼',
    title: '메인 페이지 퍼블리싱',
    assignee: '조성래',
    type: '퍼블리싱',
    progress: 75,
    status: '진행중',
    priority: '높음',
    isNew: true,
    dueDate: '2026-03-11'
  },
  {
    id: 1002,
    projectId: 101,
    projectName: '브랜드 리뉴얼',
    title: '서브 공통 템플릿 정리',
    assignee: '조성래',
    type: '퍼블리싱',
    progress: 55,
    status: '진행중',
    priority: '보통',
    isNew: false,
    dueDate: '2026-03-12'
  },
  {
    id: 1003,
    projectId: 102,
    projectName: '쇼핑몰 템플릿 개선',
    title: '상세페이지 UI 수정안 반영',
    assignee: '김서연',
    type: '디자인',
    progress: 40,
    status: '지연',
    priority: '높음',
    isNew: true,
    dueDate: '2026-03-10'
  },
  {
    id: 1004,
    projectId: 103,
    projectName: 'B2B 관리자 구축',
    title: '권한별 메뉴 정의',
    assignee: '이서준',
    type: '기획',
    progress: 35,
    status: '검수대기',
    priority: '보통',
    isNew: false,
    dueDate: '2026-03-13'
  },
  {
    id: 1005,
    projectId: 103,
    projectName: 'B2B 관리자 구축',
    title: '회원 관리 API 연결',
    assignee: '이서준',
    type: '개발',
    progress: 20,
    status: '진행중',
    priority: '높음',
    isNew: true,
    dueDate: '2026-03-18'
  },
  {
    id: 1006,
    projectId: 104,
    projectName: '캠페인 랜딩페이지 제작',
    title: '배포 후 최종 점검',
    assignee: '박현우',
    type: '운영',
    progress: 100,
    status: '완료',
    priority: '낮음',
    isNew: false,
    dueDate: '2026-03-05'
  },
  {
    id: 1007,
    projectId: 105,
    projectName: '운영 리포트 대시보드',
    title: 'KPI 카드 설계',
    assignee: '조성래',
    type: '기획',
    progress: 80,
    status: '진행중',
    priority: '보통',
    isNew: true,
    dueDate: '2026-03-14'
  },
  {
    id: 1008,
    projectId: 105,
    projectName: '운영 리포트 대시보드',
    title: '차트 컴포넌트 적용',
    assignee: '조성래',
    type: '퍼블리싱',
    progress: 52,
    status: '진행중',
    priority: '높음',
    isNew: true,
    dueDate: '2026-03-15'
  },
  {
    id: 1009,
    projectId: 106,
    projectName: '기업 사이트 고도화',
    title: '접근성 QA 체크',
    assignee: '최유진',
    type: 'QA',
    progress: 90,
    status: '검수대기',
    priority: '보통',
    isNew: false,
    dueDate: '2026-03-12'
  },
  {
    id: 1010,
    projectId: 108,
    projectName: '고객센터 개편',
    title: 'FAQ 리스트 마크업',
    assignee: '김서연',
    type: '퍼블리싱',
    progress: 30,
    status: '지연',
    priority: '높음',
    isNew: true,
    dueDate: '2026-03-10'
  },
  {
    id: 1011,
    projectId: 109,
    projectName: '입점사 관리자 개선',
    title: '주문 상세 화면 정리',
    assignee: '이서준',
    type: '개발',
    progress: 62,
    status: '진행중',
    priority: '보통',
    isNew: false,
    dueDate: '2026-03-16'
  },
  {
    id: 1012,
    projectId: 107,
    projectName: '채용 플랫폼 유지보수',
    title: '운영 이슈 수정 배포',
    assignee: '정하늘',
    type: '운영',
    progress: 70,
    status: '진행중',
    priority: '낮음',
    isNew: false,
    dueDate: '2026-03-17'
  }
]

export const resourceData = [
  { team: '기획', assigned: 2, available: 1, utilization: 82, issue: '안정' },
  { team: '디자인', assigned: 3, available: 1, utilization: 92, issue: '주의' },
  { team: '퍼블리싱', assigned: 4, available: 0, utilization: 110, issue: '병목 위험' },
  { team: '프론트엔드', assigned: 3, available: 1, utilization: 95, issue: '주의' },
  { team: 'QA', assigned: 2, available: 1, utilization: 74, issue: '안정' }
]

export const notificationsSeed = [
  { id: 1, title: '신규 수정 요청 등록', target: '브랜드 리뉴얼', time: '10분 전', unread: true },
  { id: 2, title: '마감 임박 작업 확인 필요', target: '고객센터 개편', time: '35분 전', unread: true },
  { id: 3, title: '검수 완료', target: '기업 사이트 고도화', time: '1시간 전', unread: false },
  { id: 4, title: '프로젝트 상태 변경', target: '캠페인 랜딩페이지 제작', time: '오늘', unread: false }
]

export const members = ['조성래', '김서연', '이서준', '박현우', '최유진', '정하늘']
export const projectStages = ['기획', '디자인', '퍼블리싱', '개발', 'QA', '운영']
export const projectStatuses = ['진행중', '지연', '완료']
export const priorities = ['낮음', '보통', '높음']
export const taskTypes = ['기획', '디자인', '퍼블리싱', '개발', 'QA', '운영']
export const taskStatuses = ['진행중', '검수대기', '지연', '완료']
