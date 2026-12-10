# 콘텐츠 확장 가이드

새 **아이템 · 캐릭터 · 스테이지(세계관)** 를 추가할 때 따르는 규칙입니다.
대부분의 추가는 `src/data/catalog/` 안의 데이터만 고치면 되고, 화면 코드는 건드리지 않습니다.

> 요청 예시: "새 아이템 추가해 줘: 이름 '별 머리핀', 모자 부위, 예술 책 5권 읽으면 해금, 노란 별 두 개가 달린 느낌"

---

## 1. 구조 한눈에 보기

```
src/data/catalog/
├─ index.ts        진입점 + 방어적 조회 함수 (getItemSafe / getCharacterSafe / getStageSafe)
├─ items.ts        아이템 목록 (이름·부위·해금 조건·썸네일 영역)
├─ characters.ts   캐릭터 목록 + 착용 기준점(ANCHOR_PIVOTS)
├─ stages.ts       세계관 '냥이 도서관' 단계 목록
├─ tokens.ts       공통 스타일 토큰 (외곽선·파스텔 팔레트·그림자)
└─ art/            SVG 마크업 문자열
   ├─ backgrounds.ts · hats.ts · faces.ts · outfits.ts · props.ts
   ├─ characters.ts   캐릭터 레이어 (back / front / faceIdle / faceHappy)
   └─ world.ts        세계관 기본 그림 + 단계별 장식
```

- 그림은 모두 `HybridAsset` 입니다: `svgContent`(인라인 SVG) 또는 `imageUrl`(투명 PNG/WebP).
  둘 다 있으면 이미지를 먼저 쓰고, 이미지를 못 불러오면 SVG 로 대체합니다.
- 해금 여부·별사탕·친밀도는 **저장값이 아니라 승인된 책으로 매번 계산**합니다(`lib/unlock.ts` 의 `deriveProgress`).
  그래서 조건을 바꾸거나 새 콘텐츠를 넣으면 기존 사용자에게도 자동으로 반영됩니다.

## 2. 꼭 지킬 규칙

