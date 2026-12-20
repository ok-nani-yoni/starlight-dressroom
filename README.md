# 별빛 드레스룸 ✨👗

아일라와 스텔라에게 옷을 입히는 인형 꾸미기 웹앱입니다. 배경·헤어·표정·의상·신발·머리장식·소품·날개·반짝이를 층층이 입히고 사진으로 저장하고, 미션으로 모은 코인·열쇠로 희귀·전설 아이템을 열어요.

- 라이브: https://ok-nani-yoni.github.io/starlight-dressroom/
- 파일: `index.html` 하나 (CSS·JS 포함, 외부 의존성 없음)

## 친구(캐릭터)

홈바의 **친구** 버튼에서 캐릭터를 골라요. 아일라·스텔라는 처음부터 있고, 하나·헤라·루나는 코인 10개로 데려와요. 새 친구는 기존 인형 그림에서 눈 색을 바꿔 만든 그림이라, 바디(`body_<id>.png`, `body_<id>_hug.png`)와 표정(`face_*__<id>.png`)을 따로 갖고 있어요.

## 미니게임: 별빛 마작

위에 얹힌 타일이 없는 타일을 누르면 위쪽 **4칸 나무 트레이**에 순서대로 담기고, 같은 그림 2개가 모이면 반짝하며 사라지는 2매치 퍼즐이에요. 좌우 막힘 없이 위만 비면 고를 수 있고, 위 타일에 덮인 아래층 타일은 파란 구름무늬 뒷면으로 보이다가 덮개를 치우면 앞면이 열려요. 위 점수판에 **IQ**·점수·맞출 짝·남은 짝이 나오고, 아래 **섞기·힌트·되돌리기** 버튼으로 되돌리기(마지막 타일 되돌리기/직전 매치 복원), 힌트(트레이 타일과 같은 그림 우선), 다시 섞기를 할 수 있어요. 4칸이 다른 그림으로 꽉 차고 맞출 타일이 없으면 되돌리기·섞기·다시 도전 안내가 떠요.

- 1~2단계는 튜토리얼, 3단계부터는 3~5층으로 빽빽하게 겹쳐 쌓이고 그림 종류도 12~18종으로 늘어나요.
- **11단계(고레벨)부터** 빨간 커튼 + 황금 사슬 자물쇠가 보드 일부를 가려요. 보드의 황금 열쇠 타일 2개를 짝지으면 자물쇠가 열리고 커튼이 걷히며 아래 타일들이 열려요.
- 101단계부터는 50단계마다 돌 타일·리본 자물쇠·큰 커튼 같은 방해 요소가 새로 나와요.
- 타일·보드 테마 4종, 사운드, 저장 키(`starlight-dressroom-v1`)는 기존과 같아요.

## 미니게임: 반짝 별사탕 퍼즐

같은 사탕 3개를 맞추는 퍼즐이에요. 4개는 줄무늬 사탕, ㄱ·ㅗ 모양은 리본 사탕, 5개는 무지개 별사탕이 생기고, 특수 사탕끼리 바꾸면 합체 효과가 나요. 레벨 50개이고 갈수록 조금씩 어려워져요. 10·20·30·40·50 레벨은 '어려운 판'이에요. 한 판을 깰 때마다 코인 1개를 받아요. 사탕 그림은 코드로 그려서 이미지 파일이 따로 없어요.

## 관리자 모드

설정 → 관리자 모드를 켜고 비밀번호 4자리를 누르면 두 캐릭터 모두 모든 아이템을 쓸 수 있어요. 아이들이 모은 코인·아이템 기록은 그대로 두고, 끄면 원래대로 돌아가요.

## 고해상도 그림 (1024×1536)

모든 파츠는 **1024×1536 투명 PNG** 한 장이고, `index.html`의 `PARTS` 목록에서 `src`(그리고 헤어는 `srcBack`)로 연결합니다. 그림이 없는 아이템은 `src: ''`로 두면 코드 안의 임시 SVG 그림이 나와요.

겹치는 순서(아래 → 위): `bg → wing → hair_back → body → face → shoes → outfit → hair_front → head → hand → fx`

