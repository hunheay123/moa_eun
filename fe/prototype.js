const screenMeta = {
  1: ['홈 / 인박스', '최근 저장한 링크와 장소를 한곳에서 봅니다.'],
  2: ['빠른 저장', '다른 앱에서 공유한 링크를 정리합니다.'],
  3: ['AI 검토', 'Gemini가 찾은 분류와 장소를 확인합니다.'],
  4: ['지도 탐색', '저장한 장소를 지도에서 다시 찾습니다.'],
  5: ['컬렉션 상세', '가고 싶은 장소를 모아 봅니다.'],
  6: ['장소 후보 없음', '위치 없이 저장한 뒤 나중에 추가할 수 있습니다.'],
  7: ['자동 분류 실패', '직접 분류하거나 미분류로 저장할 수 있습니다.'],
  8: ['Instagram 연결', '선택한 DM 채팅방에서 공유 게시물 링크를 가져옵니다.'],
  9: ['DM 채팅방 선택', '가져올 대화방을 직접 선택합니다.'],
  10: ['DM 동기화 결과', '가져온 링크의 분류 결과를 확인합니다.'],
  11: ['MOA 온보딩', '좋아하는 것을 한곳에 모아 보세요.'],
  12: ['홈 / 연결 후', '인스타그램 DM과 다른 앱 공유를 따로 저장합니다.'],
};

let screen = 11;
let selectedChat = '나에게 보내기';
let selectedCategory = '카페';
let toastTimer;
const phone = document.getElementById('phone');
const steps = document.getElementById('flowSteps');

function frame(content, { nav = false, title = 'MOA' } = {}) {
  return `<div class="phone-inner"><div class="statusbar"><span>9:41</span><span class="status-icons">● ▰ ▴</span></div><div class="appbar"><div class="mini-brand"><b>M</b>${title}</div><div class="appbar-right"><button class="circle-button" aria-label="검색">⌕</button><span class="avatar">은</span></div></div><div class="screen-body">${content}</div>${nav ? bottomNav() : ''}</div>`;
}
function bottomNav(active = '홈') {
  return `<nav class="bottom-nav">${[['홈','⌂'],['지도','⌖'],['컬렉션','▣'],['프로필','○']].map(([name, icon]) => `<span class="${name===active?'active':''}"><b>${icon}</b>${name}</span>`).join('')}</nav>`;
}
function sourceCard() {
  return `<div class="card source-card"><img class="thumbnail" src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=180&q=70" alt="카페 내부"><div class="row-copy"><div class="source-title">@seoul.place님의 게시물</div><div class="source-desc">성수동에서 발견한 작은 카페<br>분위기 좋은 창가 자리</div></div><span class="badge">원본 ↗</span></div>`;
}
function itemRow(image, title, detail, badge) {
  return `<div class="item-row"><img class="thumbnail small" src="${image}" alt=""><div class="row-copy"><strong>${title}</strong><small>${detail}</small></div><span class="badge">${badge}</span></div>`;
}

