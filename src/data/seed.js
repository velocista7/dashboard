export const initialProjects = [
  {
    id: 1,
    name: '온실가스 관리시스템 구축',
    client: '삼성 SDS',
    manager: '조성래',
    progress: 68,
    status: '진행중',
    dueDate: '2026-03-10',
    priority: '높음',
    summary: 'UI 리뉴얼 및 반응형 정리'
  },
  {
    id: 2,
    name: '통합 구매 관리시스템 구축',
    client: '한화생명',
    manager: '조성래',
    progress: 42,
    status: '지연',
    dueDate: '2026-03-13',
    priority: '보통',
    summary: '상품상세·결제 흐름 개선, 운영자 요청 반영'
  },
  {
    id: 3,
    name: 'Nextprime SCM 모바일 CS 개선',
    client: '삼성 SDS',
    manager: '조성래',
    progress: 25,
    status: '진행중',
    dueDate: '2026-03-24',
    priority: '높음',
    summary: '프로젝트/회원/권한 관리 기능 구축'
  },
  {
    id: 4,
    name: 'SSG.COM 웹 개발 운영',
    client: 'SSG',
    manager: '조성래',
    progress: 100,
    status: '완료',
    dueDate: '2026-03-05',
    priority: '낮음',
    summary: '프로모션 랜딩 제작 및 GA 이벤트 연동'
  },
  {
    id: 5,
    name: '헥토 이노베이션 라운드 월렛 구축',
    client: '헥토',
    manager: '조성래',
    progress: 56,
    status: '진행중',
    dueDate: '2026-03-18',
    priority: '보통',
    summary: '운영 지표 시각화 및 주간 보고용 화면 구축'
  }
]

export const resourceData = [
  { team: '기획', assigned: 2, available: 1 },
  { team: '디자인', assigned: 3, available: 1 },
  { team: '퍼블리싱', assigned: 4, available: 2 },
  { team: '프론트엔드', assigned: 3, available: 1 }
]
