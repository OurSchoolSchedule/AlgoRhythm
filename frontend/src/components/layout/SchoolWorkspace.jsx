import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { useHomeSession } from '@/hooks/useHomeSession'
import { useHomeNotices, useHomeProfile } from '@/hooks/homeReads'
import { useTermChoice } from '@/hooks/useTermChoice'
import { getStoredTheme, setThemePreference } from '@/theme'
import { toISODate } from '@/utils'
import HomeContent from '@/pages/home/HomeContent'
import PasskeyMenu from '@/pages/auth/PasskeyMenu'
import { Dialog, Icon, Profile } from '@/pages/home/HomePanels'
import '@/pages/home/home.css'
import TimetableView from '@/pages/schedule/TimetableView'
import ScheduleTodoTab from '@/pages/schedule/ScheduleTodoTab'
import SubjectManageView from '@/pages/store/SubjectManageView'
import HistoryView, { AdminView } from '@/pages/history/HistoryView'
import UnavailabilityDialog from '@/components/schedule/UnavailabilityDialog'
import AIFloatingChat from '@/components/common/AIFloatingChat'
import { ThemeSwitch } from './HeaderUserMenu'
import NotificationSidebar from './NotificationSidebar'
import ProfileSchoolDialog from './ProfileSchoolDialog'
import ServiceFooter from './ServiceFooter'
import { MenuToggle, MobileNavigation, WorkspaceNavigation } from './WorkspaceNavigation'
import { parseWorkspaceRoute, workspaceRouteHash } from '@/utils/workspaceRoute.js'

const ScheduleCreateView = lazy(() => import('@/pages/schedule/ScheduleCreateView'))
const LessonChangesView = lazy(() => import('@/pages/schedule/LessonChangesView'))
const phoneQuery = '(max-width: 719px)'

function workspaceMenu(menus) {
  return [
    { view: 'home', icon: 'home', label: '업무 홈', allowed: true },
    {
      view: 'timetable',
      icon: 'timetable',
      label: '시간표',
      allowed: menus.timetable,
    },
    { view: 'todos', icon: 'todos', label: '할 일', allowed: menus.timetable },
    {
      view: 'lesson-changes',
      icon: 'history',
      label: '보결·교환 업무',
      allowed: menus.respondToChange || menus.approve,
    },
    {
      view: 'history',
      icon: 'history',
      label: '요청 내역',
      allowed: menus.timetable,
    },
    {
      view: 'schedule-create',
      icon: 'create',
      label: '시간표 생성',
      allowed: menus.generate,
    },
    {
      view: 'subject-manage',
      icon: 'settings',
      label: '과목·수업 관리',
      allowed: menus.generate,
    },
    {
      view: 'admin',
      icon: 'school',
      label: '관리자 도구',
      allowed: menus.generate,
    },
  ].filter((item) => item.allowed)
}

function observePhone(change) {
  const media = window.matchMedia?.(phoneQuery)
  media?.addEventListener('change', change)
  return () => media?.removeEventListener('change', change)
}

function DetailView({ view, date, selection, navigate, role, onOpenNotices }) {
  switch (view) {
    case 'todos':
      return <ScheduleTodoTab date={toISODate()} userRole={role} />
    case 'lesson-changes':
      return (
        <LessonChangesView
          key={selection ? JSON.stringify(selection) : (date ?? 'menu')}
          initialDate={date}
          selection={selection}
          onHome={() => navigate('home')}
        />
      )
    case 'schedule-create':
      return <ScheduleCreateView />
    case 'subject-manage':
      return <SubjectManageView />
    case 'history':
      return <HistoryView onOpenNotices={onOpenNotices} />
    case 'admin':
      return <AdminView navigate={navigate} />
  }
}

function DetailProfile({ session, openPanel }) {
  const { choice } = useTermChoice(session)
  const { profile } = useHomeProfile(session, choice.academicYear, choice.termId)
  return (
    <Dialog title="내 프로필" onClose={() => openPanel(null)}>
      <Profile
        home={{ access: session.access, profile }}
        onSettings={() => openPanel('settings')}
        onPreferences={() => openPanel('preferences')}
      />
    </Dialog>
  )
}

