# 콘텐츠 확장 가이드

새 **아이템 · 캐릭터 · 종족 · 도서관 단계 · 지역 · 퍼즐 · 보스** 를 추가할 때 따르는 규칙입니다.
대부분은 `src/data/catalog/` 안의 데이터만 고치면 되고, 화면 코드는 건드리지 않습니다.

> 요청 예시: "새 아이템 추가해 줘: 이름 '별 머리핀', 모자 부위, 예술 책 5권 읽으면 해금, 노란 별 두 개가 달린 느낌"

---

## 1. 구조 한눈에 보기

```
src/data/catalog/
├─ index.ts        진입점 + 방어적 조회 (getItemSafe · getCharacterSafe · getStageSafe · getPuzzleSafe · getSceneSafe)
├─ tribes.ts       종족 4개 (리더·특기·보너스 분야·숨김 조건) + 영입 시점 RECRUIT_MILESTONES
├─ rewards.ts      보상 수치 (책당 별사탕·칭찬 보너스·간식 비용·친밀도 레벨·퍼즐 조각 수·부모 하루 한도)
├─ items.ts        아이템 목록 (이름·부위·희귀도·해금 조건·썸네일 영역)
├─ characters.ts   캐릭터 목록 + 착용 기준점(ANCHOR_PIVOTS)
├─ stages.ts       장면(SCENES) · 도서관 단계(STAGES) · 세계 지도 지역(REGIONS)
├─ puzzles.ts      2x2 비밀 책장 퍼즐 → 전설 아이템
├─ bosses.ts       주간 협동 보스
├─ timeline.ts     책장 탭의 성장 타임라인 문구 (설명용)
├─ tokens.ts       외곽선 색(INK) · 클래식 팔레트 · 선화 색(LINEART)
└─ art/            SVG 원본 마크업
   ├─ stroke.ts       공통 외곽선(S · SD · line) · 반짝이(sparkle) · 별(star5) 헬퍼
   ├─ backgrounds.ts · hats.ts · faces.ts · outfits.ts · props.ts · legendary.ts(전설·특별)
   ├─ characters.ts   캐릭터 레이어 (back / front / faceIdle / faceBlink / faceHappy)
   └─ world.ts        장면 색 그룹 + 보스 그림
```

- 그림은 **클래식 스타일 SVG** (처음 버전의 그림체: 평평한 색면 + 따뜻한 외곽선) 로 그리고, 화면에서는 `components/art/Art.tsx` 가 벡터 그대로 그립니다.
  - 2등신 비율(큰 머리 + 작고 동그란 몸), 동그랗고 반짝이는 큰 눈, 핑크 볼터치.
  - 외곽선: 따뜻한 짙은 갈색 `#5C3A21`, 3px(디테일 2px), 끝과 모서리는 둥글게 (`art/stroke.ts`).
  - 캐릭터·착용 아이템에는 은은한 그림자만 자동으로 붙습니다 (처음 버전과 같음) (`globals.css` 의 `.sticker`).
  - 잠긴 아이템과 아직 색이 돌아오지 않은 장면은 SVG 필터가 밝기를 3단계로 나눠 **흑백 선화**(외곽선만 남은 색칠공부 그림)로 바꿉니다.
- 별사탕·친밀도·조각·먹물·해금 여부는 **저장값이 아니라 승인된 책과 간식·선물 내역으로 매번 계산**합니다(`lib/progress.ts` 의 `deriveProfile` / `deriveWorld`).
  그래서 조건을 바꾸거나 새 콘텐츠를 넣으면 기존 사용자에게도 자동으로 반영됩니다.

## 2. 꼭 지킬 규칙

