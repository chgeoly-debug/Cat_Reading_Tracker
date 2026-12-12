# 🐾 냥이 책방: 잃어버린 색깔을 찾아서

먼지 뭉치들이 색을 먹어 버린 '별빛 중앙 도서관'. 아이가 읽은 책을 기록하고 부모님이 승인할 때마다 도서관에 색이 돌아오고, 동물 사서 친구와 꾸미기 아이템이 열리는 16비트 도트 감성의 가족 독서 게임입니다.

## 주요 기능

- **가족 프로필**: 왼쪽 위 `[🐱 첫째 ▾]` 로 아이·부모 프로필 전환 (아이 추가·부모 플레이어 추가는 PIN 필요)
- **종족 선택(온보딩)**: 처음 시작할 때 파트너 종족을 고름
  | 종족 | 리더 | 특기 |
  | --- | --- | --- |
  | 🐱 묘인족 | 치즈냥 모모 | 균형형 · 승인마다 별사탕 +1, 친밀도 +1 |
  | 🦉 익인족 | 부엉이 부박사 | 과학·문학 책이면 비밀 퍼즐 조각 +1 |
  | 🦝 수인족 | 레서판다 토리 | 역사·예술 책이면 먹물 +1 (먹물 마을 복원) |
  | 🔖 정령족 | 책갈피 정령 루미 | 히든 · 12권부터 합류 |
- **보상**: 승인된 책 1권당 별사탕 2개, 🌟 칭찬 보너스 승인이면 +1개. 별사탕으로 간식을 주면 파트너 친밀도가 오름
- **성장 타임라인** (누적 승인 권수)
  | 권수 | 보상 |
  | --- | --- |
  | 1 | 도서관 25% 복원, 첫 아이템, 첫 퍼즐 조각 |
  | 2 | 도서관 50%, 간식으로 첫 친밀도 레벨업 |
  | 3 | 두 번째 동물 사서 영입, 도서관 75% |
  | 4 | 2x2 비밀 퍼즐 완성 → 전설 아이템, 도서관 100%, 세계 지도 |
  | 12 | 히든 정령족 루미 합류 |
- **주간 협동 보스**: 매주 월요일 '먼지 뭉치 몬스터' 등장. 체력 = 아이 수 × 2권, 가족이 읽은 책이 모두 데미지. 정화하면 가족 모두에게 특별 아이템
- **부모 플레이어**: 부모님도 직접 책을 기록. 자동 승인되지만 보상은 **하루 1권**까지. 아이에게 별사탕을 선물할 수 있음
- **부모 모드** (🔒, 처음 PIN `0000`): 아이별 필터, ↩ 다시 읽기 / ✓ 승인 / 🌟 칭찬 보너스 승인, 가족 관리, PIN 변경, 클라우드 저장, 백업
- **화면**: 위쪽 40%는 도서관과 파트너(🍬 간식 주기), 아래는 4개 탭 `기록 · 옷장 · 도감 · 책장`

Next.js (App Router) · TypeScript · Tailwind CSS · Lucide React · Supabase(선택) · Galmuri 도트 폰트

## 실행

Node.js 20.9 이상이 필요합니다.

```bash
npm install
npm run dev          # http://localhost:3000 (항상 3000번으로 고정, 사용 중이면 오류로 멈춤)
```

실서비스용 빌드: `npm run build && npm start`

## 데이터 저장

| 방식 | 설정 | 특징 |
| --- | --- | --- |
| 기기 안(localStorage) | 필요 없음 | 기본값. 브라우저를 바꾸거나 데이터를 지우면 사라짐 |
| 백업 파일 | 필요 없음 | 부모 모드 → 백업 파일 저장/불러오기. 불러오면 지금 기록과 합쳐짐 |
| 클라우드 저장 | 아래 Supabase 설정 | 부모님 이메일로 로그인하면 자동 저장, 여러 기기에서 실시간 공유 |

클라우드 저장을 설정하지 않아도 앱은 그대로 동작합니다.

### 저장 형식과 자동 업그레이드 (schemaVersion 3)

- 가족 전체를 하나의 `WorldState` 로 저장합니다: `worldId`, `profiles[]`(아이·부모 각각의 `UserState`), 별사탕 선물 내역, 부모 PIN
- 지금 보고 있는 프로필은 기기마다 따로 기억합니다 (`nyang-bookstore:v1:active-profile`)
- **이전 버전 데이터는 자동으로 옮겨집니다** (`src/utils/migration.ts`)
  - 기존 기록은 프로필 '첫째' 로 옮겨지고, 쓰던 파트너에 맞춰 종족이 정해짐 (모모 → 묘인족, 부박사·코코 → 익인족)
  - 이미 가진 아이템·캐릭터·도서관 단계는 그대로 유지
  - 보상 규칙이 바뀌어도 별사탕과 친밀도가 줄지 않도록 보정 기록을 넣음
  - 바꾸기 전 원본은 `nyang-bookstore:v1:before-schema-2` 키에 한 번 보관
  - 클라우드·백업 파일에 있는 옛 형식도 불러올 때 같은 방식으로 변환

