# MOA 기획 및 구현 정리

## 서비스 개요

MOA는 Instagram DM의 ‘나에게 보내기’ 또는 사용자가 고른 부계정 채팅방에 공유해 둔 게시물과, YouTube·웹 등 다른 앱에서 공유한 링크를 한곳에 모아 자동 분류하는 개인 아카이브다. 장소가 확인된 저장 항목은 지도에서 다시 찾는다.

## 핵심 사용자 흐름

1. 첫 실행 온보딩에서 MOA의 목적과 저장 경로를 확인한다.
2. Instagram은 로그인 후 본인 DM의 채팅방 목록에서 자신 또는 부계정 대화를 선택한다.
3. 선택한 채팅방의 공유 게시물 링크를 가져와 Gemini가 장소·팁·영감 등으로 분류한다. 메시지 본문 전체를 읽어 정리하는 흐름은 제품 요구사항에 포함하지 않는다.
4. YouTube와 다른 앱은 공유하기로 전달받은 링크를 빠르게 저장하고 자동 분류한다.
5. 분류가 불확실하거나 장소를 찾지 못하면 사용자가 직접 수정하거나 미분류·장소 없이 저장한다.
6. 장소가 확인된 항목은 지도와 컬렉션에서 탐색한다.

## 현재 저장소 상태

- `index.html`, `style.css`, `app.js`: 반응형 보관함 프로토타입, 공유 링크/텍스트 입력, 로컬 브라우저 저장, 지도 표시
- `api/classify.js`: Vercel Node 함수용 Gemini 분류 API
- `server.mjs`: 로컬 개발용 정적 파일 서버와 같은 분류 API
- `문서/01_정보구조도_IA.md`~`문서/05_유사서비스_경쟁조사.md`: IA, 흐름, 기능, 와이어프레임, 경쟁 조사
- Figma: 화면구성도 및 DM 연결 안내·채팅방 선택·동기화 결과 화면을 별도로 설계

Instagram 로그인/DM 동기화는 아직 구현되어 있지 않다. 이 저장소의 현재 웹앱은 링크 또는 텍스트를 수동으로 받아 저장하는 프로토타입이다. Figma의 DM 화면도 UX 제안이며 실제 Meta 연동 상태를 뜻하지 않는다. Instagram 연동 가능 범위는 공식 API 및 계정·채팅방 유형 지원 여부를 먼저 확인해야 한다.

현재 데이터는 `localStorage`에 저장한다. Supabase 데이터베이스, 계정 로그인, 다중 기기 동기화는 연결하지 않았다. `GEMINI_API_KEY`를 설정하면 서버리스 API에서 Gemini 자동 분류를 호출한다. 키는 브라우저 코드에 넣지 않는다.

## 로컬 실행

Node.js 20 이상이 필요하다.

```powershell
npm run dev
```

브라우저에서 `http://localhost:4173`을 연다. Gemini 분류를 쓰려면 `.env.example`을 참고해 `GEMINI_API_KEY`를 로컬 환경 변수로 설정한다.

## Vercel 배포 준비

1. GitHub 저장소를 Vercel 프로젝트로 가져온다.
2. Framework Preset은 Other, Build Command는 `npm run build`, Output Directory는 프로젝트 루트(`.`)로 둔다.
3. Vercel 프로젝트 환경 변수에 `GEMINI_API_KEY`를 설정한다. 선택 사항으로 `GEMINI_MODEL`을 설정할 수 있다.
4. Preview 환경에서 링크 저장, 지도, 분류 API 응답을 확인한 후 Production 배포를 진행한다.

배포 전에 사용자의 별도 허락을 받는다. Supabase와 Railway 프로젝트는 아직 연결 대상이 없으며, 추후 백엔드 구조와 데이터 영속화 방식을 정한 뒤 필요한 계정·프로젝트 정보를 요청한다.

## 환경 변수

| 변수 | 용도 | 필수 여부 |
|---|---|---|
| `GEMINI_API_KEY` | Gemini 분류 API 인증 | AI 분류 사용 시 필수 |
| `GEMINI_MODEL` | Gemini 모델명 | 선택, 기본 `gemini-2.5-flash` |

경쟁 서비스 조사 내용은 가설과 기능 비교를 위한 기획 자료다. 시장 규모나 Instagram API의 현재 지원을 검증된 사실로 해석하지 않는다.
