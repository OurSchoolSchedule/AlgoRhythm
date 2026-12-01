const VIEWS = new Set([
  'home',
  'timetable',
  'todos',
  'lesson-changes',
  'history',
  'schedule-create',
  'subject-manage',
  'admin',
])

function numberParam(params, key) {
  const value = Number(params.get(key))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function parseWorkspaceRoute(hash = '') {
  const raw = String(hash).replace(/^#/, '')
  if (!raw) return { view: 'home' }
  const [path, query = ''] = raw.split('?')
  if (!VIEWS.has(path)) return null
  const view = path
  const params = new URLSearchParams(query)
  const date = params.get('date') || undefined
  const lesson = numberParam(params, 'lesson')
  const selection = lesson
    ? {
        schoolId: numberParam(params, 'school') ?? undefined,
        termId: numberParam(params, 'term') ?? undefined,
        kind: params.get('kind') === 'SWAP' ? 'SWAP' : 'SUBSTITUTE',
        date: date ?? '',
        datedLessonId: lesson,
        rev: numberParam(params, 'rev') ?? 0,
        teacherId: numberParam(params, 'teacher') ?? 0,
      }
    : undefined
  return { view, date, selection }
}

export function workspaceRouteHash(view, date, selection) {
  if (!view || view === 'home' || !VIEWS.has(view)) return ''
  const params = new URLSearchParams()
  const when = selection?.date || date
  if (when) params.set('date', when)
  if (selection?.kind === 'SWAP' || selection?.kind === 'SUBSTITUTE') params.set('kind', selection.kind)
  if (selection?.datedLessonId) params.set('lesson', String(selection.datedLessonId))
  if (selection?.rev) params.set('rev', String(selection.rev))
  if (selection?.teacherId) params.set('teacher', String(selection.teacherId))
  if (selection?.schoolId) params.set('school', String(selection.schoolId))
  if (selection?.termId) params.set('term', String(selection.termId))
  const query = params.toString()
  return `#${view}${query ? `?${query}` : ''}`
}
