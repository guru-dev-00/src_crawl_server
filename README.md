# Toss Ad Crawl Server

토스 미니앱 광고 성과 데이터 크롤링 API 서버

## 개요

토스 비즈니스 콘솔에서 광고 그룹별 일별 리포트를 Playwright로 크롤링하여 tc_admin_web에 제공하는 API 서버입니다.

## 기술 스택

- **Framework**: guru-server (restify 기반)
- **Crawler**: Playwright (Chromium)
- **Runtime**: Node.js + TypeScript
- **Process Manager**: PM2

## 설치 및 실행

```bash
# 의존성 설치
npm install

# Playwright 브라우저 설치
npx playwright install chromium

# 빌드
npm run tscompile

# 로컬 실행 (개발)
npm run debug

# 프로덕션 실행 (PM2)
npm start
```

## API

### POST /

토스 미니앱 광고 성과 데이터를 크롤링합니다.

**Request:**
```json
{
  "startDate": "20250101",
  "endDate": "20250101"
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| startDate | string | N | 시작일 (yyyyMMdd 또는 yyyy-MM-dd), 기본값: 어제 |
| endDate | string | N | 종료일 (yyyyMMdd 또는 yyyy-MM-dd), 기본값: 어제 |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "adKey": "group-id-123",
      "dailyReports": [
        {
          "date": "2025-01-01",
          "impression": 1000,
          "ecpm": 500,
          "estimatedEarning": 123.45
        }
      ]
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|------|------|------|
| success | boolean | 성공 여부 |
| data | array | 광고 그룹별 데이터 |
| data[].adKey | string | 광고 그룹 ID |
| data[].dailyReports | array | 일별 리포트 |
| error | string | 실패 시 에러 메시지 |

## 환경 설정

### config/app.config.js (로컬)
```javascript
{
  port: 9000,
  appSettings: {
    host: 'http://localhost:9000',
    endpoints: {
      tcAdmin: 'https://admin-dev.treasurecomics.com'
    }
  }
}
```

### 환경별 설정 파일
- `config/app.config.js` - 로컬 기본
- `config/app.dev.config.js` - 개발 환경
- `config/app.prod.config.js` - 프로덕션 환경

## 토스 로그인 인증

1. 최초 실행 시 이메일/비밀번호로 로그인 시도
2. **토스 앱 푸시 인증** 필요 (60초 타임아웃)
3. 인증 완료 후 세션이 `browser-session.json`에 저장
4. 이후 요청에서 저장된 세션 재사용
5. 세션 만료 시 자동 재로그인 시도

> tc_admin_web에서 이 서버 호출 시 **120초 타임아웃** 설정 권장 (2FA 인증 대기 고려)

## 디렉토리 구조

```
src_toss_ad_crawl_server/
├── config/
│   ├── app.config.js
│   ├── app.dev.config.js
│   └── app.prod.config.js
├── src/
│   ├── app.ts                    # 서버 진입점
│   ├── @global/
│   │   └── errors.ts             # 에러 정의
│   ├── @modules/
│   │   └── tossMini.ts           # 크롤링 로직
│   └── controllers/
│       └── post.1.0.0.ts         # POST / 엔드포인트
├── package.json
└── tsconfig.json
```

## 연동 시스템

```
tc_admin_web (배치 서버 요청)
       │
       ▼
  POST / (이 서버)
       │
       ▼
토스 비즈니스 콘솔 API
       │
       ▼
  광고 성과 데이터 반환
       │
       ▼
tc_admin_web → TC/Redash DB 저장
```