| 규칙 | 이유 |
| --- | --- |
| **id 는 한 번 정하면 바꾸지도, 다른 것에 재사용하지도 않는다** | 사용자 데이터(착용·파트너·승인 기록)에 id 로 저장됨 |
| id 형식: 아이템 `부위-이름`(`hat-star-pin`), 캐릭터 `종-이름`(`fox-lulu`), 스테이지 `stage-이름` | 겹치지 않게 |
| 콘텐츠를 **삭제**해도 된다 | 저장된 id 는 보존되고 화면에서만 빠짐. 다시 추가하면 복구됨 |
| 해금 조건을 **올리면** 이미 가진 사람은 그대로 유지, 새로 계산될 때만 적용 | 한 번 열린 것은 닫지 않음 |
| `CHARACTERS` 의 첫 번째 = 기본 캐릭터, `STAGES` 는 해금 권수 순서대로 | 대체값·현재 단계 계산에 사용 |
| SVG 문자열 안에 백틱(`` ` ``)과 `${` 를 그대로 쓰지 않는다 | 템플릿 문자열이 깨짐 |
| 그라디언트 등 `id` 는 `이름-용도` 로 고유하게 (`hat-star-glow`) | 같은 화면에 여러 SVG 가 함께 그려짐 |

## 3. 좌표계와 기준점

| 대상 | 좌표계(viewBox) |
| --- | --- |
| 캐릭터, 모자·얼굴·의상·소품 | `0 0 200 200` (바닥선 y≈192) |
| 배경, 세계관, 스테이지 장식 | `0 0 400 240` (화면에 꽉 차게 잘려 보임. 위쪽 약 40은 헤더에 가려짐) |

착용 아이템은 **기준 캐릭터 '치즈냥 모모'** 위에 맞춰 그립니다.

| 부위 | 모모 기준 위치 | 기준점(`ANCHOR_PIVOTS`) |
| --- | --- | --- |
| 모자 | 정수리 y≈45, 귀 끝 y≈26 | (100, 50) |
| 얼굴 | 눈 (78, 88) · (122, 88) | (100, 88) |
| 의상 | 목 y≈132, 몸통 중심 (100, 152) | (100, 140) |
| 소품 | 오른쪽 앞발 (120, 188) | (150, 160) |

## 4. 아이템 추가

1. **그림**: `art/<부위>.ts` 에 SVG 마크업 추가 (`<svg>` 태그 없이 내부만)
   ```ts
   "hat-star-pin": `
     <path d="M88 40 L92 30 L96 40 Z" fill="#F9D56E" stroke="#B7791F" stroke-width="2"/>
     ...
   `,
   ```
   - 이미지로 할 때: 파일을 `public/assets/items/hat-star-pin.webp` 에 두고 4단계에서 `imageUrl` 지정
2. **데이터**: `items.ts` 의 `DEFS` 에 한 줄 추가
   ```ts
   { id: "hat-star-pin", name: "별 머리핀", slot: "hat", condition: { type: "GENRE", genre: "ART", count: 5 }, description: "반짝반짝 별 두 개", preview: "70 20 60 40" },
   ```
   - `condition`: `{ type: "FREE" }` · `{ type: "TOTAL", count }` · `{ type: "GENRE", genre, count }`
   - `preview`: 옷장 카드에서 아이템 부분만 보여줄 영역 (배경은 생략)
3. **이미지 에셋일 때**: `ITEMS` 를 만드는 부분에서 해당 id 의 `asset` 에 `imageUrl`, `imageBox`(200×200 안에서 놓일 영역)를 지정
4. **확인**: 옷장에서 세 캐릭터 모두에게 입혀 보고 어긋나지 않는지 확인 (아래 7번)

배경은 `art/backgrounds.ts` + `slot: "background"` 로 같은 방법입니다.

## 5. 캐릭터 추가

1. **그림**: `art/characters.ts` 에 4개 레이어 작성
   - `back`: 그림자·꼬리·몸통 (의상보다 뒤)
   - `front`: 머리 (의상보다 앞)
   - `faceIdle`: 평소 표정 — 눈은 `<g class="anim-blink">` 로 감싸면 깜빡임
   - `faceHappy`: 쓰다듬었을 때 표정
   - 움직임 클래스: `anim-tail`(꼬리, `style="transform-origin:x y"` 필요), `anim-breathe`, `anim-wing`
   - 외곽선·색은 `TOKENS` 사용: `stroke="${O}" stroke-width="${W}"`, 팔레트 `P.mint` 등
2. **데이터**: `characters.ts` 의 `CHARACTERS` 에 추가
   ```ts
   {
     id: "fox-lulu", name: "여우 루루", species: "여우", description: "...",
     specialtyGenre: "HISTORY",                      // 특기: 함께 읽으면 별사탕 +2, 친밀도 +1
     condition: { type: "GENRE", genre: "HISTORY", count: 2 },
     accentColor: "#F7B267",
     layers: layers(FOX_ART),
     anchorOffsets: { hat: { x: 0, y: 6, scale: 0.95 }, face: { x: 0, y: 4, scale: 1 } },
     cheers: ["...", "..."],
   }
   ```
3. **anchorOffsets 정하는 법** (모모 기준점 대비 차이)
   - `y`: 새 캐릭터의 정수리/눈/목이 모모보다 **아래면 +, 위면 −**
   - `scale`: 머리 폭·눈 간격 비율. 예) 눈 간격 40 ÷ 모모 44 ≈ 0.92
   - 생략한 부위는 `{ x: 0, y: 0, scale: 1 }`
   - 예시: 부엉이 부박사(정수리가 19 아래 → `hat.y: 19`), 아기용 코코(눈이 4 위, 간격이 좁음 → `face: { y: -4, scale: 0.92 }`)

## 6. 스테이지(세계관 단계) 추가

1. **장식 그림**: `art/world.ts` 에 `STAGE_DECOR_이름` 추가 (400×240 좌표계, 화면 위쪽 40 정도는 헤더에 가려짐)
2. **데이터**: `stages.ts` 의 `STAGES` 에 **권수 순서대로** 추가
   ```ts
   { id: "stage-rainbow", name: "무지개 다락방", description: "...", condition: { type: "TOTAL", count: 15 },
     saturation: 1, brightness: 1.06, decoration: decor(STAGE_DECOR_RAINBOW) },
   ```
   - `saturation` 은 단계가 오를수록 커지게 (0 = 흑백, 1 = 원래 색)
   - 장식은 열린 단계 것이 모두 겹쳐 그려지므로 서로 가리지 않게 배치
3. 단계가 열리면 축하 팝업과 "빛이 쓸고 지나가는" 복원 연출이 자동으로 나옵니다.

## 7. 확인 방법

```bash
npm run typecheck   # 타입 검사
npm run build       # 빌드
npm run dev         # 화면 확인
```

화면 확인 체크리스트
- [ ] 옷장 썸네일이 잘리지 않고 가운데에 보이는가 (`preview` 영역)
- [ ] 모모 · 부박사 · 코코 모두에게 입혔을 때 위치가 맞는가
- [ ] 쓰다듬기(표정 변화), 꼬리·눈 깜빡임 애니메이션이 자연스러운가
- [ ] 잠긴 상태에서 해금 조건과 진행도가 맞게 나오는가

테스트용 데이터가 필요하면 부모 모드의 **백업 파일 저장**으로 받은 JSON 을 고쳐 **백업 불러오기**로 넣으면 됩니다.

## 8. 사용자 데이터 형식을 바꿀 때 (드묾)

새 콘텐츠를 추가하는 것만으로는 형식이 바뀌지 않습니다. 저장 구조 자체를 바꿀 때만 아래를 따릅니다.

1. `lib/types.ts` 의 `CURRENT_SCHEMA_VERSION` 을 1 올리고 `UserState` 수정
2. `lib/migrations.ts` 의 `MIGRATIONS` 에 `이전버전: (s) => ({ ...s, schemaVersion: 새버전, 새필드: s.새필드 ?? 기본값 })` 추가
   - **기존 마이그레이션 함수는 고치거나 지우지 않습니다** (옛 데이터가 여전히 거쳐 감)
   - 값을 지우거나 이름을 바꾸지 말고, 새 필드를 더하는 방식으로
3. `normalizeUserState` 에 새 필드 검증 추가
4. 승인 기록으로 계산할 수 있는 값은 저장하지 말고 `deriveProgress` 에서 계산 (기기 간 병합 충돌이 없음)
   - 별사탕을 "쓰는" 기능을 만들 때는 사용 내역(예: `candySpends: { id, amount, at }[]`)을 따로 저장하고, 잔액 = 계산된 획득량 − 사용 합계로
5. 안전장치(이미 구현됨)
   - localStorage: 옛 형식은 바꾸기 전 원본을 `nyang-bookstore:v1:before-schema-N` 키에 한 번 보관
   - 읽을 수 없는 데이터는 덮어쓰기 전에 `...:unreadable-시각` 키로 보관
   - 클라우드: 읽을 수 없는 행은 덮어쓰지 않고 동기화를 멈춤
   - 모르는 필드는 지우지 않고 통과 → 더 새 버전 앱이 저장한 데이터도 보존