| 규칙 | 이유 |
| --- | --- |
| **id 는 한 번 정하면 바꾸지도, 다른 것에 재사용하지도 않는다** | 사용자 데이터(착용·파트너·승인 기록·간식 내역)에 id 로 저장됨 |
| id 형식: 아이템 `부위-이름`(`hat-star-pin`), 캐릭터 `이름` 또는 `종-이름`, 단계 `lib-숫자`, 퍼즐 `puzzle-이름`, 보스 `boss-이름`, 지역 `region-이름` | 겹치지 않게 |
| 콘텐츠를 **삭제**해도 된다 | 저장된 id 는 보존되고 화면에서만 빠짐. 다시 추가하면 복구됨 |
| 해금 조건을 **올려도** 이미 연 사람은 그대로 유지 | 한 번 열린 것은 닫지 않음 (저장된 해금 목록 ∪ 계산 결과) |
| `CHARACTERS` 의 첫 번째 = 기본 캐릭터, `STAGES`·`PUZZLES` 는 순서대로 | 대체값·현재 단계·퍼즐 채우는 순서에 사용 |
| SVG 문자열 안에 백틱(`` ` ``)과 `${` 를 그대로 쓰지 않는다 | 템플릿 문자열이 깨짐 |
| 그라디언트 등 `id` 는 `이름-용도` 로 고유하게 (`hat-star-glow`) | 같은 화면에 여러 SVG 가 함께 그려짐 |
| 외곽선은 `art/stroke.ts` 의 `S`(3px)·`SD`(2px)·`line()` 으로 그린다 | 모든 그림이 같은 따뜻한 갈색(`#5C3A21`) 외곽선을 써야 처음 버전의 포근한 느낌이 통일됨 |
| 색은 화사한 파스텔·비비드 톤(`TOKENS.palette`)으로, 어둡고 탁한 색은 피한다 | 아이 눈에 잘 들어오고, 흑백 선화로 바꿨을 때 면과 선이 또렷이 나뉨 |
| 조건을 바꾸면 `timeline.ts` 문구도 같이 고친다 | 타임라인은 설명용이라 자동으로 바뀌지 않음 |

## 3. 좌표계와 기준점

| 대상 | 좌표계(viewBox) |
| --- | --- |
| 캐릭터, 모자·얼굴·의상·소품 | `0 0 200 200` (바닥선 y≈192). 화면에는 여백을 둔 `-12 -20 224 224` 범위가 보임 |
| 배경, 장면, 보스 화면 | 배경·장면 `0 0 400 240` (위쪽 약 40은 헤더에 가려짐), 보스 `0 0 200 200` |

착용 아이템은 **기준 캐릭터 '치즈냥 모모'** 위에 맞춰 그립니다.

| 부위 | 모모 기준 위치 | 기준점(`ANCHOR_PIVOTS`) |
| --- | --- | --- |
| 모자 | 정수리 y≈45, 귀 끝 y≈26 | (100, 50) |
| 얼굴 | 눈 (78, 88) · (122, 88) | (100, 88) |
| 의상 | 목 y≈132 (하늘색 리본 목걸이 위치), 몸통 중심 (100, 152) | (100, 140) |
| 소품 | 오른쪽 앞발 (120, 188) | (150, 160) |

## 4. 아이템 추가

1. **그림**: `art/<부위>.ts` 에 SVG 마크업 추가 (`<svg>` 태그 없이 내부만). 전설·특별 아이템은 `art/legendary.ts`
   ```ts
   "hat-star-pin": `
     <path d="M88 40 L92 30 L96 40 Z" fill="#F9D56E" stroke="#B7791F" stroke-width="3"/>
     ...
   `,
   ```
2. **데이터**: `items.ts` 의 `DEFS` 에 한 줄 추가
   ```ts
   { id: "hat-star-pin", name: "별 머리핀", slot: "hat", condition: { type: "GENRE", genre: "ART", count: 5 }, description: "반짝반짝 별 두 개", preview: "70 20 60 40" },
   ```
   - `condition` (모두 '보상받은 책' 기준)
     | 형식 | 뜻 |
     | --- | --- |
     | `{ type: "FREE" }` | 처음부터 |
     | `{ type: "TOTAL", count }` | 누적 권수 |
     | `{ type: "GENRE", genre, count }` | 분야별 권수 |
     | `{ type: "PUZZLE", puzzleId }` | 그 퍼즐을 완성하면 (전설 아이템용) |
     | `{ type: "BOSS", order }` | 가족이 주간 보스를 누적 order번 정화하면 (가족 모두에게) |
     | `{ type: "TRIBE" }` | 캐릭터 전용: 그 종족을 고르거나 영입하면 |
     | `{ type: "NEVER" }` | 이벤트용으로 잠가 둠 |
   - `rarity`: 생략하면 `common`. 희귀는 `RARE` 목록에 id 추가, 전설·특별은 `rarity: "legendary" | "special"` 직접 지정 (옷장 카드 테두리 색이 바뀜)
   - `preview`: 옷장 카드에서 아이템 부분만 보여줄 영역 (배경은 생략)
3. **확인**: 옷장에서 모든 캐릭터에게 입혀 보고 어긋나지 않는지 확인 (아래 10번). 잠긴 아이템은 흑백 선화로 보입니다.

배경은 `art/backgrounds.ts` + `slot: "background"` 로 같은 방법입니다.

## 5. 캐릭터 추가

1. **그림**: `art/characters.ts` 에 5개 레이어 작성 (`<svg>` 태그 없이 내부만)
   - `back`: 그림자·꼬리·몸통 (의상보다 뒤)
   - `front`: 머리 (의상보다 앞)
   - `faceIdle`: 평소 표정
   - `faceBlink`: **눈 감은 표정 (필수)**
   - `faceHappy`: 간식을 먹거나 쓰다듬었을 때 표정
   - 움직임은 SVG 안의 class 로 붙입니다: 눈 `anim-blink`(깜빡임), 꼬리 `anim-tail`, 몸통 `anim-breathe`, 날개 `anim-wing`, 떠다니기 `anim-float`, 빛 `anim-glow`.
     꼬리·날개처럼 한 점을 축으로 도는 것은 `style="transform-origin:134px 176px"` 처럼 축을 적어 주세요. 통통 튀기·춤은 화면이 알아서 처리합니다.
2. **데이터**: `characters.ts` 의 `CHARACTERS` 에 추가
   ```ts
   {
     id: "fox-lulu", name: "여우 루루", species: "여우", description: "...",
     tribe: "beast",                                // 소속 종족
     specialtyGenre: "HISTORY",
     condition: { type: "GENRE", genre: "HISTORY", count: 2 },   // 종족 리더라면 { type: "TRIBE" }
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
   - 예시: 부엉이 부박사 `hat.y: 19`, 아기용 코코 `face: { y: -4, scale: 0.92 }`, 정령 루미 `face: { y: 8, scale: 0.75 }`

## 6. 종족 추가

1. 리더 캐릭터를 5번대로 만들고 `condition: { type: "TRIBE" }`, `tribe: "<새 종족 id>"`
2. `lib/types.ts` 의 `TribeId` 에 id 추가 (예: `"sea"`)
3. `tribes.ts` 의 `TRIBES` 에 추가
   ```ts
   { id: "sea", name: "해인족", emoji: "🐚", leaderId: "seal-pori", perk: "...", bonusGenres: ["SCIENCE"], color: "#7FC8D8" },
   ```
   - 숨김 종족은 `hidden: { condition: { type: "TOTAL", count: 20 } }` (온보딩에서 잠김 카드로 보이고, 조건을 채우면 자동 합류)
4. 실제 보너스 계산은 `lib/progress.ts` 의 `deriveProfile` 에 있습니다. 새 효과(새 재료 등)가 필요할 때만 여기를 고칩니다.
5. 영입 시점은 `RECRUIT_MILESTONES` (기본 `[3, 6]` 권)

## 7. 도서관 단계 · 지역 추가

색이 돌아오는 장면은 **색 그룹 레이어**로 만듭니다.

1. **그림**: `art/world.ts` 에 그룹별 SVG 추가 (400×240). 예: 바닥 → 책장 → 창문 → 등불
   - 각 그룹은 그 부분을 **완성된 색으로** 그림. 아직 열리지 않은 그룹은 자동으로 흑백 선화(`LINEART`)가 되고, 열리는 순간 가운데에서 색이 '팡' 퍼지며 채워짐
   - 빛·안개처럼 반투명한 것에는 `class="glow"` 를 붙이기 (선화 상태에서는 숨겨짐)
   - 모바일 세로 화면에서는 가운데(x 약 62~338)만 보이므로 중요한 것은 가운데에 두기
2. **장면**: `stages.ts` 의 `SCENES` 에 `{ id, name, viewBox, groups: [group(A), group(B), ...] }`
3. **도서관 단계**: `STAGES` 에 **권수 순서대로**, `coloredGroups` = 앞에서부터 몇 개의 그룹이 컬러인지
   ```ts
   { id: "lib-125", name: "...", description: "...", condition: { type: "TOTAL", count: 6 }, percent: 100, coloredGroups: 5 },
   ```
4. **지역**: `REGIONS` 에 추가. `resource`
   - `"library"`: 도서관 단계를 따라감
   - `"ink"`: 먹물이 `thresholds` 를 넘을 때마다 그룹이 하나씩 컬러로 (`sceneId` 필요)
   - `"none"`: 지도에 '곧 열려요' 로만 표시
5. 단계·지역이 열리면 축하 팝업과 "빛이 쓸고 지나가는" 복원 연출이 자동으로 나옵니다. 지역 축하는 세계 지도(`WORLD_MAP_CONDITION`)가 열린 뒤에만 나옵니다.

## 8. 퍼즐 · 주간 보스 추가

- **퍼즐**: 보상 아이템을 4번 방식(`rarity: "legendary"`, `condition: { type: "PUZZLE", puzzleId }`)으로 만든 뒤 `puzzles.ts` 의 `PUZZLES` **끝에** 추가
  ```ts
  { id: "puzzle-wand", name: "지팡이의 책장", rewardItemId: "prop-star-wand", picture: picture("#3D4F8A", "#F9D56E", "prop-star-wand", "<아이템 preview 영역>") },
  ```
  조각은 순서대로 채워지므로 중간에 끼워 넣으면 기존 사용자의 진행 표시가 바뀝니다. 조각 수는 `rewards.ts` 의 `PIECES_PER_PUZZLE`
- **보스**: `art/world.ts` 에 그림 2장(평소·정화 후, 200×200), `bosses.ts` 의 `BOSSES` 에 추가. 주차마다 차례로 돌아가며 등장
  - 드랍 아이템은 `condition: { type: "BOSS", order: n }` (가족 누적 n번째 정화)

## 9. 보상 수치 바꾸기

`rewards.ts` 만 고치면 됩니다. 모든 값이 매번 다시 계산되므로 바꾸면 기존 사용자의 잔액도 새 규칙으로 바뀝니다.
**값을 낮추면 아이의 별사탕이 줄어들 수 있으니**, 낮출 때는 11번의 보정 기록 방식을 참고하세요.

## 10. 확인 방법

```bash
npm run typecheck   # 타입 검사
npm run build       # 빌드
npm run dev         # 화면 확인
```

화면 확인 체크리스트
- [ ] 옷장 썸네일이 잘리지 않고 가운데에 보이는가 (`preview` 영역)
- [ ] 모모 · 부박사 · 코코 · 토리 · 루미 모두에게 입혔을 때 위치가 맞는가
- [ ] 외곽선이 `#5C3A21` 갈색 선으로 통일되고, 크림색 배경 위에서 잘 보이는가
- [ ] 깜빡임(faceBlink)·간식 먹기(faceHappy) 프레임이 자연스러운가
- [ ] 잠긴 상태에서 흑백 선화와 해금 조건·진행도가 맞게 나오는가

테스트용 데이터가 필요하면 부모 모드의 **백업 파일 저장**으로 받은 JSON 을 고쳐 **백업 불러오기**로 넣으면 됩니다.

## 11. 사용자 데이터 형식을 바꿀 때 (드묾)

새 콘텐츠를 추가하는 것만으로는 형식이 바뀌지 않습니다. 저장 구조 자체를 바꿀 때만 아래를 따릅니다.

1. `lib/types.ts` 의 `CURRENT_SCHEMA_VERSION` 을 1 올리고 `WorldState` / `UserState` 수정
2. `src/utils/migration.ts` 의 `MIGRATIONS` 에 `이전버전: (s) => 새 형식` 추가
   - **기존 마이그레이션 함수는 고치거나 지우지 않습니다** (옛 데이터가 여전히 거쳐 감)
   - 값을 지우거나 이름을 바꾸지 말고, 새 필드를 더하는 방식으로
3. `normalizeProfile` / `normalizeWorldState` 에 새 필드 검증 추가
4. 승인 기록으로 계산할 수 있는 값은 저장하지 말고 `lib/progress.ts` 에서 계산 (기기 간 병합 충돌이 없음)
   - 별사탕을 쓰는 기능은 사용 내역(`snacks`, `gifts` 같은 장부)을 따로 저장하고, 잔액 = 계산된 획득량 − 사용 합계
5. **v2 → v3 에서 한 일** (참고용)
   - 한 명짜리 옛 상태 → 가족 `WorldState` 의 프로필 `child-1`('첫째'), `worldId: "world-legacy"`
   - 종족은 옛 파트너로 정함 (모모 → 묘인족, 부박사·코코 → 익인족). 옛 캐릭터는 `grantedCharacterIds` 로 계속 보유
   - 새 보상 규칙 때문에 값이 줄지 않도록 **결정적인 id 의 보정 기록**을 넣음
     - 별사탕 차이 → 선물 `migration-v3-candy-child-1` (보낸 쪽 `system`)
     - 친밀도 레벨 → 비용 0 간식 `migration-v3-xp-<캐릭터>`
     - id 가 고정이라 여러 기기에서 각각 마이그레이션해도 병합하면 한 번만 반영됨
   - 옛 단계 id 는 버리고 새 도서관 단계를 권수로 다시 계산
6. 안전장치(이미 구현됨)
   - localStorage: 옛 형식은 바꾸기 전 원본을 `nyang-bookstore:v1:before-schema-N` 키에 한 번 보관
   - 읽을 수 없는 데이터는 덮어쓰기 전에 `...:unreadable-시각` 키로 보관
   - 클라우드: 읽을 수 없는 행은 덮어쓰지 않고 동기화를 멈춤
   - 모르는 필드는 지우지 않고 통과 → 더 새 버전 앱이 저장한 데이터도 보존

---

## 메인 캐릭터 + 파트너 캐릭터

- 화면에는 **메인 캐릭터 1명 + 파트너 캐릭터 최대 1명**이 함께 나옵니다 (`UserState.selectedCharacterId` · `buddyCharacterId`).
- 메인 = 종족 보너스(`tribes.ts`) · 옷장 코디, 파트너 = `characters.ts` 의 `passive` (책 1권마다 더해지는 보상).
  ```ts
  passive: { name: "먹물 붓질", description: "역사·예술 책이면 먹물 +1", genres: ["HISTORY", "ART"], ink: 1 },
  ```
  쓸 수 있는 값: `candy`(별사탕) · `pieces`(퍼즐 조각) · `ink`(먹물) · `damage`(마을 보스 데미지) · `mainXp`(메인 친밀도). `genres` 를 빼면 모든 분야.
- 파트너도 함께 읽은 책 1권마다 친밀도 +1.
- 책을 기록할 때 메인(`partnerId`) · 파트너(`buddyId`) · 마을(`regionId`)이 책에 저장되고, 승인되면 그 값으로 보상을 계산합니다.

## 마을 · 마을 퀘스트 · 마을 보스

- 마을 = `stages.ts` 의 `REGIONS`. `condition` 으로 이동 가능 여부, `mapPos`(지도 위 % 좌표) · `links`(지도 길)로 🗺️ 모험 탭의 지도를 그립니다.
  `resource: "quest"` 마을은 퀘스트를 끝낼 때마다, 보스를 정화하면 장면 색 그룹이 하나씩 돌아옵니다.
- 지금 머무는 마을에서 읽은 책만 그 마을의 진행에 셉니다 (마을 기능 이전의 책은 세지 않음).
- 마을에서만 얻는 아이템: `items.ts` 의 condition
  - `{ type: "REGION", regionId, count }` 그 마을에서 책 n권
  - `{ type: "QUEST", questId }` 마을 퀘스트 완료
  - `{ type: "TOWN_BOSS", regionId }` 마을 보스 정화 (마을 `condition` 으로 쓰면 다음 마을이 열림)
- 퀘스트·보스 = `towns.ts`. 보스는 그 마을 퀘스트를 모두 끝낸 **다음** 마을에서 읽은 책 1권 = 데미지 1, 약점 분야 +1, 파트너 패시브 `damage` 더함.
- 새 마을 추가 순서: ① `art/world.ts` 에 장면 색 그룹 4장 + 보스 그림 ② `stages.ts` 의 `SCENES` · `REGIONS` ③ `towns.ts` 에 퀘스트·보스 ④ `items.ts` 에 마을 아이템 (그림은 `art/town.ts`).
