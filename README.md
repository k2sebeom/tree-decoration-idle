# Desktop Tree Decoration Idle

<p align="center">
  <img src="src/assets/pixel/tree-classic.png" alt="전나무" />
  <img src="src/assets/pixel/tree-snowy.png" alt="눈꽃 소나무" />
  <img src="src/assets/pixel/tree-chubby.png" alt="통통 트리" />
  <img src="src/assets/pixel/tree-white.png" alt="화이트 트리" />
</p>

바탕화면 위에 떠 있는 픽셀 크리스마스 트리를 꾸미는 Electron 앱입니다.

## 기능

- **투명 창**: 트리, 눈, D-day 배지만 바탕화면 위에 보이고 나머지 영역은 클릭이 그대로 통과합니다.
- **D-day 배지**: 크리스마스까지 남은 날(D-n)을 보여 주고 자정마다 갱신합니다. 12/25에는 "메리 크리스마스!"가 뜹니다.
- **꾸미기**: 장식을 끌어다 트리에 달고, 옮기고, 휴지통에 놓아 지웁니다. 되돌리기는 Ctrl+Z입니다. 트리에 단 장식은 살랑살랑 흔들립니다.
- **트리 저장소**: 여러 트리를 보관할 수 있고, 바탕화면에는 그중 하나만 표시합니다.
- **나무 종류 4가지**: 전나무, 눈꽃 소나무, 통통 트리, 화이트 트리
- **산책하는 친구들**: 고양이와 강아지가 가끔 트리 앞을 지나가며 쉬거나 잠듭니다.
- **설정**: 눈, 전구, 효과음, 항상 위, 자동 실행, 트리 크기

## 장식

<p>
  <img src="src/assets/pixel/star-topper.png" alt="star" />
  <img src="src/assets/pixel/bauble-red.png" alt="bauble" />
  <img src="src/assets/pixel/bauble-gold.png" alt="bauble" />
  <img src="src/assets/pixel/bauble-stripe.png" alt="bauble" />
  <img src="src/assets/pixel/bauble-snow.png" alt="bauble" />
  <img src="src/assets/pixel/bell-gold.png" alt="bell" />
  <img src="src/assets/pixel/bell-double.png" alt="bell" />
  <img src="src/assets/pixel/cane.png" alt="candy cane" />
  <img src="src/assets/pixel/candle.png" alt="candle" />
  <img src="src/assets/pixel/stocking.png" alt="stocking" />
  <img src="src/assets/pixel/wreath.png" alt="wreath" />
  <img src="src/assets/pixel/holly.png" alt="holly" />
  <img src="src/assets/pixel/gift-red.png" alt="gift" />
  <img src="src/assets/pixel/gift-stack.png" alt="gifts" />
  <img src="src/assets/pixel/gingerbread.png" alt="gingerbread" />
  <img src="src/assets/pixel/cookie-heart.png" alt="cookie" />
  <img src="src/assets/pixel/hot-cocoa.png" alt="cocoa" />
  <img src="src/assets/pixel/snow-globe.png" alt="snow globe" />
  <img src="src/assets/pixel/santa.png" alt="santa" />
  <img src="src/assets/pixel/snowman.png" alt="snowman" />
  <img src="src/assets/pixel/reindeer.png" alt="reindeer" />
  <img src="src/assets/pixel/penguin.png" alt="penguin" />
  <img src="src/assets/pixel/polar-bear.png" alt="polar bear" />
  <img src="src/assets/pixel/teddy-bear.png" alt="teddy bear" />
</p>

장식은 이 밖에도 있습니다. 전체 목록은 [`src/assets/pixel/`](src/assets/pixel/)과 [`src/lib/catalog.ts`](src/lib/catalog.ts)에 있습니다.

## 친구들

<p>
  <img src="src/assets/pixel/cat/walk.png" alt="cat walk" /><br/>
  <img src="src/assets/pixel/dog/walk.png" alt="dog walk" />
</p>

스프라이트 시트입니다. 고양이는 걷기, 기지개, 그루밍, 잠자기 동작이 있고, 강아지는 걷기, 꼬리 흔들기, 킁킁, 잠자기 동작이 있습니다. 정의는 [`src/lib/pets.ts`](src/lib/pets.ts)에 있습니다.

## 개발

```bash
npm install
npm run dev        # Vite + Electron (hot reload)
npm run build      # 타입 체크 + 렌더러 빌드
npm run package    # 설치 파일 생성 (dist/)
```

| 경로 | 내용 |
| --- | --- |
| `electron/` | 메인 프로세스, 프리로드 (투명 창, 클릭 통과, 저장) |
| `src/screens/` | 작업 공간, 트리 저장소, 새 트리, 설정 화면 |
| `src/components/` | 트리 무대, 눈, D-day 배지, 펫 |
| `src/lib/` | 카탈로그, 상태 저장, 히트 테스트, 펫 루틴 |
| `src/assets/pixel/` | 픽셀 아트 (트리 128px, 장식 48px, 1x로 그림) |
| `design/tree-deco.fig` | OpenPencil 시안 |

스택: Electron 45, React 19, Vite, TypeScript, electron-store

## 릴리스

`main` 에 push 하거나 PR 을 열면 GitHub Actions 가 Windows NSIS 설치 파일을 빌드해 Actions artifact 로 올립니다.

정식 릴리스는 버전 태그로 만듭니다:

```bash
npm version patch          # 또는 minor / major — package.json 버전을 올리고 v* 태그 생성
git push --follow-tags     # 태그 빌드가 GitHub Release 에 설치 파일 첨부
```

설치 파일은 코드서명되지 않아 첫 실행 시 SmartScreen 경고가 뜰 수 있습니다.

## 크레딧

- 픽셀 아트: [PixelLab](https://pixellab.ai)으로 생성
- 폰트: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1, `src/assets/fonts/Galmuri-LICENSE.txt`)
