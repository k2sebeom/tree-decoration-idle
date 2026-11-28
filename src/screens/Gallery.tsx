import { useEffect, useState } from 'react';
import TreeStage from '../components/TreeStage';
import { backdropColor } from '../lib/catalog';
import type { Tree } from '../lib/types';

interface Props {
  trees: Tree[];
  activeTreeId: string | null;
  onNew: () => void;
  onOpen: (id: string) => void;
  onShowOnDesktop: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return '오늘 수정';
  if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
}

export default function Gallery(props: Props) {
  const { trees, activeTreeId, onNew, onOpen, onBack } = props;
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const sorted = [...trees].sort((a, b) => b.updatedAt - a.updatedAt);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [menu]);

  const act = (fn: () => void) => () => {
    setMenu(null);
    fn();
  };

  const menuTree = menu && trees.find((t) => t.id === menu.id);

  return (
    <div className="screen gallery">
      <header className="header">
        <button className="link-btn" onClick={onBack}>
          ← 꾸미기
        </button>
        <h1>트리 저장소</h1>
        <span className="header-gap" />
      </header>
      <div className="garland" />
      <div className="gallery-meta">
        <b>내 트리 {trees.length}개</b>
        <span>최근 수정순</span>
      </div>
      <div className="cards">
        <button className="card new-card" onClick={onNew}>
          <span className="plus">+</span>
          <b>새 트리 꾸미기</b>
        </button>
        {sorted.map((t) => (
          <button
            key={t.id}
            className={`card ${t.id === activeTreeId ? 'active' : ''}`}
            onClick={() => onOpen(t.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              setMenu({ id: t.id, x: Math.min(e.clientX, 400 - 170), y: Math.min(e.clientY, 900 - 230) });
            }}
          >
            <div className="thumb" style={{ background: backdropColor(t.backdrop) }}>
              <TreeStage tree={t} scale={0.46} />
              {t.id === activeTreeId && <span className="badge">바탕화면에 표시 중</span>}
            </div>
            <b className="card-title">{t.name}</b>
            <small>
              장식 {t.ornaments.length}개 · {formatDate(t.updatedAt)}
            </small>
          </button>
        ))}
      </div>
      <p className="gallery-tip">카드를 우클릭하면 더 많은 메뉴가 있어요</p>

      {menu && menuTree && (
        <div className="context-menu" style={{ left: menu.x, top: menu.y }} onPointerDown={(e) => e.stopPropagation()}>
          <button disabled={menuTree.id === activeTreeId} onClick={act(() => props.onShowOnDesktop(menuTree.id))}>
            바탕화면에 표시
          </button>
          <button onClick={act(() => onOpen(menuTree.id))}>이어서 꾸미기</button>
          <button
            onClick={act(() => {
              const name = window.prompt('새 이름', menuTree.name)?.trim();
              if (name) props.onRename(menuTree.id, name);
            })}
          >
            이름 바꾸기
          </button>
          <button onClick={act(() => props.onDuplicate(menuTree.id))}>복제</button>
          <button
            className="danger"
            onClick={act(() => {
              if (window.confirm(`'${menuTree.name}' 트리를 삭제할까요?`)) props.onDelete(menuTree.id);
            })}
          >
            삭제
          </button>
        </div>
      )}
    </div>
  );
}
