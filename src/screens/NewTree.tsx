import { useState } from 'react';
import { BACKDROPS, TREE_TYPES, treeType } from '../lib/catalog';
import type { Backdrop, TreeKind } from '../lib/types';

interface Props {
  onCreate: (name: string, kind: TreeKind, backdrop: Backdrop) => void;
  onBack: () => void;
}

export default function NewTree({ onCreate, onBack }: Props) {
  const [kind, setKind] = useState<TreeKind>('classic');
  const [backdrop, setBackdrop] = useState<Backdrop>('cream');
  const [name, setName] = useState(`${new Date().getFullYear()} 우리집 트리`);
  const selected = treeType(kind);

  return (
    <div className="screen new-tree">
      <header className="header">
        <button className="link-btn" onClick={onBack}>
          ← 저장소
        </button>
        <h1>새 트리</h1>
        <span className="header-gap" />
      </header>
      <div className="garland" />
      <div className="form">
        <div className="preview" style={{ background: BACKDROPS.find((b) => b.id === backdrop)?.color }}>
          <img className="pixel" src={selected.src} alt={selected.label} />
        </div>

        <label className="field-label">나무 종류</label>
        <div className="kinds">
          {TREE_TYPES.map((t) => (
            <button key={t.kind} className={`kind ${t.kind === kind ? 'on' : ''}`} onClick={() => setKind(t.kind)}>
              <img className="pixel" src={t.src} alt="" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <label className="field-label" htmlFor="tree-name">
          이름
        </label>
        <input id="tree-name" className="text-input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />

        <label className="field-label">배경 (꾸밀 때)</label>
        <div className="swatches">
          {BACKDROPS.map((b) => (
            <button
              key={b.id}
              className={`swatch ${b.id === backdrop ? 'on' : ''}`}
              style={{ background: b.color }}
              title={b.label}
              onClick={() => setBackdrop(b.id)}
            />
          ))}
        </div>
      </div>
      <button className="primary-btn" onClick={() => onCreate(name.trim() || '이름 없는 트리', kind, backdrop)}>
        꾸미기 시작
      </button>
    </div>
  );
}
