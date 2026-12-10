# 🐾 냥이 책방

아이가 읽은 책을 기록하면, 부모님이 확인(승인)할 때마다 고양이 꾸미기 아이템이 열리는 게임형 독서 기록 웹앱입니다.

- **책 기록하기**: 책 제목, 분야(과학/자연 · 문학/동화 · 역사/사회 · 예술/만화 · 기타), 별점
- **고양이 옷장**: 파트너 캐릭터 3종(치즈냥 모모 · 부엉이 부박사 · 아기용 코코)과 꾸미기 아이템 23종. 잠긴 것은 해금 조건과 진행도 표시
- **세계관 '냥이 도서관'**: 책을 읽을수록 흑백이던 도서관에 색과 장식이 돌아옴
- **별사탕 · 친밀도**: 승인된 책마다 별사탕, 함께 읽은 파트너와 친밀도가 쌓임 (특기 분야면 보너스)
- **내 책장**: ⏳ 부모님 확인 중 / ✅ 읽기 완료 / 📖 다시 읽어 보기
- **부모 모드**: PIN(처음 값 `0000`)으로 들어가 승인/반려, PIN 변경, 클라우드 저장, 백업

Next.js (App Router) · TypeScript · Tailwind CSS · Lucide React · Supabase(선택)

## 실행

Node.js 20.9 이상이 필요합니다.

```bash
npm install
npm run dev          # http://localhost:3000
```

실서비스용 빌드: `npm run build && npm start`

## 데이터 저장

| 방식 | 설정 | 특징 |
| --- | --- | --- |
| 기기 안(localStorage) | 필요 없음 | 기본값. 브라우저를 바꾸거나 데이터를 지우면 사라짐 |
| 백업 파일 | 필요 없음 | 부모 모드 → 백업 파일 저장/불러오기. 불러오면 지금 기록과 합쳐짐 |
| 클라우드 저장 | 아래 Supabase 설정 | 부모님 이메일로 로그인하면 자동 저장, 여러 기기에서 실시간 공유 |

클라우드 저장을 설정하지 않아도 앱은 그대로 동작합니다.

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

- 가족(계정)당 한 줄에 앱 상태 전체를 JSON으로 저장합니다.
- 두 기기에서 동시에 고쳐도 기록이 사라지지 않도록 책은 id별로 더 최근에 바뀐 쪽을 택해 **병합**합니다.
- 삭제한 책은 삭제 표시만 남겨, 다른 기기와 병합해도 되살아나지 않습니다.
- 부모님 휴대폰에서 승인하면 아이 기기에 실시간으로 반영되고, 아이 기기에도 축하 팝업이 뜹니다.
- 오프라인일 때는 기기 안에 저장했다가, 다시 연결되면 자동으로 올립니다.

## Vercel 배포

1. [vercel.com](https://vercel.com)에서 이 저장소를 **Import**합니다.
2. 클라우드 저장을 쓰려면 **Environment Variables**에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 추가합니다. (`.env.local`과 같은 이름·값)
3. **Deploy**를 누른 뒤, 배포 주소를 Supabase의 **Site URL**에 등록합니다.

## 폴더 구조

```
src/
├─ data/catalog/  마스터 데이터: items · characters · stages · tokens · art(SVG) · index(방어적 조회)
├─ lib/           types · migrations(schemaVersion) · unlock(해금·진행 계산) · storage · merge · backup · supabase · cloudSync
├─ store/         AppStateProvider (전역 상태 + 동기화)
└─ components/    asset(HybridAssetRenderer) · cat(캐릭터·세계관) · tabs · parent · ui
supabase/schema.sql
```

새 아이템·캐릭터·스테이지를 추가하는 방법은 [CONTENT_EXPANSION_GUIDE.md](CONTENT_EXPANSION_GUIDE.md)를 참고하세요.