function Workspace({ session, navigate: onNavigate, onLogout, passkeyButton }) {
  const menuPreference = `workspace-menu-collapsed/${session.userId ?? 'preview'}`
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => sessionStorage.getItem(menuPreference) === 'true',
  )
  function toggleSidebar() {
    const collapsed = !sidebarCollapsed
    sessionStorage.setItem(menuPreference, String(collapsed))
    setSidebarCollapsed(collapsed)
  }
  const pageKey = `school-board-page/${session.userId}/${session.scope.schoolId}`
  const [page, setPage] = useState(() => {
    const route = parseWorkspaceRoute(window.location.hash)
    if (route?.view && route.view !== 'home') return route
    if (session.access.queries.datedLessons && sessionStorage.getItem(pageKey) === 'timetable') {
      return { view: 'timetable' }
    }
    return { view: 'home' }
  })
  const [panel, openPanel] = useState(null)
  const [theme, setTheme] = useState(getStoredTheme)
  const phone = useSyncExternalStore(
    observePhone,
    () => window.matchMedia?.(phoneQuery).matches ?? false,
  )
  const notices = useHomeNotices(session)
  const { menus, queries } = session.access
  const items = workspaceMenu(menus)
  const allowedViews = items.map((item) => item.view).join('\n')
  const showView = (next) => {
    if (next.view === 'timetable') sessionStorage.setItem(pageKey, 'timetable')
    else sessionStorage.removeItem(pageKey)
    const hash = workspaceRouteHash(next.view, next.date, next.selection)
    const nextUrl = `${window.location.pathname}${window.location.search}${hash}`
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (currentUrl !== nextUrl) window.history.pushState(null, '', nextUrl)
    setPage(next)
  }
  const navigate = (view, ...args) => {
    if (!items.some((item) => item.view === view)) return
    openPanel(null)
    const next = { view, date: args[0], selection: args[1] }
    showView(next)
    onNavigate?.(view, ...args)
  }
  useEffect(() => {
    const hash = workspaceRouteHash(page.view, page.date, page.selection)
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
    }
    // 첫 화면(세션에 남은 시간표 포함)만 주소에 맞춘다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const views = new Set(allowedViews.split('\n').filter(Boolean))
    const applyRoute = () => {
      const route = parseWorkspaceRoute(window.location.hash)
      if (!route) return
      if (route.view !== 'home' && !views.has(route.view)) {
        sessionStorage.removeItem(pageKey)
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
        setPage({ view: 'home' })
        return
      }
      if (route.view === 'timetable') sessionStorage.setItem(pageKey, 'timetable')
      else sessionStorage.removeItem(pageKey)
      openPanel(null)
      setPage(route)
    }
    window.addEventListener('popstate', applyRoute)
    window.addEventListener('hashchange', applyRoute)
    if (page.view !== 'home' && !views.has(page.view)) applyRoute()
    return () => {
      window.removeEventListener('popstate', applyRoute)
      window.removeEventListener('hashchange', applyRoute)
    }
  }, [allowedViews, page.view, pageKey])
  const home = page.view === 'home'
  const role = queries.adminProfile ? 'admin' : 'worker'
  const nav = { items, currentView: page.view, navigate, onLogout }
  return (
    <div
      className={home ? 'school-desk' : 'school-desk desk-detail'}
      data-menu-collapsed={sidebarCollapsed}
    >
      <a className="desk-skip" href="#desk-main">
        본문으로 건너뛰기
      </a>
      <header className="desk-top">
        <div className="desk-leading">
          {phone ? (
            <MobileNavigation {...nav} />
          ) : (
            <MenuToggle expanded={!sidebarCollapsed} onToggle={toggleSidebar} />
          )}
          <span className="desk-mark">
            <Icon name="brand" />
          </span>
          <strong className="desk-brand-name">우리학교시간표</strong>
        </div>
        <div className="desk-school">
          <Icon name="school" />
          <span>{session.school?.name || '우리학교시간표'}</span>
        </div>
        <div className="desk-tools">
          <ThemeSwitch
            value={theme}
            onChange={(value) => {
              setThemePreference(value)
              setTheme(value)
            }}
          />
          {session.userId != null && passkeyButton}
          {menus.notifications && (
            <button
              className="desk-icon desk-bell"
              onClick={() => openPanel('notices')}
              aria-label="알림센터 열기"
            >
              <Icon name="bell" />
              {!notices.isError && notices.data?.some((notice) => !notice.read) && <i />}
            </button>
          )}
          {menus.profile && (
            <button
              className="desk-icon desk-profile-trigger"
              onClick={() => openPanel('profile')}
              aria-label="프로필 열기"
            >
              <Icon name="person" />
            </button>
          )}
        </div>
      </header>
      {!phone && (
        <aside id="desk-work-menu" className="desk-sidebar" hidden={sidebarCollapsed}>
          <p className="desk-group-label">업무 메뉴</p>
          <WorkspaceNavigation {...nav} />
        </aside>
      )}
      {home ? (
        <HomeContent session={session} navigate={navigate} panel={panel} openPanel={openPanel} />
      ) : page.view === 'timetable' ? (
        <TimetableView session={session} navigate={navigate} panel={panel} openPanel={openPanel} />
      ) : (
        <main className="desk-main" id="desk-main" tabIndex="-1">
          <Suspense fallback={<p role="status">업무 화면을 여는 중입니다.</p>}>
            <DetailView
              view={page.view}
              date={page.date}
              selection={page.selection}
              navigate={navigate}
              role={role}
              onOpenNotices={() => openPanel('notices')}
            />
          </Suspense>
          <AIFloatingChat />
        </main>
      )}
      <ServiceFooter />
      {panel === 'profile' && menus.profile && !home && (
        <DetailProfile session={session} openPanel={openPanel} />
      )}
      {panel === 'notices' && menus.notifications && (
        <Dialog title="알림센터" onClose={() => openPanel(null)}>
          <NotificationSidebar
            open
            userRole={role}
            onOpenChanges={() => navigate('lesson-changes')}
            onClose={() => openPanel(null)}
          />
        </Dialog>
      )}
      {panel === 'settings' && menus.profile && (
        <ProfileSchoolDialog isAdmin={queries.adminProfile} onClose={() => openPanel(null)} />
      )}
      {panel === 'preferences' && queries.teacherProfile && (
        <UnavailabilityDialog onClose={() => openPanel(null)} />
      )}
    </div>
  )
}

function AccountWorkspace({ session, ...props }) {
  const scope = session.scope
  return (
    <PasskeyMenu>
      {(passkeyButton) => (
        <Workspace
          key={[scope.userId, scope.generation, scope.schoolId, scope.position, scope.employment].join('/')}
          session={session}
          passkeyButton={passkeyButton}
          {...props}
        />
      )}
    </PasskeyMenu>
  )
}

export default function SchoolWorkspace(props) {
  const session = useHomeSession()
  return <AccountWorkspace key={session.userId} session={session} {...props} />
}
