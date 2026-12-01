import { describe, expect, it } from 'vitest'
import { getNotificationAction, publicCoverRows } from './notificationActions.js'
import { normalizeNotification } from './normalizeNotification.js'

describe('substitute notification actions', () => {
  it('각 지원자의 승인 번호와 학기별 누적을 함께 유지한다', () => {
    const first = { currentTerm: 2, previousTerm: null }
    const second = { currentTerm: 0, previousTerm: 4 }
    const request = { id: 91, responses: [
      { responseId: 21, teacherName: '가', teacherAction: 'ACCEPT', managerApproval: 'PENDING', coverCounts: first },
      { responseId: 22, teacherName: '나', teacherAction: 'REJECT', managerApproval: 'PENDING' },
      { responseId: 23, teacherName: '다', teacherAction: 'ACCEPT', managerApproval: 'PENDING', coverCounts: second },
    ] }
    expect(publicCoverRows([request], 'ADMIN').map(r => [r.responseId, r.applicant, r.coverCounts]))
      .toEqual([[21, '가', first], [23, '다', second]])
    expect(publicCoverRows([request], 'TEACHER')).toEqual([])
  })

  it('교사 보결 초대는 ACCEPT 대상으로 requestId를 쓴다', () => {
    const action = getNotificationAction(
      {
        type: 'SUBSTITUTE_REQUEST_INVITE',
        substituteRequestId: 1300,
        substituteStatus: 'OPEN',
      },
      'TEACHER',
    )
    expect(action).toEqual({ kind: 'extra-shift-respond', requestId: 1300 })
  })

  it('관리자 보결 알림은 substituteResponseId로 승인한다', () => {
    const action = getNotificationAction(
      {
        type: 'SUBSTITUTE_NOTIFY_ADMIN',
        substituteRequestId: 1300,
        substituteResponseId: 1400,
      },
      'ADMIN',
    )
    expect(action).toEqual({
      kind: 'extra-shift-approve',
      requestId: 1300,
      responseId: 1400,
    })
  })

  it('responseId가 없으면 관리자 승인 버튼을 만들지 않는다', () => {
    expect(
      getNotificationAction(
        { type: 'SUBSTITUTE_NOTIFY_ADMIN', substituteRequestId: 1300 },
        'ADMIN',
      ),
    ).toBeNull()
  })
})

describe('normalizeNotification', () => {
  it('read와 substituteResponseId를 화면 필드로 옮긴다', () => {
    const notification = normalizeNotification({
      id: 1600,
      type: 'SUBSTITUTE_NOTIFY_ADMIN',
      category: 'SUBSTITUTE',
      read: false,
      substituteRequestId: 1300,
      substituteResponseId: 1400,
    })
    expect(notification.id).toBe(1600)
    expect(notification.isRead).toBe(false)
    expect(notification.substituteResponseId).toBe(1400)
  })
})

it('hides public invites after a teacher reply and approvals after rejection or closure', () => {
  const invite = { type: 'SUBSTITUTE_REQUEST_INVITE', substituteRequestId: 17, substituteStatus: 'OPEN' }
  for (const action of ['ACCEPT', 'REJECT']) {
    expect(getNotificationAction({ ...invite, substituteWorkerAction: action }, 'TEACHER')).toBeNull()
  }
  const admin = { ...invite, type: 'SUBSTITUTE_NOTIFY_ADMIN', substituteResponseId: 81 }
  expect(getNotificationAction({ ...admin, substituteWorkerAction: 'REJECT' }, 'ADMIN')).toBeNull()
  expect(getNotificationAction({ ...admin, substituteManagerApproval: 'REJECTED' }, 'ADMIN')).toBeNull()
  expect(getNotificationAction({ ...admin, substituteStatus: 'FILLED' }, 'ADMIN')).toBeNull()
})
