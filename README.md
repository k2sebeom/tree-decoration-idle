# Desktop Tree Decoration Idle

![DEMO](./source/demo.gif)

바탕화면 위에 떠 있는 크리스마스 트리를 꾸미는 앱입니다.

- 투명 창: 트리·눈·D-day 배지만 바탕화면 위에 보이고, 나머지 영역은 클릭이 통과합니다.
- 크리스마스까지 남은 날(D-n) 표시 — 자정마다 갱신, 12/25엔 "메리 크리스마스!"
- 장식을 끌어다 트리에 달기 / 옮기기 / 휴지통에 놓아 삭제, 되돌리기(Ctrl+Z)
- 트리 저장소: 여러 트리를 보관하고, 그중 하나만 바탕화면에 표시
- 나무 종류 4가지, 설정(눈·전구·효과음·항상 위·자동 실행·트리 크기)

## 개발

```bash
npm install
npm run dev        # Vite + Electron (hot reload)
npm run build      # 타입 체크 + 렌더러 빌드
npm run package    # 설치 파일 생성 (dist/)
```

구조: `electron/` (메인·프리로드), `src/` (React 19 렌더러), `design/` (OpenPencil 시안·PixelLab 원본).

폰트: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1, `src/assets/fonts/Galmuri-LICENSE.txt`).
