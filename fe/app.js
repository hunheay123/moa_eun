const app = document.getElementById('app');
const toast = document.getElementById('toast');
const photo = {
  cafe: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=700&q=82',
  bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=82',
  food: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=82',
  poster: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=82',
};
const initialItems = [
  { id: 'onion', title: '어니언 성수', detail: '인스타그램 · 오늘', category: '카페', image: photo.cafe, place: true },
  { id: 'poster', title: '메들린 작은 포스터', detail: '인스타그램 · 어제', category: '영감', image: photo.poster, place: false },
  { id: 'food', title: '소소한 식탁', detail: '지도 · 6월 18일', category: '맛집', image: photo.food, place: true },
];
const storedItems = (() => {
  try {
    const value = JSON.parse(localStorage.getItem('moa.front.items.v1') || 'null');
    return Array.isArray(value) ? value : initialItems;
  } catch { return initialItems; }
})();
const state = {
  screen: location.hash.slice(1) || (localStorage.getItem('moa.front.onboarded') ? 'home' : 'onboarding'),
  items: storedItems,
  pendingUrl: '',
  memo: '',
  selectedChat: '내게 보내기',
  selectedPlace: 'onion',
  selectedCategory: '카페',
  selectedMapFilter: '전체 카테고리',
  toastTimer: 0,
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function statusBar() {
  return '<div class="statusbar"><strong>9:41</strong><span class="status-icons" aria-label="통신 상태">▮▮▮  ◒  ▰</span></div>';
}

function brand() {
  return '<span class="brand"><span class="brand-mark">M</span>MOA</span>';
}

function header(title = '', { back = true, right = '' } = {}) {
  return `<header class="appbar center">${back ? '<button class="icon-button back-button" data-action="back" aria-label="뒤로">‹</button>' : ''}<span class="appbar-title">${esc(title)}</span>${right}</header>`;
}

function bottomNav(active) {
  const entries = [
    ['home', '⌂', '홈'],
    ['map', '⌖', '지도'],
    ['collections', '▤', '컬렉션'],
    ['profile', '♙', '프로필'],
  ];
  return `<nav class="bottom-nav" aria-label="주요 메뉴">${entries.map(([id, icon, label]) => `<button class="nav-button ${id === active ? 'active' : ''}" data-route="${id}" ${id === active ? 'aria-current="page"' : ''}><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join('')}</nav>`;
}

function itemRow(item) {
  return `<button class="saved-row" data-action="open-item" data-id="${esc(item.id)}"><img class="saved-image" src="${esc(item.image)}" alt=""><span class="saved-info"><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></span><span class="tag ${item.category === '맛집' ? 'rose' : ''}">${esc(item.category)}</span></button>`;
}

function sourceCard() {
  const host = state.pendingUrl ? (() => { try { return new URL(state.pendingUrl).hostname.replace(/^www\./, ''); } catch { return '공유 링크'; } })() : 'Instagram';
  return `<article class="card source-card"><img class="source-thumb" src="${photo.cafe}" alt="성수 카페 게시물 이미지"><div class="source-copy"><div class="source-label"><span>◎ ${esc(host)}에서 공유됨</span><a href="${state.pendingUrl ? esc(state.pendingUrl) : '#'}" target="_blank" rel="noreferrer" data-action="open-source">원본 열기 ↗</a></div><strong>@seongsu.weekend</strong><p>오래된 공장에 자리 잡은 카페와 구운 빵. 성수에서 보내는 느긋한 주말.</p></div></article>`;
}

function homeScreen() {
  const displayItems = [...state.items].slice(0, 3);
  return `${statusBar()}<header class="appbar"><button class="plain-brand" data-route="home" aria-label="MOA 홈">${brand()}</button><div class="top-actions"><button class="icon-button" data-action="search" aria-label="검색">⌕</button><button class="profile-dot" data-route="profile" aria-label="프로필">은</button></div></header><section class="screen-body"><h1 class="home-title">나만의 취향 보관함</h1><p class="lead">흘려보낸 영감과 장소를 한 곳에 차곡차곡.</p><button class="card action-card inbox" data-route="quick-save"><span class="action-icon">▣</span><span class="action-copy"><strong>미분류 인박스</strong><small>분류를 기다리는 저장이 있어요</small></span><span class="action-count">12개</span><span class="chevron">›</span></button><button class="card action-card dm" data-route="instagram-guide"><span class="action-icon">◎</span><span class="action-copy"><strong>인스타그램 DM 가져오기</strong><small>내게 보낸 게시물을 한 번에</small></span><span class="chevron">›</span></button><section class="card share-card"><h2 class="share-title">다른 앱에서 공유하기</h2><div class="share-row"><input id="shareUrl" class="share-input" type="url" inputmode="url" placeholder="공유한 링크 붙여넣기" aria-label="공유 링크"><button class="mini-button" data-action="save-link">＋ 저장</button></div><p class="share-note">YouTube · 지도 · 어디서 공유하든 링크를 모아봐요</p></section><div class="section-heading"><h2>최근 저장</h2><button data-route="collections">전체 보기 ›</button></div><div class="saved-list">${displayItems.map(itemRow).join('')}</div></section>${bottomNav('home')}`;
}

function quickSaveScreen() {
  return `${statusBar()}${header('빠른 저장')}<section class="screen-body"><h1 class="screen-title">무엇을 모아둘까요?</h1><p class="lead">원본과 함께 분류, 장소, 메모를 저장해요.</p>${sourceCard()}<div class="block-label">✧ 자동 분류</div><div class="card auto-card"><div class="auto-line"><span>✧</span><span>카페 · 장소</span><span class="confidence">확신도 92%</span></div><div class="auto-line"><span>⌖</span><span>장소 후보 · 어니언 성수<small>서울 성동구 아차산로9길 8</small></span><span class="chevron">›</span></div></div><div class="block-label">컬렉션</div><select id="collectionSelect" class="select-input"><option>서울 카페</option><option>주말에 가고 싶은 곳</option><option>새 컬렉션 만들기</option></select><div class="block-label">메모 <span class="eyebrow">선택</span></div><textarea id="saveMemo" class="memo-input" placeholder="기억하고 싶은 한마디를 남겨보세요.">${esc(state.memo)}</textarea></section><div class="sticky-actions"><button class="primary-button" data-action="review">▣ 보관함에 저장</button></div>`;
}

function reviewScreen() {
  const places = [
    ['onion', '어니언 성수', '서울 성동구 아차산로9길 8', '0.3 km'],
    ['another', '어니언 안국', '서울 종로구 계동길 5', '8.4 km'],
  ];
  return `${statusBar()}${header('AI 검토')}<section class="screen-body"><h1 class="screen-title">저장 전에 확인해요</h1><p class="lead">분류와 장소가 맞는지 한 번만 확인해 주세요.</p>${sourceCard()}<div class="card auto-card" style="margin-top:9px"><div class="auto-line"><span>✧</span><strong>Gemini 분류 결과</strong><span class="confidence">신뢰도 92%</span></div><div class="chip-row" style="margin-top:8px"><button class="chip ${state.selectedCategory === '카페' ? 'selected' : ''}" data-action="category" data-value="카페">카페</button><button class="chip ${state.selectedCategory === '맛집' ? 'selected' : ''}" data-action="category" data-value="맛집">맛집</button></div></div><div class="block-label">장소 후보</div>${places.map(([id, title, address, distance]) => `<button class="place-option ${state.selectedPlace === id ? 'selected' : ''}" data-action="place" data-value="${id}"><span class="radio-mark"></span><span class="place-option-copy"><strong>${title}</strong><small>${address}</small></span><span class="distance">${distance}</span></button>`).join('')}<div class="button-row" style="margin-top:7px"><button class="secondary-button" data-route="place-missing">⌕ 직접 검색</button><button class="secondary-button" data-action="place" data-value="none">장소 없이 저장</button></div><div class="warning-card"><strong>⚠ 이미 저장한 게시물이에요</strong><p>같은 인스타그램 링크가 서울 카페 컬렉션에 있어요. 그래도 새 항목으로 저장할 수 있습니다.</p><p>▸ 어니언 성수 · 서울 카페</p></div></section><div class="sticky-actions"><button class="secondary-button" data-action="open-item" data-id="onion">↗ 기존 열기</button><button class="primary-button" data-action="complete-save">✓ 계속 저장</button></div>`;
}

function mapScreen() {
  const pins = [
    ['onion', '어니언 성수', '58%', '37%', ''],
    ['food', '소소한 식탁', '31%', '59%', 'green'],
    ['cafe2', '로우키 성수', '78%', '40%', ''],
    ['bakery', '서울숲 베이커리', '72%', '67%', 'green'],
  ];
  const current = pins.find((pin) => pin[0] === state.selectedPlace) || pins[0];
  return `${statusBar()}<header class="appbar"><span class="map-title"><span class="action-icon">▧</span>지도 탐색</span><button class="icon-button" data-action="map-settings" aria-label="지도 설정">⚙</button></header><section class="screen-body"><input class="map-search" id="mapSearch" placeholder="⌕  장소, 지역 또는 컬렉션 검색" aria-label="지도 장소 검색"><div class="map-filters"><button class="chip ${state.selectedMapFilter === '성동구' ? 'selected' : ''}" data-action="map-filter" data-value="성동구">⌖ 성동구</button><button class="chip ${state.selectedMapFilter === '전체 카테고리' ? 'selected' : ''}" data-action="map-filter" data-value="전체 카테고리">⌄ 전체 카테고리</button><button class="chip ${state.selectedMapFilter === '미방문' ? 'selected' : ''}" data-action="map-filter" data-value="미방문">미방문</button></div><div class="map-canvas" role="img" aria-label="성수동 저장 장소 지도"><span class="map-label" style="left:12%;top:16%">서울숲</span><span class="map-label" style="left:55%;top:13%">성수역</span><span class="map-label" style="left:26%;top:42%">뚝섬역</span><span class="map-label" style="right:12%;bottom:25%">서울숲길</span>${pins.map(([id, title, x, y, tone], index) => `<button class="map-pin ${tone} ${state.selectedPlace === id ? 'active' : ''}" style="left:${x};top:${y}" data-action="map-pin" data-value="${id}" aria-label="${title}"><span>${index + 1}</span></button>`).join('')}<button class="map-control" data-action="map-center" aria-label="현재 위치">⌖</button></div><article class="card place-sheet"><div class="place-sheet-top"><img src="${photo.cafe}" alt=""><div class="place-sheet-copy"><strong>${current[1]}</strong><small>★ 4.5 · 카페 · 서울 성동구</small></div><span class="tag mint">가고 싶음</span></div><div class="place-sheet-note">저장한 이유 · 햇살 가득한 오래된 공장 카페</div><div class="button-row"><button class="secondary-button" data-action="open-item" data-id="onion">↗ 원본 보기</button><button class="primary-button" data-action="visited">✓ 방문 완료</button></div></article></section>${bottomNav('map')}`;
}

function collectionScreen() {
  return `${statusBar()}<header class="appbar"><span class="map-title">컬렉션</span><button class="icon-button" data-action="new-collection" aria-label="컬렉션 추가">＋</button></header><section class="screen-body"><h1 class="screen-title">취향별로 모아봐요</h1><p class="lead">저장한 장소와 영감을 한눈에 정리해요.</p><div class="collection-grid"><button class="collection-card" data-route="collection-detail"><img src="${photo.cafe}" alt=""><strong>서울 카페</strong><small>장소 12개 · 최근 저장 오늘</small></button><button class="collection-card" data-route="collection-detail"><img src="${photo.food}" alt=""><strong>주말 맛집</strong><small>장소 8개 · 최근 저장 어제</small></button><button class="collection-card" data-route="collection-detail"><img src="${photo.poster}" alt=""><strong>디자인 영감</strong><small>링크 6개 · 최근 저장 6월 18일</small></button><button class="collection-card" data-route="collection-detail"><img src="${photo.bakery}" alt=""><strong>나중에 가볼 곳</strong><small>장소 4개 · 최근 저장 6월 15일</small></button></div><div class="section-heading"><h2>최근 저장</h2><button data-route="home">홈에서 보기 ›</button></div><div class="saved-list">${state.items.slice(0, 3).map(itemRow).join('')}</div></section>${bottomNav('collections')}`;
}

function collectionDetailScreen() {
  return `${statusBar()}${header('컬렉션 상세', { right: '<button class="icon-button more-button" data-action="collection-menu" aria-label="더 보기">···</button>' })}<section class="screen-body"><div class="collection-cover"><img src="${photo.cafe}" alt="서울 카페 사진"><div class="cover-copy"><h2>서울 카페</h2><p>카페 · 장소 12개</p></div></div><div class="section-heading"><h2>저장한 장소</h2><button data-action="sort">최근 저장⌄</button></div><div class="saved-list">${state.items.map(itemRow).join('')}</div><button class="primary-button" style="width:100%;margin-top:12px" data-route="quick-save">＋ 장소 추가하기</button></section>${bottomNav('collections')}`;
}

function placeMissingScreen() {
  return `${statusBar()}${header('빠른 저장')}<section class="screen-body"><h1 class="screen-title">장소 후보가 없어요</h1><p class="lead">장소를 검색하거나 링크만 먼저 저장할 수 있어요.</p>${sourceCard()}<div class="block-label">장소 직접 입력 <span class="tag">위치 확인</span></div><div class="share-row"><input class="text-input" id="placeQuery" placeholder="장소 이름 또는 주소"><button class="mini-button" data-action="place-search">검색</button></div><div class="warning-card" style="background:var(--butter);border-color:var(--butter)"><strong>⌖ 위치가 확인된 장소는 지도에 표시돼요</strong><p>장소는 저장한 뒤에도 추가할 수 있어요.</p></div><div class="block-label">컬렉션</div><select class="select-input"><option>서울 카페</option><option>나중에 가볼 곳</option></select><div class="block-label">메모 <span class="eyebrow">선택</span></div><textarea class="memo-input" placeholder="기억하고 싶은 한마디를 남겨보세요.">${esc(state.memo)}</textarea></section><div class="sticky-actions"><button class="primary-button" data-action="complete-save">▣ 장소 없이 저장</button></div>`;
}

function classificationFailedScreen() {
  return `${statusBar()}${header('AI 검토')}<section class="screen-body"><h1 class="screen-title">자동 분류를 못 했어요</h1><p class="lead">직접 분류하거나 미분류로 먼저 저장할 수 있어요.</p>${sourceCard()}<div class="warning-card" style="margin-top:10px"><strong>⚠ Gemini 분류 결과 없음</strong><p>자동 분류 결과를 가져오지 못했어요. 원본 링크는 그대로 저장할 수 있어요.</p></div><div class="block-label">분류 직접 선택</div><div class="chip-row">${['미분류', '카페', '맛집', '영감', '유용한 정보'].map((label) => `<button class="chip ${state.selectedCategory === label ? 'selected' : ''}" data-action="category" data-value="${label}">${label}</button>`).join('')}</div><div class="block-label">컬렉션</div><select class="select-input"><option>컬렉션 선택 안 함</option><option>서울 카페</option></select></section><div class="sticky-actions"><button class="primary-button" data-action="complete-save">✓ 미분류로 저장</button></div>`;
}

function instagramGuideScreen() {
  return `${statusBar()}${header('DM 가져오기')}<section class="screen-body"><div class="chip-row" style="margin:4px 0 13px"><span class="chip selected">1 연결</span><span class="chip">2 채팅방 선택</span><span class="chip">3 가져오기</span></div><div class="onboarding-mark">◎</div><h1 class="screen-title">인스타그램 DM<br><span style="color:var(--teal-deep)">꺼내 모으기</span></h1><p class="lead">나에게 보냈거나 부계정에 공유한 게시물을 MOA에 모아 정리해요.</p><article class="card" style="padding:11px"><div class="auto-line"><span class="action-icon">◎</span><span>선택한 채팅방의 게시물 링크만 가져와요</span></div><p class="share-note" style="font-size:9px;line-height:1.5">DM 메시지 본문과 첨부 파일은 저장하지 않아요.</p></article><article class="card" style="padding:11px;margin-top:7px"><div class="auto-line"><span class="action-icon">✧</span><span>Gemini가 카테고리와 장소를 정리해요</span></div><p class="share-note" style="font-size:9px;line-height:1.5">분류 결과는 저장 전에 직접 확인할 수 있어요.</p></article><div class="warning-card" style="margin-top:9px"><strong>Instagram 계정 연동은 준비 중이에요</strong><p>현재 프론트 화면에서는 채팅방 선택 예시를 볼 수 있습니다.</p></div><button class="primary-button" style="width:100%;margin-top:10px" data-route="chat-select">채팅방 선택 화면 보기</button><button class="secondary-button" style="width:100%;margin-top:7px" data-route="home">나중에 하기</button></section>`;
}

function chatSelectScreen() {
  const chats = [
    ['내게 보내기', '내 계정 · @eunheay', '나'],
    ['취향 저장용 부계', '부계정 · @my.archive', '취'],
    ['주말 계획', '그룹 채팅 · 친구 2명', '주'],
  ];
  return `${statusBar()}${header('DM 채팅방 선택')}<section class="screen-body"><div class="chip-row" style="margin:4px 0 12px"><span class="chip selected">연결</span><span class="chip selected">채팅방 선택</span><span class="chip">가져오기</span></div><h1 class="screen-title">어느 채팅방에서<br>가져올까요?</h1><p class="lead">게시물을 공유한 내 채팅방이나 부계정을 선택해요.</p>${chats.map(([name, detail, avatar], index) => `<button class="chat-row ${state.selectedChat === name ? 'selected' : ''}" data-action="chat" data-value="${name}"><span class="chat-avatar ${index === 1 ? 'green' : ''}">${avatar}</span><span class="chat-info"><strong>${name}</strong><small>${detail}</small></span><span class="check">✓</span></button>`).join('')}<div class="warning-card" style="background:var(--butter);border-color:var(--butter)"><p>선택한 채팅방에서 공유된 게시물 링크만 가져와요. 메시지 내용과 첨부 파일은 저장하지 않아요.</p></div></section><div class="sticky-actions"><button class="primary-button" data-route="sync-result">가져오기 미리보기</button></div>`;
}

function syncResultScreen() {
  const examples = [
    ['어니언 성수', photo.cafe, '장소 · 성수동'],
    ['소소한 식탁', photo.food, '맛집 · 연남동'],
    ['메들린 작은 포스터', photo.poster, '영감 · 디자인'],
  ];
  return `${statusBar()}${header('DM 동기화 결과')}<section class="screen-body"><div class="chip-row" style="margin:4px 0 12px"><span class="chip selected">연결</span><span class="chip selected">채팅방 선택</span><span class="chip selected">가져오기</span></div><h1 class="screen-title">링크를 가져왔어요</h1><p class="lead">${esc(state.selectedChat)}에서 공유한 링크를 정리했어요.</p><div class="sync-counts"><div class="sync-count"><strong>8</strong><small>가져온 링크</small></div><div class="sync-count"><strong>6</strong><small>자동 분류</small></div><div class="sync-count"><strong>2</strong><small>확인 필요</small></div></div><div class="block-label">Gemini 자동 분류 <span class="tag mint">예시 결과</span></div><div class="saved-list">${examples.map(([title, image, detail], index) => `<article class="saved-row"><img class="saved-image" src="${image}" alt=""><span class="saved-info"><strong>${title}</strong><small>${detail}</small></span><span class="tag ${index === 2 ? 'rose' : ''}">${index === 2 ? '검토' : '92%'}</span></article>`).join('')}</div><div class="warning-card" style="background:var(--butter);border-color:var(--butter)"><p>중복 링크 1개는 제외했어요. 저장할 항목과 분류는 직접 바꿀 수 있습니다.</p></div></section><div class="sticky-actions"><button class="primary-button" data-action="save-sync">분류한 항목 저장</button></div>`;
}

function onboardingScreen() {
  return `${statusBar()}<header class="appbar"><span>${brand()}</span><span class="eyebrow">나만 보는 공간</span></header><section class="screen-body onboarding"><div class="onboarding-mark">M</div><div class="eyebrow">YOUR PERSONAL ARCHIVE</div><h1>좋아하는 것을<br><em>한곳에 모아.</em></h1><p class="lead">Instagram DM으로 보낸 게시물도, 다른 앱에서 발견한 링크도 MOA에 담아보세요.</p><div class="onboarding-art" aria-hidden="true"><div class="art-note"><i></i><i></i><i></i><i></i></div><div class="art-map"><b>⌖</b></div></div><article class="card feature-card"><span class="feature-number">01</span><span class="feature-copy"><strong>링크가 모이고</strong><small>채팅방이나 공유 메뉴에서 간편하게 저장</small></span></article><article class="card feature-card"><span class="feature-number rose">02</span><span class="feature-copy"><strong>AI가 정리해요</strong><small>장소와 유용한 정보를 자동 분류</small></span></article><button class="primary-button" style="width:100%;margin-top:12px" data-action="start">MOA 시작하기</button><button class="secondary-button" style="width:100%;margin-top:7px" data-action="skip-onboarding">연결 없이 먼저 둘러보기</button></section>`;
}

function profileScreen() {
  return `${statusBar()}<header class="appbar"><span class="map-title">프로필</span><button class="icon-button" data-action="settings" aria-label="설정">⚙</button></header><section class="screen-body"><article class="card profile-card"><div class="profile-user"><span class="profile-avatar">은</span><span class="saved-info"><strong>나만의 보관함</strong><small>나만 보는 취향 아카이브</small></span></div></article><div class="section-heading"><h2>내 보관함</h2></div><button class="settings-row" data-route="collections"><span>컬렉션 관리</span><span>›</span></button><button class="settings-row" data-route="map"><span>저장한 장소 지도</span><span>›</span></button><button class="settings-row" data-route="instagram-guide"><span>Instagram DM 가져오기</span><span>›</span></button><button class="settings-row" data-action="backend-note"><span>계정 및 개인정보</span><span>›</span></button></section>${bottomNav('profile')}`;
}

const screens = {
  home: homeScreen,
  'quick-save': quickSaveScreen,
  'ai-review': reviewScreen,
  map: mapScreen,
  collections: collectionScreen,
  'collection-detail': collectionDetailScreen,
  'place-missing': placeMissingScreen,
  'classification-failed': classificationFailedScreen,
  'instagram-guide': instagramGuideScreen,
  'chat-select': chatSelectScreen,
  'sync-result': syncResultScreen,
  onboarding: onboardingScreen,
  profile: profileScreen,
};

function render() {
  const view = screens[state.screen] || homeScreen;
  app.innerHTML = view();
}

function navigate(screen, replace = false) {
  if (!screens[screen]) return;
  state.screen = screen;
  const url = `#${screen}`;
  if (replace) history.replaceState({ screen }, '', url);
  else history.pushState({ screen }, '', url);
  render();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function persistItems() {
  localStorage.setItem('moa.front.items.v1', JSON.stringify(state.items));
}

function saveCurrentItem() {
  const item = {
    id: `saved-${Date.now()}`,
    title: state.selectedPlace === 'none' ? '공유한 게시물' : '어니언 성수',
    detail: state.pendingUrl ? '다른 앱에서 공유 · 방금' : '인스타그램 · 방금',
    category: state.selectedCategory,
    image: photo.cafe,
    place: state.selectedPlace !== 'none',
  };
  state.items.unshift(item);
  persistItems();
  localStorage.setItem('moa.front.onboarded', '1');
  navigate('home');
  showToast('보관함에 저장했어요.');
}

function actionFrom(event) {
  const target = event.target;
  const routeButton = target.closest('[data-route]');
  if (routeButton) { navigate(routeButton.dataset.route); return; }
  const actionButton = target.closest('[data-action]');
  if (!actionButton) return;
  const { action, value, id } = actionButton.dataset;

  if (action === 'back') {
    if (history.state?.screen) history.back();
    else navigate('home', true);
  } else if (action === 'save-link') {
    const input = document.getElementById('shareUrl');
    const valueText = input?.value.trim() || '';
    if (valueText && !/^https?:\/\//i.test(valueText)) { showToast('https://로 시작하는 링크를 붙여넣어 주세요.'); return; }
    state.pendingUrl = valueText;
    navigate('quick-save');
  } else if (action === 'review') {
    state.memo = document.getElementById('saveMemo')?.value || '';
    navigate('ai-review');
  } else if (action === 'complete-save') {
    saveCurrentItem();
  } else if (action === 'category') {
    state.selectedCategory = value;
    render();
  } else if (action === 'place') {
    state.selectedPlace = value;
    render();
  } else if (action === 'map-filter') {
    state.selectedMapFilter = value;
    render();
  } else if (action === 'map-pin') {
    state.selectedPlace = value;
    render();
  } else if (action === 'map-center') {
    showToast('저장한 장소를 지도 중앙에 모았어요.');
  } else if (action === 'visited') {
    showToast('방문 완료로 표시했어요.');
  } else if (action === 'chat') {
    state.selectedChat = value;
    render();
  } else if (action === 'save-sync') {
    const imported = [
      { id: `sync-${Date.now()}-1`, title: '어니언 성수', detail: 'Instagram DM · 방금', category: '카페', image: photo.cafe, place: true },
      { id: `sync-${Date.now()}-2`, title: '소소한 식탁', detail: 'Instagram DM · 방금', category: '맛집', image: photo.food, place: true },
      { id: `sync-${Date.now()}-3`, title: '메들린 작은 포스터', detail: 'Instagram DM · 방금', category: '영감', image: photo.poster, place: false },
    ];
    state.items = [...imported, ...state.items];
    persistItems();
    navigate('home');
    showToast('예시 링크를 보관함에 담았어요.');
  } else if (action === 'start' || action === 'skip-onboarding') {
    localStorage.setItem('moa.front.onboarded', '1');
    navigate('home');
  } else if (action === 'open-item') {
    navigate('collection-detail');
  } else if (action === 'search') {
    const query = prompt('저장한 링크와 장소를 검색해요.');
    if (query?.trim()) showToast(`“${query.trim()}” 검색 결과를 보여드릴게요.`);
  } else if (action === 'new-collection') {
    showToast('컬렉션 만들기는 화면 설계에 포함되어 있어요.');
  } else if (action === 'collection-menu' || action === 'sort' || action === 'settings' || action === 'map-settings') {
    showToast('이 설정은 프론트 화면에서 준비 중이에요.');
  } else if (action === 'place-search') {
    const query = document.getElementById('placeQuery')?.value.trim();
    showToast(query ? `“${query}” 장소 후보를 확인해요.` : '장소 이름이나 주소를 입력해 주세요.');
  } else if (action === 'backend-note') {
    showToast('계정 기능은 백엔드 연동 후 사용할 수 있어요.');
  } else if (action === 'open-source') {
    if (!state.pendingUrl) { event.preventDefault(); showToast('예시 게시물의 원본 링크가 아직 없어요.'); }
  }
}

app.addEventListener('click', actionFrom);
window.addEventListener('popstate', (event) => {
  state.screen = event.state?.screen || location.hash.slice(1) || 'home';
  render();
});
render();