const screens = {
  1: () => frame(`<div class="kicker">나만의 취향 보관함</div><h2>흘려보낸 것들을<br><em>다시 찾기 쉽게.</em></h2><p class="lead">링크와 아이디어를 모아 나만의 취향 지도로 만들어 보세요.</p><div class="card soft-card row"><span class="badge">12개</span><div class="row-copy"><strong>미분류 인박스</strong><small>분류가 필요한 저장 항목</small></div><span>›</span></div><div class="kicker">저장 시작하기</div><button class="card row between" data-go="8"><span class="row-copy"><strong>Instagram DM 가져오기</strong><small>나에게 보낸 게시물과 부계정 대화</small></span><span class="badge pink">연결</span></button><button class="card row between" data-go="2" style="width:100%;margin-top:7px"><span class="row-copy"><strong>다른 앱에서 공유하기</strong><small>YouTube · 웹 링크를 바로 저장</small></span><span class="badge">＋</span></button><div class="kicker">최근 저장</div><div class="item-list">${itemRow('https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=120&q=60','어니언 성수','인스타그램 · 오늘','카페')}${itemRow('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=120&q=60','여름의 작은 포스터','인스타그램 · 어제','영감')}</div>`,{nav:true}),
  2: () => frame(`<div class="kicker">빠른 저장</div><h2>무엇을 모아둘까요?</h2><p class="lead">다른 앱에서 공유한 링크를 붙여넣거나 전달해 주세요.</p>${sourceCard()}<div class="kicker">자동 분류</div><div class="card soft-card row"><span>✦</span><div class="row-copy"><strong>카페 · 장소</strong><small>AI가 링크 내용을 살펴봤어요</small></div><span class="badge">수정</span></div><div class="kicker">컬렉션</div><select class="field"><option>서울 카페</option><option>주말에 가고 싶은 곳</option><option>새 컬렉션 만들기</option></select><div class="kicker">메모 (선택)</div><textarea class="field memo-field" placeholder="나중에 기억하고 싶은 점"></textarea><button class="primary-button" data-go="3">✦ 분류 결과 확인</button>`,{title:'빠른 저장'}),
  3: () => frame(`<div class="kicker">AI 검토</div><h2>저장 전에 확인해요</h2><p class="lead">Gemini가 게시물에서 찾아낸 내용을 정리했어요.</p>${sourceCard()}<div class="review-box" style="margin-top:10px"><div class="review-head"><span>✦ Gemini 분류 결과</span><span class="confidence">신뢰도 92%</span></div><div class="chips"><button class="chip selected" data-category="카페">카페</button><button class="chip" data-category="맛집">맛집</button><button class="chip" data-category="영감">영감</button></div></div><div class="kicker">장소 후보</div><button class="place-candidate" data-category="어니언 성수" style="width:100%;text-align:left"><span class="pin">⌖</span><span class="row-copy"><strong>어니언 성수</strong><small>서울 성동구 아차산로9길 8</small></span><span class="badge">0.3 km</span></button><button class="place-candidate" data-category="카페 어니언" style="width:100%;text-align:left"><span class="pin">⌖</span><span class="row-copy"><strong>카페 어니언</strong><small>서울 성동구 성수동</small></span></button><button class="text-button" data-go="6">장소 후보가 없어요</button><button class="primary-button" data-go="4">확인하고 저장</button><button class="text-button" data-go="7">자동 분류가 잘못됐어요</button>`,{title:'AI 검토'}),
  4: () => frame(`<div class="kicker">지도 탐색</div><h2>저장한 장소를 찾아요</h2><div class="chips"><button class="chip selected">모두</button><button class="chip">카페</button><button class="chip">맛집</button></div><div class="map"><span class="map-label" style="left:10%;top:15%">서울숲</span><span class="map-label" style="right:10%;top:29%">성수역</span><span class="map-label" style="left:38%;bottom:18%">뚝섬</span><span class="map-pin" style="left:45%;top:35%">♥</span><span class="map-pin green" style="left:70%;top:58%">●</span><span class="map-pin" style="left:22%;top:65%">♥</span></div><div class="kicker">선택한 장소</div><div class="card source-card"><img class="thumbnail" src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=180&q=70" alt="카페 내부"><div class="row-copy"><strong>어니언 성수</strong><div class="source-desc">카페 · 성수동<br>창가 자리가 예뻤어</div></div><span class="badge">가고 싶음</span></div><div class="button-row"><button class="secondary-button" data-go="5">컬렉션 보기</button><button class="primary-button" data-action="toast" data-message="길찾기 앱으로 이동합니다.">길찾기 ↗</button></div>`,{nav:true,title:'지도 탐색'}),
  5: () => frame(`<div class="kicker">컬렉션 상세</div><div class="collection-hero"><span>서울 카페 · 12곳</span></div><h2 style="margin-top:12px">다음에 가고 싶은 카페</h2><p class="lead">저장한 장소를 모아두었어요.</p><button class="secondary-button" data-go="4">⌖ 지도에서 보기</button><div class="kicker">최근 추가</div><div class="item-list">${itemRow('https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=120&q=60','어니언 성수','성수동 · 오늘','가고 싶음')}${itemRow('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=120&q=60','로우키 서울숲','서울숲 · 6월 18일','저장됨')}${itemRow('https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=120&q=60','카페 레이어드','연남동 · 6월 14일','방문 완료')}</div><button class="primary-button" data-action="toast" data-message="컬렉션에 장소를 추가할 수 있어요.">＋ 장소 추가</button>`,{nav:true,title:'컬렉션'}),
  6: () => frame(`<div class="kicker">저장 위치 확인</div><h2>장소 후보가 없어요</h2><p class="lead">이름이나 주소를 검색해 추가하거나, 장소 없이 먼저 저장할 수 있어요.</p>${sourceCard()}<div class="kicker">장소 직접 검색</div><input class="field" placeholder="장소 이름 또는 주소"><div class="card soft-card" style="margin-top:9px"><strong style="font-size:9px">위치는 나중에도 추가할 수 있어요</strong><p class="source-desc">링크와 메모는 그대로 보관됩니다.</p></div><button class="primary-button" data-go="1">장소 없이 저장</button><button class="text-button" data-go="3">← 장소 후보 다시 보기</button>`,{title:'장소 확인'}),
  7: () => frame(`<div class="kicker">AI 검토</div><h2>자동 분류를 못 찾았어요</h2><p class="lead">직접 분류하거나 미분류로 저장해 두고 나중에 정리할 수 있어요.</p>${sourceCard()}<div class="card pink-card" style="margin-top:10px"><strong style="font-size:9px">분류 결과를 확인하지 못했어요</strong><p class="source-desc">원본 링크는 보관되며, 나중에 인박스에서 다시 분류할 수 있습니다.</p></div><div class="kicker">직접 분류</div><div class="chips">${['장소','유용한 정보','레시피','영감','기타'].map((c,i)=>`<button class="chip ${i===0?'selected':''}" data-category="${c}">${c}</button>`).join('')}</div><button class="primary-button" data-go="1">미분류로 저장</button><button class="text-button" data-go="2">← 다시 시도</button>`,{title:'분류 확인'}),
  8: () => frame(`<div class="kicker">DM 가져오기 · 1/3</div><div class="chips"><span class="chip selected">연결</span><span class="chip">채팅방 선택</span><span class="chip">가져오기</span></div><div class="onboard-mark">◎</div><h2>인스타그램 DM<br><em>꺼내 모으기</em></h2><p class="lead">나에게 보냈거나 부계정에 공유해 둔 게시물을 MOA에 모아 정리해요.</p><div class="card"><div class="row"><span class="pin">✓</span><div class="row-copy"><strong>선택한 채팅방의 게시물 링크만</strong><small>대화 내용을 통째로 가져오지 않아요.</small></div></div></div><div class="card" style="margin-top:7px"><div class="row"><span class="pin">✦</span><div class="row-copy"><strong>Gemini가 자동으로 분류</strong><small>장소 후보와 저장할 정보를 정리해요.</small></div></div></div><button class="primary-button" data-go="9">Instagram 계정 연결</button><button class="text-button" data-go="12">나중에 연결하고 둘러보기</button>`,{title:'DM 연결'}),
  9: () => frame(`<div class="kicker">DM 가져오기 · 2/3</div><div class="chips"><span class="chip selected">연결</span><span class="chip selected">채팅방 선택</span><span class="chip">가져오기</span></div><h2>어느 채팅방에서<br>가져올까요?</h2><p class="lead">게시물을 공유해 둔 나와의 대화나 부계정 대화를 선택하세요.</p><div class="chat-list">${[['나에게 보내기','나와의 대화','나'],['취향 저장용 부계','내 계정 · @my.archive','취'],['주말 계획','나와 친구 2명','주']].map(([a,b,c])=>`<button class="chat-row ${selectedChat===a?'selected':''}" data-chat="${a}"><span class="avatar">${c}</span><span class="row-copy"><strong>${a}</strong><small>${b}</small></span><span class="check">${selectedChat===a?'✓':'○'}</span></button>`).join('')}</div><div class="card butter-card" style="margin-top:9px"><span class="source-desc">선택한 채팅방의 공유 게시물 링크만 가져옵니다. 메시지 본문과 첨부 파일은 저장하지 않아요.</span></div><button class="primary-button" data-go="10">이 채팅방에서 가져오기</button><button class="text-button" data-go="8">← 이전</button>`,{title:'DM 채팅방'}),
  10: () => frame(`<div class="kicker">DM 가져오기 · 3/3</div><div class="chips"><span class="chip selected">연결</span><span class="chip selected">채팅방 선택</span><span class="chip selected">가져오기</span></div><h2>링크를 가져왔어요</h2><p class="lead">${selectedChat}에서 공유된 콘텐츠를 정리했어요.</p><div class="stat-grid"><div class="stat-box"><strong>8</strong><small>가져온 링크</small></div><div class="stat-box"><strong>6</strong><small>자동 분류</small></div><div class="stat-box"><strong>2</strong><small>검토 필요</small></div></div><div class="kicker">Gemini 자동 분류</div><div class="item-list">${itemRow('https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=120&q=60','어니언 성수','장소 · 성수동','92%')}${itemRow('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=120&q=60','소소한 식탁','맛집 · 연남동','88%')}${itemRow('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=120&q=60','여름의 작은 포스터','디자인 · 영감','검토')}</div><div class="card butter-card" style="margin-top:8px"><strong style="font-size:8px">중복 링크 1개는 제외했어요</strong></div><button class="primary-button" data-go="12">분류한 항목 저장</button><button class="text-button" data-go="9">다른 채팅방 선택</button>`,{title:'DM 가져오기'}),
  11: () => frame(`<div class="onboard-mark">M</div><div class="kicker">YOUR PERSONAL ARCHIVE</div><h2>좋아하는 것을<br><em>한 곳에 모아.</em></h2><p class="lead">Instagram DM에 보낸 게시물도, 다른 앱에서 발견한 링크도 MOA에 담아두세요.</p><div class="illustration"><span class="hero-tag">내 취향 지도</span><div class="mock-note"><span></span><span></span><span></span><span></span></div><div class="mock-map"><b>♥</b></div></div><div class="card"><div class="row"><span class="badge">01</span><div class="row-copy"><strong>링크가 모이고</strong><small>채팅방 또는 앱 공유로 간편하게 저장</small></div></div></div><div class="card" style="margin-top:7px"><div class="row"><span class="badge pink">02</span><div class="row-copy"><strong>AI가 정리하고</strong><small>장소와 유용한 정보를 자동 분류</small></div></div></div><button class="primary-button" data-go="8">MOA 시작하기</button><button class="text-button" data-go="1">연결 없이 먼저 둘러보기</button>`,{title:'MOA'}),
  12: () => frame(`<div class="kicker">나만의 취향 보관함</div><h2>좋아하는 것들을<br><em>차곡차곡 모아요.</em></h2><p class="lead">저장하는 방법을 골라 시작하세요.</p><button class="card row between" data-go="9" style="width:100%;text-align:left"><span class="avatar">◎</span><span class="row-copy"><strong>인스타그램 DM 가져오기</strong><small>${selectedChat}에서 게시물 링크 불러오기</small></span><span class="badge">가져오기</span></button><button class="card row between" data-go="2" style="width:100%;margin-top:8px;text-align:left"><span class="avatar" style="background:#dceae3">↗</span><span class="row-copy"><strong>다른 앱에서 공유하기</strong><small>YouTube · 웹 링크를 받아 자동 분류</small></span><span class="badge">공유</span></button><div class="kicker">최근 모아둔 것들</div><div class="item-list">${itemRow('https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=120&q=60','어니언 성수','인스타그램 DM · 방금','카페')}${itemRow('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=120&q=60','소소한 식탁','인스타그램 DM · 방금','맛집')}${itemRow('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=120&q=60','여름의 작은 포스터','인스타그램 DM · 오늘','영감')}</div><button class="secondary-button" data-go="4">⌖ 내 지도 보기</button>`,{nav:true})
};

