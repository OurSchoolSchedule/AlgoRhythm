import { describe, expect, it } from 'vitest'
import { parseWorkspaceRoute, workspaceRouteHash } from './workspaceRoute.js'

describe('workspaceRoute', () => {
  it('reads a view and a lesson selection from the hash', () => {
    const route = parseWorkspaceRoute('#lesson-changes?date=2026-12-01&kind=SWAP&lesson=9&rev=3&teacher=4&school=1&term=2')
    expect(route.view).toBe('lesson-changes')
    expect(route.selection).toMatchObject({
      date: '2026-12-01',
      kind: 'SWAP',
      datedLessonId: 9,
      rev: 3,
      teacherId: 4,
      schoolId: 1,
      termId: 2,
    })
  })

  it('ignores anchors that are not screens', () => {
    expect(parseWorkspaceRoute('#desk-main')).toBeNull()
    expect(parseWorkspaceRoute('#missing')).toBeNull()
    expect(parseWorkspaceRoute('').view).toBe('home')
    expect(workspaceRouteHash('home')).toBe('')
  })

  it('round-trips a lesson selection', () => {
    const selection = {
      schoolId: 1,
      termId: 2,
      kind: 'SUBSTITUTE',
      date: '2026-12-01',
      datedLessonId: 9,
      rev: 3,
      teacherId: 4,
    }
    expect(parseWorkspaceRoute(workspaceRouteHash('lesson-changes', selection.date, selection)).selection)
      .toMatchObject(selection)
  })
})
