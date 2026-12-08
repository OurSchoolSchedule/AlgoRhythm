# AlgoRhythm · 우리학교시간표

**고등학교 시간표 생성과 보결·교환 업무를 위한 웹 서비스**

2026 이화여자대학교 캡스톤디자인과창업프로젝트 · Team 알고리듬

[서비스](https://ourschoolschedule.vercel.app/) · [사용 가이드](https://ourschoolschedule.vercel.app/guide) · [Backend](backend/README.md) · [Frontend](frontend/README.md)

## 프로젝트 소개

학교 시간표는 학기 초에 편성한 뒤에도 계속 바뀝니다. 교사별 시수와 수업 가능 시간을 맞춰야 하고, 결원이 생기면 보결 교사를 찾거나 다른 수업과 교환해야 합니다.

우리학교시간표는 **시간표 생성부터 조회, 변경 요청, 교사 응답, 관리자 승인까지** 한 서비스에서 처리할 수 있도록 만든 프로젝트입니다.

관리자는 엑셀 시수표를 검증하고 시간표 후보를 비교해 게시합니다. 교사는 게시된 수업에서 보결·교환을 요청하고, 응답과 승인 결과를 같은 화면에서 확인합니다.

이 저장소는 `frontend/`와 `backend/`를 포함하는 최종 통합 저장소입니다. `backend/`에는 [AlgoRhythm-BE의 develop](https://github.com/OurSchoolSchedule/AlgoRhythm-BE/tree/develop) 소스를 Git subtree로 통합했습니다.

## 서비스 화면

![학급별 시간표](frontend/src/pages/guide/examples/school-week.webp)

시연 데이터로 구성한 학급별 시간표입니다. 개인·담임·다른 학급의 시간표를 조회하고, 날짜별 수업과 변경사항을 확인할 수 있습니다.

[시간표 후보 화면](docs/qa/school42-grade-profile/grade-candidate-desktop.webp) · [PC·모바일 검증 기록](docs/qa/school42-grade-profile/README.md)

## 주요 기능

| 기능 | 내용 |
| --- | --- |
| 시간표 생성 | 엑셀 시수 검증, 학년별 운영 교시와 교사 불가·희망·기피 조건 반영 |
| 후보 비교·게시 | 유효 후보 1~4개 비교, 적용일을 정해 게시 |
| 시간표 조회 | 개인·담임·학교 내 다른 학급 조회, 날짜별 변경 반영 |
| 보결·교환 | 지정 요청·공개 모집·1:1 교환, 교사 응답 후 관리자 승인 |
| 보결 횟수 확인 | 금학기·이전학기 확정 보결 횟수를 승인 화면에 표시 |
| 학교 관리 | 교사 명부, 가입 승인·거절, 학급과 담임·부담임 연결 |
| 인증 | 이메일 인증, 패스키 등록·로그인, 학교·역할별 권한 |
| AI 도우미 | 자연어로 시간표 조회와 업무 시작, 변경 전 내용 확인 |

현재 시연 버전의 이메일 허용 도메인은 `ewha.ac.kr`, `gmail.com`입니다.

## 주요 처리 흐름

### 시간표 편성

**명부 등록 → 시수표 업로드·검증 → 조건 설정 → 후보 생성·비교 → 게시**

간선 색칠로 초기 배치를 구하고, CSP 기반 백트래킹과 가지치기로 후보를 탐색합니다. 교사·학급 중복, 불가 교시, 학년별 운영 교시, 원본 시수를 검사합니다.

탐색 예산은 60초이며, 그 안에서 확보한 유효 후보를 최대 4개 제공합니다. 희망·기피 충족 결과와 교사 공강 등을 비교해 관리자가 한 안을 선택합니다.

### 보결·교환

**요청·모집 → 교사 수락·지원 → 관리자 승인 → 해당 날짜 수업 반영**

승인 시 수업의 최신 버전과 충돌을 다시 확인합니다. 재전송된 승인 요청은 멱등성 키로 중복 반영을 방지합니다.

### 자연어 입력

정형 표현은 서버의 규칙으로 해석하고, 추가 해석이 필요한 경우 OpenAI API를 사용합니다. 변경 작업은 미리보기와 사용자 확인을 거칩니다. 시간표 생성은 서버의 제약 탐색 엔진에서 수행합니다.

## 시스템 구조

최종 시연은 Vercel 프론트엔드와 Railway의 백엔드·MySQL·Redis 구성으로 진행했습니다.

```mermaid
flowchart TD
    User["교사 · 관리자"] --> Web["React 웹 앱 · Vercel"]
    Web -->|"HTTPS /api 프록시"| API

    subgraph Railway["Railway"]
        subgraph App["Spring Boot"]
            API["업무 API · 인증 · 권한"]
            Worker["시간표 편성 실행기"]
            API -->|"생성 작업"| Worker
        end
        DB[("MySQL")]
        Redis[("Redis")]
        API -->|"학교 · 수업 · 승인 이력"| DB
        Worker -->|"작업 상태 · 후보 결과"| DB
        API -->|"검증본 · 인증 상태 · AI 초안"| Redis
    end

    API -->|"이메일 인증"| Mail["Resend"]
    API -.->|"추가 자연어 해석"| LLM["OpenAI"]
```

편성 실행기는 Spring Boot 애플리케이션 내부에서 동작합니다. 생성 작업은 MySQL에 저장하고, 만료 시간이 필요한 검증본·인증 상태·AI 초안은 Redis에서 관리합니다.

### 클라우드 구성

테스트 환경은 Railway를 사용했습니다. 이후 가용성을 고려해 AWS 서울 리전에 ALB·EC2·RDS MySQL·ElastiCache for Valkey를 구성하고 인프라 연결을 검증했습니다.

AWS 테스트는 인프라 구축과 TLS 연결까지 확인한 이력입니다. 앱 릴리스와 운영 DNS 전환, 다중 AZ 장애 전환은 후속 단계로 정리했습니다. 검증에 사용한 AWS 리소스는 정리했습니다.

[BE 배포 아키텍처](backend/README.md#배포-아키텍처) · [Railway 설정](backend/docs/deployment/railway.md) · [AWS 설정](backend/docs/deployment/aws.md)

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| Frontend | React 19, JavaScript·TypeScript, Vite 8, TanStack Query, Axios |
| Backend | Java 17, Spring Boot 3.5.5, Spring Data JPA, JDBC, Gradle |
| 데이터베이스 | MySQL, Redis |
| 인증·엑셀 | Spring Security, JWT, WebAuthn, Apache POI |
| 외부 서비스 | Resend HTTP API, OpenAI API |
| 테스트 환경·개발 | Vercel, Railway, Docker, GitHub Actions |
| AWS 구축·연결 검증 | ALB·ACM, EC2, RDS MySQL, ElastiCache Valkey |
| 테스트 | JUnit, Spring Boot Test, Vitest, Testing Library |

## 시연 데이터

School42는 시연용 가상 학교 데이터입니다. 최종 시수표·학급 담당 통합 파일을 기준으로 합니다.

| 교사 | 학급 | 과목 | 배정 | 주당 수업 |
| ---: | ---: | ---: | ---: | ---: |
| 42명 | 21개 | 35개 | 251건 | 671차시 |

[통합 시연 엑셀](frontend/public/school42-files/teaching_load_42_homeroom_demo.xlsx) · [시연·검산 방법](frontend/README.md#school42-학년별-편성-및-학급-담당-시연)

## 저장소 구성과 실행

| 경로 | 내용 |
| --- | --- |
| `backend/` | 서버와 백엔드 테스트 |
| `frontend/` | 웹 클라이언트와 프론트엔드 테스트 |
| `backend/docs/` | API·편성 알고리즘·인증·명부 문서 |
| `backend/docs/deployment/` | Railway·AWS 설정과 배포 아키텍처 |
| `backend/demo/` | 로컬 API 시연 환경과 예제 데이터 |
| `frontend/public/school42-files/` | School42 시연 파일 |
| `docs/` | 기획·회의·검증 기록 |
| `.github/` | CI·배포 워크플로와 이슈·PR 템플릿 |

```bash
git clone https://github.com/OurSchoolSchedule/AlgoRhythm.git
cd AlgoRhythm
```

실행 환경과 명령은 각 README에 정리했습니다.

- [BE 실행·환경변수·테스트](backend/README.md#로컬-실행)
- [FE 실행·API 연결·시연](frontend/README.md#로컬-실행)
- [API 연동 규격](backend/docs/m3-frontend-api.md)
- [시간표 편성 알고리즘](backend/docs/m2-schedule-candidates.md)

## 팀

| 이름 | 담당 |
| --- | --- |
| 조상은 | 프로젝트 관리·기획 |
| 이시은 | Backend · AI |
| 정지유 | Frontend · Design |

## 구현 범위

현재는 교사·학급·과목·교시 단위의 주간 시간표와 날짜별 보결·교환을 다룹니다. 학생별 선택과목 시간표, 분반·합반, 전용 교실·이동 시간 최적화, 시험 감독 배정, NEIS 연계는 현재 지원 범위에 포함하지 않습니다.

## 저장소 공개 정책

본 저장소는 캡스톤 평가 및 공유를 위해 한시적으로 Public으로 운영하며, 평가 종료 후 Private으로 전환할 예정입니다. 별도 OSS 라이선스는 부여하지 않습니다.

DB·Redis 접속 정보, 메일 발송 키와 외부 API 키는 환경변수로 관리합니다.