| 레이어 | 폴더 | 들어 있는 그림 |
|---|---|---|
| 바디 | `assets/body/` | `body_ayla`, `body_stella` |
| 배경 | `assets/bg/` | `bg_garden`, `bg_room`, `bg_stage`, `bg_castle`, `bg_field`, `bg_school` (JPG) |
| 헤어 | `assets/hair_front/`, `assets/hair_back/` | `hair_long`, `hair_twin`, `hair_wave`, `hair_bob`, `hair_galaxy` |
| 표정 | `assets/face/` | `face_smile`(투명), `face_wink`, `face_wow`, `face_sleepy` · 스텔라용 `*__stella.png` |
| 의상 | `assets/outfit/` | `outfit_pastel`, `outfit_strawberry`, `outfit_star`, `outfit_ballgown`, `outfit_fairy`, `outfit_uniform`, `outfit_robe` |
| 신발 | `assets/shoes/` | `shoes_mary`, `shoes_glass`, `shoes_sneaker`, `shoes_boots` |
| 머리장식 | `assets/head/` | `head_tiara`, `head_crown`, `head_ribbon`, `head_flower`, `head_witch`, `head_berry` |
| 손 소품 | `assets/hand/` | `hand_wand`, `hand_bouquet`, `hand_basket`, `hand_book`, `hand_bear`, `hand_moonstaff` |
| 날개 | `assets/wing/` | `wing_fairy`, `wing_angel`, `wing_cape`, `wing_butterfly` |
| 반짝이 | `assets/fx/` | `fx_sparkle`, `fx_petal`, `fx_heart`, `fx_stardust` |
| 썸네일 | `assets/thumbs/` | 목록에 보이는 256px 썸네일 |

- 바디는 정면 A-포즈에 흰 슬립 원피스를 입은 민머리 인형을 순백 배경에서 생성한 뒤 배경을 지워 투명 PNG로 만든 기준 그림입니다.
- 나머지 파츠는 모두 이 기준 바디를 `--edit`로 편집해 만든 그림이라 팔·어깨·머리 위치가 1:1로 맞습니다.
- 헤어는 앞머리·몸 위로 내려오는 부분(`hair_front`)과 몸 뒤/실루엣 바깥 부분(`hair_back`)을 나눠 저장했습니다.
- 안는 소품(`pose:'hug'`, 지금은 곰인형)은 그림 안에 손이 들어 있어요. 이 소품을 들면 바디와 의상이 `srcHug` 그림(`*_hug.png`, 원래 오른손을 지운 판)으로 바뀌어 손이 두 개로 보이지 않아요. 새 안는 소품은 `pose:'hug'`만 붙이면 같은 규칙이 적용돼요.
- 표정은 바디 얼굴 위에 얹는 오버레이이고, 스텔라는 피부톤이 달라 `srcStella` / `thumbStella` 그림을 따로 씁니다. `face_smile`은 바디 얼굴 그대로라 투명 PNG입니다.

## 그림 바꾸기·추가하기

1. 새 그림을 `assets/<레이어>/<아이템id>.png` (1024×1536, 투명 PNG)로 넣습니다.
2. `PARTS`에서 그 아이템의 `src`(헤어는 `srcBack`까지)와 `thumb`을 경로로 바꿉니다.
3. 썸네일은 256×256, 비율 유지, 투명 배경이면 목록에서 예쁘게 보입니다.

`ASSET_AUTO = true`로 바꾸면 `src`를 적지 않아도 `assets/<레이어>/<id>.png`를 자동으로 찾습니다(없으면 임시 그림).

## 손에 드는 소품

요술봉·바구니·마법책·달빛 지팡이는 소품 그림에 손이 없어요. 대신 `assets/hand/grip_<아일라|스텔라>__<옷>.png`(친구 자신의 손가락만 오려 낸 그림)를 소품 위에 한 번 더 얹어서 손으로 쥔 모습이 돼요. 옷 소매가 손을 가리는 부분은 옷마다 미리 빼 두었어요. 새 소품을 넣을 때는 손잡이가 오른손 자리(가로 740~840, 세로 860~960)를 지나가게 그리고 PARTS에 `grip:true`를 붙이면 돼요.

머리·날개 칸 그림은 따로 썸네일을 쓰지 않고, 지금 고른 친구에게 입힌 모습을 잘라서 보여 줘요.