## 클라우드 저장 설정 (Supabase, 무료)

1. [supabase.com](https://supabase.com)에 가입하고 **New project**를 만듭니다.
2. 왼쪽 메뉴 **SQL Editor**에서 [`supabase/schema.sql`](supabase/schema.sql) 내용을 붙여 넣고 **Run**을 누릅니다.
3. **Project Settings → API Keys**(또는 대시보드의 **Connect**)에서 `Project URL`과 **Publishable key**(`sb_publishable_…`)를 복사합니다. 예전 프로젝트라면 `anon public` 키를 써도 됩니다.
4. `.env.local.example`을 `.env.local`로 복사하고 두 값을 채운 뒤 `npm run dev`를 다시 실행합니다.
5. **Authentication → URL Configuration**의 **Site URL**에 앱 주소를 넣습니다.
   (개발 중에는 `http://localhost:3000`, 배포 후에는 배포 주소. 가입 확인 메일의 링크가 이 주소로 돌아옵니다.)

앱에서는 **부모 모드 → 클라우드 저장 → 처음이에요(가입)** 으로 가입하고, 확인 메일의 링크를 누른 뒤 로그인합니다.
아이 기기에서도 같은 계정으로 한 번 로그인하면 이후 기록이 자동으로 공유됩니다.

> Publishable(anon) 키는 브라우저에 공개되도록 만들어진 키입니다. 데이터는 Row Level Security로 각 계정의 행만 접근할 수 있게 막혀 있습니다.

### 동기화 방식

- 가족(계정)당 한 줄에 가족 전체 상태를 JSON으로 저장합니다.
- 두 기기에서 동시에 고쳐도 기록이 사라지지 않도록 **병합**합니다.
  - 프로필은 id별로 합칩니다.
  - 책은 더 최근에 바뀐 쪽을 택합니다.
  - 간식·선물 내역은 합집합으로 합칩니다.
- 별사탕·친밀도·해금 상태는 저장값이 아니라 승인 기록과 간식·선물 내역으로 매번 계산하므로 기기 간 충돌이 없습니다.
- 삭제한 책과 프로필은 삭제 표시만 남겨서, 다른 기기와 병합해도 되살아나지 않습니다.
- 부모님 휴대폰에서 승인하면 아이 기기에 실시간으로 반영되고, 아이 기기에도 축하 팝업이 뜹니다.
- 오프라인일 때는 기기 안에 저장했다가, 다시 연결되면 자동으로 올립니다.

## Vercel 배포

1. [vercel.com](https://vercel.com)에서 이 저장소를 **Import**합니다.
2. 클라우드 저장을 쓰려면 **Environment Variables**에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 추가합니다. (`.env.local`과 같은 이름·값)
3. **Deploy**를 누른 뒤, 배포 주소를 Supabase의 **Site URL**에 등록합니다.

## 폴더 구조

```
src/
├─ data/catalog/  마스터 데이터: tribes · rewards · items · characters · stages(장면·도서관 단계·지역)
│                 puzzles · bosses · timeline · tokens(도트 팔레트) · art(SVG 원본) · index(방어적 조회)
├─ utils/         migration (schemaVersion 1→2→3, 정규화)
├─ lib/           types · progress(보상·해금·보스 계산) · storage · merge · backup · supabase · cloudSync · josa
│  └─ pixel/      pixelize (SVG → 16비트 도트 변환, 팔레트 양자화·외곽선·디더링)
├─ store/         AppStateProvider (전역 상태 + 동기화)
└─ components/    pixel(도트 캐릭터·장면·퍼즐) · profile(전환·온보딩) · stage · tabs · parent · ui
supabase/schema.sql
```

그림은 SVG로 그리고, 화면에 보일 때 캔버스에서 작은 격자(캐릭터 64×64, 장면 160×96)로 줄인 뒤 도트 팔레트로 칠해 `image-rendering: pixelated` 로 크게 보여 줍니다.

새 아이템·캐릭터·종족·퍼즐·보스를 추가하는 방법은 [CONTENT_EXPANSION_GUIDE.md](CONTENT_EXPANSION_GUIDE.md)를 참고하세요.

## 라이선스 · 크레딧

- 폰트: [Galmuri](https://github.com/quiple/galmuri) by Lee Minseo (quiple) — SIL Open Font License 1.1
