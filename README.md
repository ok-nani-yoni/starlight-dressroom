# 별빛 드레스룸 v2.0.7

제작자: 사이먼

공개판: https://ok-nani-yoni.github.io/starlight-dressroom/

별빛마을에서 캐릭터를 만들고 광장과 거리, 아늑한 방과 각 시설에서 놀이하는 웹 게임입니다. 가로 화면으로 동작하며 별빛 상식 퀴즈와 주말 미니게임을 제공합니다.

- 캐릭터 생성 및 공용 파츠, 월드와 광장에 코디 연동.
- 각 시설에서 직접 캐릭터와 소품을 꺼내고 움직이거나 물건을 사용합니다.
- 캡슐 수집과 가상 코인 구매, 의상 체험과 환복.
- 새 배경이 준비된 뒤 월드 장면을 공개하여 예전 화면 노출을 방지합니다.
- v2.0.0 첫 실행 시 기존 캐릭터와 의상만 초기화합니다. 코인, 소품과 게임 진행 기록은 유지합니다. 초기화 전에 기기 안에 기존 저장 데이터를 백업합니다.
- 편지 작성은 가능하지만 실제 사용자 간 우편 전달은 아직 서비스에 연결되지 않았습니다.

정적 사이트이며 진입점은 index.html입니다. game.html과 개별 JS/CSS, assets에 게임 본체가 있습니다.

- v2.0.1: 편의점 진열품 직접 이동·반환, 6시간 단위 재입고.

- v2.0.2: 반납 바구니와 점원의 재진열, 시설 전용 의상 세트 환복 및 동물원 화면 연결 보정.

- v2.0.3: 광장 캐릭터 잡기 판정 확대 및 빠른 드래그와 짧은 길게 누르기 지원.

- v2.0.4: 꺼낸 소품을 소품 꺼내기 버튼 위로 끌어서 다시 보관, 구매품 재고 보존.

- v2.0.5: 동물원 동물별 움직임·먹는 자세와 작은 원숭이 세 마리, 바닥에서 간식을 직접 드래그해 먹이기, 놀이공원 캐릭터 중복 방지 및 벤치 위치 보정.

- v2.0.6: 놀이공원 탑승 좌석·소품 판정·벤치·중복 레이어 점검, 놀이터 미끄럼틀 전후 레이어, 병원 간호사 보행·말풍선 개선, 상식퀴즈 새 문제 2개와 복습 문제 1개 구성.

- v2.0.7: 기타 착용 물품 22종의 실제 크기·손잡이·파츠 겹침 보정, 놀이공원 작은 화면 터치와 남은 탑승 레이어 추가 방어.

### v2.0.8
- Approved new hair styles, hair color, skin tone, face feature parts, socks, shoes, hats, accessories, dolls and props.
- 22 existing other prop sprites redrawn and fit to the shared character rig.
- Existing save identifiers, coins, characters, collected items and existing clothing preserved. No data migration/reset.

### v2.0.9
- 30 approved original-design garments, independent outfit and venue/wardrobe interactions.
- Layered terrain for all connected districts, no separate curb overlay.
- Selective avatar asset loading, existing save and coin state unchanged.

### v2.0.11
- Start/scene decode handoff gating to minimize flashing and stale artwork.
- Existing-character part selection autosaves, new character creation remains explicit.
- Hospital bed temporary sick face and slide depth corrections.
- Loose props fall onto verified furniture surfaces or floor; held items, ownership and transactions preserved.

### v2.0.12

- 승인 원화 구도 고정: 겨울 노천탕·기차역 배경을 원화와 같은 비율 및 위치로 합성. 움직이는 구름·김·열차, 현시각 시계, 밤 조명만 독립화. 기존 환복·입욕·승차권·열차 시간과 저장 데이터 유지. 봄·여름·가을 기존 배경 유지.

### v2.0.13

- 겨울 노천탕 타월 10묶음 개별 꺼내기·반환, 4인 동시 환복 및 재입장 저장 유지. 빈 선반 원화 복원 레이어, 착용 타월 어깨선 및 접힘 개선. 기존 코인·외형·소유권 유지.

### v2.0.14

- 우체국 선물 상자 기존 열쇠 보상(14%, 하루 3회)을 캡슐에 사용 가능. 기존 보유 열쇠 그대로 사용, 1개당 1회, 코인 차감 없음. 기존 5코인 뽑기와 저장/중복 방지 유지.
