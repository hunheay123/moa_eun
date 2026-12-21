# MOA

MOA는 Instagram DM에 나에게 보내 둔 게시물과 YouTube·웹 등에서 공유한 링크를 모아 자동 분류하고, 장소를 지도에서 다시 찾게 돕는 개인 아카이브 웹앱이다.

## 현재 프로토타입

- 보관함 검색/필터와 지도 탐색
- 링크 또는 텍스트 저장, 브라우저 `localStorage` 보관
- Gemini 서버 API로 저장 내용 분류
- 장소 후보 확인 및 OpenStreetMap 지오코딩
- 상세 기획은 [`문서/README.md`](문서/README.md)부터 확인

Instagram DM 로그인 및 선택 채팅방 동기화는 아직 구현되지 않았다. DM 전용 화면은 Figma 기획이며 실제 API 연동을 의미하지 않는다. Supabase/Railway 데이터베이스와 계정 기능도 미연결 상태다.

## 로컬 실행

Node.js 20 이상:

```sh
npm run dev
```

`http://localhost:4173`에서 연다. Gemini 분류에는 `GEMINI_API_KEY` 환경 변수가 필요하다. 키를 프런트엔드 파일에 넣지 않는다.

## 화면 흐름 프로토타입

`http://localhost:4173/fe/index.html`에서 12개 모바일 화면을 눌러가며 온보딩, Instagram DM 채팅방 선택, 동기화 결과, 공유 저장, AI 검토, 예외 처리, 지도, 컬렉션 흐름을 체험한다. 화면은 흐름 확인용이며 Instagram 로그인/동기화 자체는 시뮬레이션이다.

## Vercel

저장소 루트에 `index.html`, `style.css`, `app.js`가 있고 `api/classify.js`가 서버리스 분류 엔드포인트다. Vercel 프로젝트에서 Framework Preset `Other`, Build Command `npm run build`, Output Directory `.`로 설정한다. `GEMINI_API_KEY`는 Vercel 환경 변수로 설정한다. 배포 전 사용자의 허락을 받는다.

```sh
npm run build
```

## CI 및 푸시 전 검사

GitHub Actions의 `CI` workflow가 모든 브랜치 푸시와 `main` 대상 PR에서 `npm run build`를 실행한다. 현재 작업 폴더에는 로컬 `pre-push` 훅도 설정되어 있어 `git push` 전에 같은 빌드 검사를 실행한다. 새 클론에서는 다음 명령으로 저장소 훅을 활성화한다.

```sh
git config core.hooksPath .githooks
```

Production CD는 아직 자동화하지 않았다. 현재 `moa_eun` Vercel 프로젝트는 별도 `moa_eun` GitHub 저장소와 연결되어 있고, 이 저장소(`moa`)의 변경을 자동 배포하지 않는다. Production 연결 변경은 배포 전 별도 허락을 받고 진행한다.
