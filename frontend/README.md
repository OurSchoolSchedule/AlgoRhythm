# 우리학교시간표 · Frontend

우리학교시간표의 웹 클라이언트입니다.
교사와 관리자가 시간표를 확인하고, 시간표 생성과 보결·교환 업무를 처리할 수 있도록 구성했습니다.

[프로젝트 소개](../README.md) · [백엔드](../backend/README.md) · [서비스](https://ourschoolschedule.vercel.app/) · [사용 가이드](https://ourschoolschedule.vercel.app/guide)

## 주요 화면

| 화면 | 기능 |
| --- | --- |
| 로그인·패스키 | 이메일 인증, 패스키 등록·로그인·관리 |
| 업무 홈·시간표 | 내 시간표, 담임 학급, 같은 학교의 다른 학급 조회 |
| 시간표 생성 | 학기 설정, 엑셀 검증, 학년별 운영 교시 설정, 후보 비교·게시 |
| 보결·교환 업무 | 가능한 교사·수업 선택, 보결 요청·공개 모집, 1:1 교환 |
| 할 일·요청 내역 | 교사 응답, 관리자 승인, 처리 상태 확인 |
| 관리자 도구 | 교사 명부, 가입 승인·거절, 학급·담임·부담임 관리 |
| AI 도우미 | 자연어 입력, 업무 내용 확인, 보결·교환 흐름 연결 |
| 프로필 | 이름 수정, 학교 가입, 계정 정보 확인 |

PC·모바일 화면과 라이트·다크·시스템 테마를 지원합니다.

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| 화면 | React 19, JavaScript, TypeScript |
| 개발·빌드 | Vite 8 |
| 서버 상태 | TanStack Query 5 |
| HTTP | Axios |
| 검사·테스트 | ESLint, TypeScript, Vitest, Testing Library |
| 배포 | Vercel |

- 실행 위치: `frontend/`
- 개발 서버: `http://localhost:5173`
- 경로 별칭: `@` → `src`

## 로컬 실행

Node.js 22.12 이상을 권장합니다. 저장소 루트에서 실행합니다.

```bash
cd frontend
npm ci
cp .env.example .env.local
```

`.env.local`을 아래와 같이 설정합니다.

```dotenv
VITE_API_BASE_URL=
API_PROXY_TARGET=http://localhost:8080
```

```bash
npm run dev
```

`http://localhost:5173`으로 접속합니다. 백엔드 준비는 [BE README](../backend/README.md#로컬-실행)를 참고합니다.

`.env.example`의 프록시 대상은 배포 API 주소이므로, 로컬 백엔드를 사용할 때는 위 값으로 변경해야 합니다. 환경파일을 바꾼 뒤에는 개발 서버를 다시 시작합니다.

### 환경변수와 API 연결

| 변수 | 설명 |
| --- | --- |
| `VITE_API_BASE_URL` | 로컬 프록시 사용 시 빈 값. 브라우저는 같은 출처의 `/api`로 요청 |
| `API_PROXY_TARGET` | Vite 개발 서버가 요청을 전달할 백엔드 주소 |

개발 환경에서는 Vite가 `/api`, `/oauth2` 요청을 백엔드로 전달합니다.
배포 환경에서는 [vercel.json](vercel.json)의 rewrite가 `https://edu.rssolplan.com`으로 전달합니다. 배포 시 `VITE_API_BASE_URL`은 비워 둡니다.

### 로컬 로그인

개발 모드의 localhost에서는 로그인 화면의 **로컬 개발 도구**를 사용할 수 있습니다. 개발 로그인은 백엔드의 로컬 개발 로그인 설정과 등록된 계정이 필요합니다.

현재 웹 로그인은 `ewha.ac.kr`, `gmail.com` 도메인만 허용합니다. BE 기본 시연 계정인 `@example.invalid`는 Swagger API 시연용이며, 웹 개발 로그인에는 사용할 수 없습니다.

## 개발·검사 명령

아래 명령은 `frontend/`에서 실행합니다.

| 명령 | 내용 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 배포 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 검사 |
| `npm run typecheck` | TypeScript 검사 |
| `npm test` | 일반 테스트 |
| `npm run test:watch` | 테스트 감시 모드 |
| `npm run test:school42:local` | 별도 로컬 School42 서버를 사용하는 HTTP 검사 |

## 코드 구성

| 위치 | 내용 |
| --- | --- |
| `src/entry.js` | 앱·사용 가이드·School42 페이지 진입 분기 |
| `src/App.jsx` | 인증·학교 연결 상태에 따른 화면 진입 |
| `src/components/layout/SchoolWorkspace.jsx` | 업무 메뉴와 공통 화면 구성 |
| `src/pages/` | 인증, 시간표, 명부, 프로필 등 업무 화면 |
| `src/api/` | API 호출과 인증 요청 처리 |
| `src/hooks/` | 화면·서버 상태 관련 훅 |
| `src/test/` | 테스트와 시연 fixture |
| `public/school42-files/` | 시연용 엑셀·생성 요청 예시 |
| `scripts/` | 데이터 생성·검산과 HTTP 검증 |

## 이메일 인증 후 패스키 발급

- 이메일 인증을 마치면 기존 패스키 등록 여부와 관계없이 **새 패스키 발급**을 표시합니다.
- 기존 키를 사용할 수 있으면 **등록한 패스키로 인증** 또는 첫 화면의 **패스키로 로그인**을 이용합니다.
- 새 키를 추가해도 계정·학교 소속과 기존 키는 유지됩니다. 분실한 키는 로그인 후 패스키 관리에서 삭제할 수 있습니다.
- 서버의 `nextStep: REGISTER`, `AUTHENTICATE`를 모두 처리하며 두 경우 모두 새 키 발급을 제공합니다.

등록 옵션 요청에는 이메일 인증의 일회용 `flowToken`을 사용합니다. 옵션 요청 시 토큰이 소비되므로 취소·실패 후 다시 등록하려면 이메일 인증이 필요합니다.

등록 완료 요청은 `includeRecoveryCode: false`를 사용하며, WebAuthn 검증이 끝난 업무 세션만 저장합니다. 복구 코드를 입력·보관하는 화면은 없습니다. 이메일 토큰은 메모리에만 두고, 계정 전환이나 화면 이탈 후 도착한 인증 응답은 사용하지 않습니다.

## School42 학년별 편성 및 학급 담당 시연

School42는 시연용 가상 학교 데이터입니다. 기본 학교는 `540001`, 학기는 `547001`이며 2026학년도 2학기 기준입니다.

| 항목 | 최종 통합 파일 |
| --- | ---: |
| 교사 | 42명 |
| 학급 | 21개 |
| 과목 | 35개 |
| 교사·과목·학급 배정 | 251건 |
| 주당 수업 | 671차시 |

### 적용 순서

1. [교사 명부](../backend/demo/school42-roster.xlsx)를 **관리자 도구 → 명부 일괄 등록**에서 검증하고 확정합니다.
2. **시간표 생성 → 생성할 학기 설정**에서 학기·기간·정규수업 제외일을 설정하고, [시수표·학급 담당 통합 XLSX](public/school42-files/teaching_load_42_homeroom_demo.xlsx)를 검증합니다. `시수표` 시트 기준 251건·671차시입니다.
3. **명부 일괄 등록 → 학급 담당**에서 같은 파일의 `학급담당` 시트를 적용합니다. 21개 학급의 담임·부담임 연결을 확인합니다.
4. **학년별 마지막 교시**를 아래 표대로 설정합니다. 1학년 금요일을 5교시로 줄이면 `29칸 / 30차시 · +1 초과`로 생성이 차단됩니다. 다시 6교시로 변경해 진행합니다.
5. 후보별 교사·학급 배치와 희망·기피 충족 결과를 비교합니다. 교사·학급·과목별로 몰린 수업도 확인합니다.
6. 적용일 `2026-11-23`으로 게시하고 학교·개인 시간표를 대조합니다. 2학년 7반은 수업 31차시와 운영 시간 안의 공강 1칸을 확인합니다.

| 학년 | 월 | 화 | 수 | 목 | 금 | 주간 배치 가능 교시 | 반별 주간 시수 | 학년 합계 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| 1 | 6 | 6 | 6 | 6 | 6 | 30 | 1~7반 각 30차시 | 210 |
| 2 | 7 | 6 | 6 | 7 | 6 | 32 | 1~6반 32차시, 7반 31차시 | 223 |
| 3 | 7 | 7 | 6 | 7 | 7 | 34 | 1~7반 각 34차시 | 238 |

생성 요청의 `validatedLoadId`는 실제 업로드 응답 값으로 사용합니다. 화면에 다시 들어와 검증 ID가 없다면 파일을 재검증합니다. [생성 요청 예시](public/school42-files/generate_request_42_grade_demo.json)도 같은 방식으로 ID를 바꿔 사용합니다.

정규수업 제외일은 해당 날짜에 적용합니다. 주간 편성 시수와 다른 주의 수업은 유지됩니다. 운영 시간 안의 **공강**과 마지막 교시 이후의 **수업 없음**을 구분합니다.

공개 보결은 관리자가 게시된 수업에서 모집하고, 가능한 교사가 지원한 뒤 관리자가 한 명을 승인하는 순서입니다.

### 시연 데이터 생성·검산

Python 3와 `openpyxl 3.1 이상`이 필요합니다. `frontend/`에서 실행합니다.

```bash
python scripts/school42_demo.py
python scripts/school42_demo.py --check
```

첫 명령은 저장소의 기존 시수표·교사 명부로부터 통합 XLSX와 조건 JSON을 생성하고, `--check`는 파일을 검산합니다.

### 업로드부터 게시까지 HTTP 검증

별도 로컬 School42 DB와 서버를 준비하고 다음 환경변수를 설정합니다.

| 변수 | 용도 |
| --- | --- |
| `SCHOOL42_ADMIN_TOKEN` | 로컬 관리자 세션 토큰 |
| `SCHOOL42_TEACHER_TOKEN` | 로컬 교사 세션 토큰 |
| `SCHOOL42_LOCAL_API` | 로컬 API 주소 |
| `SCHOOL42_TERM_ID` | 대상 학기. 기본값 547001 |
| `SCHOOL42_EFFECTIVE_FROM` | 다른 학기를 사용할 때의 게시 적용일 |

아래 명령은 Git Bash 등 Bash 기준입니다.

```bash
SCHOOL42_LOCAL_API=http://127.0.0.1:8080 node scripts/verify-school42-publication.mjs
```

이 검사는 명부 적용, 엑셀 검증, 후보 생성과 실제 게시를 수행합니다. 반복 실행하면 새 게시 버전이 생기므로 격리된 로컬 데이터로 실행합니다.

게시본을 별도로 검산할 때는 다음 응답 배열을 저장합니다.

| 요청 | 저장 파일 |
| --- | --- |
| `GET /api/timetable/year/2026/semester/2?termId=547001&weekOf=2026-11-23` | `week.json` |
| `GET /api/v2/terms/547001/homerooms` | `homerooms.json` |

```bash
python scripts/school42_demo.py --check --published-week week.json --homerooms homerooms.json
```

교사·과목·학급별 시수, 운영 교시, 중복 배정과 담임·부담임 연결을 대조합니다.

기존 2026학년도 1학기 리허설에서는 4월 21일을 수업 제외일로 설정했습니다. 해당 날짜는 0차시, 4월 20일 주는 538차시, 다음 주는 671차시로 기록했습니다. 이는 해당 리허설 입력에 대한 결과입니다.

## 기존 School42 공통 교시 회귀 검증

기존 회귀 fixture는 **252건·672차시**이며, 위의 최종 통합 파일과 구분합니다. `npm test`에는 이 fixture의 명부·시수 검산이 포함되어 있습니다.

실제 HTTP 검사 전에는 백엔드 로컬 환경의 별도 `algorhythm_demo` DB에 [School42 seed](src/test/fixtures/school42/school_seed.sql)를 적용합니다.

```bash
npm run test:school42:local
```

기본 주소는 `http://127.0.0.1:8080`입니다. 다른 로컬 포트는 `SCHOOL42_LOCAL_URL`로 지정합니다. 이 변수는 앞의 게시 스크립트에서 쓰는 `SCHOOL42_LOCAL_API`와 다릅니다.

테스트는 학교 540001·학기 547001의 입력으로 후보 전체를 검사합니다. 담임 조회 검사는 1학년 6반의 연결을 임시 등록한 뒤 원래 상태로 복원합니다.

게시까지 검사할 때는 게시 이력이 없는 원본 fixture에서 아래 명령을 실행합니다.

```bash
FE20_VERIFY_PUBLICATION=1 npm run test:school42:local
```

이 옵션은 후보를 실제로 게시합니다. 적용 주의 전체 672차시, 교사 542004의 15차시, 학급 544006의 32차시를 대조합니다.

## 관련 문서

- [BE 실행 방법](../backend/README.md#로컬-실행)
- [API 연동 규격](../backend/docs/m3-frontend-api.md)
- [PC·모바일 검증 기록](../docs/qa/school42-grade-profile/README.md)
- [사용 가이드](https://ourschoolschedule.vercel.app/guide)
- [School42 시연 안내](https://ourschoolschedule.vercel.app/school42)