function render() {
  phone.innerHTML = screens[screen]();
  document.getElementById('flowProgress').textContent = `${String(screen).padStart(2,'0')} / 12`;
  document.getElementById('screenCaption').textContent = `${String(screen).padStart(2,'0')} · ${screenMeta[screen][0]}`;
  document.getElementById('flowHint').textContent = screenMeta[screen][1];
  document.getElementById('prevScreen').disabled = screen === 1;
  document.getElementById('nextScreen').disabled = screen === 12;
  steps.querySelectorAll('.step').forEach((step) => {
    const n = Number(step.dataset.screen);
    step.classList.toggle('current', n === screen);
    step.classList.toggle('done', n < screen);
    step.setAttribute('aria-current', n === screen ? 'step' : 'false');
  });
}

steps.innerHTML = Object.entries(screenMeta).map(([n, [label]]) => `<button class="step" data-screen="${n}" title="${n}. ${label}" aria-label="${n}. ${label}">${n}</button>`).join('');
steps.addEventListener('click', (event) => {
  const button = event.target.closest('[data-screen]');
  if (button) { screen = Number(button.dataset.screen); render(); }
});
phone.addEventListener('click', (event) => {
  const go = event.target.closest('[data-go]');
  if (go) { screen = Number(go.dataset.go); render(); return; }
  const chat = event.target.closest('[data-chat]');
  if (chat) { selectedChat = chat.dataset.chat; render(); return; }
  const category = event.target.closest('[data-category]');
  if (category) {
    selectedCategory = category.dataset.category;
    phone.querySelectorAll('.chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.category === selectedCategory));
    showToast(`${selectedCategory}로 선택했어요.`);
    return;
  }
  const action = event.target.closest('[data-action]');
  if (action?.dataset.action === 'toast') showToast(action.dataset.message);
});
document.getElementById('prevScreen').addEventListener('click', () => { if (screen > 1) { screen -= 1; render(); } });
document.getElementById('nextScreen').addEventListener('click', () => { if (screen < 12) { screen += 1; render(); } });
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}
render();
