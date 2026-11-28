import { useCallback, useEffect, useRef, useState } from 'react';
import { DRAWER_MS } from './lib/layout';
import { duplicateTree, newTree, removeTree, updateTree, useAppData } from './lib/store';
import type { Screen, WindowMode } from './lib/types';
import Gallery from './screens/Gallery';
import NewTree from './screens/NewTree';
import SettingsView from './screens/SettingsView';
import Workspace from './screens/Workspace';
import { useWindowDrag } from './lib/windowDrag';

export default function App() {
  const { data, update } = useAppData();
  /** actual window size */
  const [mode, setMode] = useState<WindowMode>('idle');
  /** drawer visual state; lags `mode` so CSS can animate */
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>('edit');
  /** tree open in the editor; the desktop always shows data.activeTreeId */
  const [editingId, setEditingId] = useState<string | null>(null);
  const closing = useRef<number | undefined>(undefined);
  useWindowDrag();

  const enterEdit = useCallback(() => {
    window.clearTimeout(closing.current);
    setMode('edit');
    // next frame: the window is already tall, now slide the drawer up
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }, []);

  const openEditor = useCallback(() => {
    if (window.treeApi) window.treeApi.setMode('edit'); // main resizes, then sends mode-changed
    else enterEdit();
  }, [enterEdit]);

  const closeEditor = useCallback(() => {
    setOpen(false);
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => {
      setScreen('edit');
      if (window.treeApi) window.treeApi.setMode('idle');
      else setMode('idle');
    }, DRAWER_MS);
  }, []);

  useEffect(() => {
    const api = window.treeApi;
    if (!api) return;
    const offs = [
      api.onModeChanged((m) => {
        if (m === 'edit') enterEdit();
        else {
          setMode('idle');
          setOpen(false);
          setScreen('edit');
        }
      }),
      api.onNavigate(setScreen),
      api.onCollapseRequest(closeEditor),
    ];
    return () => offs.forEach((off) => off());
  }, [enterEdit, closeEditor]);

  useEffect(() => {
    if (data) window.treeApi?.applySettings(data.settings);
  }, [data?.settings]);

  if (!data) return null;

  const activeTree = data.trees.find((t) => t.id === data.activeTreeId) ?? data.trees[0];
  // In idle the desktop tree is shown; in edit, whichever tree is open.
  const editingTree = (mode === 'edit' && data.trees.find((t) => t.id === editingId)) || activeTree;

  const overlay = (() => {
    if (mode !== 'edit') return null;
    switch (screen) {
      case 'gallery':
        return (
          <Gallery
            trees={data.trees}
            activeTreeId={data.activeTreeId}
            onBack={() => setScreen('edit')}
            onNew={() => setScreen('new')}
            onOpen={(id) => {
              setEditingId(id);
              setScreen('edit');
            }}
            onShowOnDesktop={(id) => update((d) => ({ ...d, activeTreeId: id }))}
            onRename={(id, name) => update((d) => updateTree(d, id, (t) => ({ ...t, name })))}
            onDuplicate={(id) => update((d) => duplicateTree(d, id))}
            onDelete={(id) => {
              update((d) => removeTree(d, id));
              if (editingId === id) setEditingId(null);
            }}
          />
        );
      case 'new':
        return (
          <NewTree
            onBack={() => setScreen('gallery')}
            onCreate={(name, kind, backdrop) => {
              const tree = newTree(name, kind, backdrop);
              // A freshly started tree goes straight onto the desktop (only one is shown at a time).
              update((d) => ({ ...d, trees: [tree, ...d.trees], activeTreeId: tree.id }));
              setEditingId(tree.id);
              setScreen('edit');
            }}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={data.settings}
            onBack={() => setScreen('edit')}
            onChange={(settings) => update((d) => ({ ...d, settings }))}
            onResetTree={() => update((d) => updateTree(d, editingTree.id, (t) => ({ ...t, ornaments: [] })))}
          />
        );
      default:
        return null;
    }
  })();

  return (
    <>
      <Workspace
        tree={editingTree}
        settings={data.settings}
        editing={mode === 'edit'}
        open={open}
        isOnDesktop={editingTree.id === data.activeTreeId}
        onOpen={() => {
          setEditingId(activeTree.id);
          openEditor();
        }}
        onClose={closeEditor}
        onShowOnDesktop={() => update((d) => ({ ...d, activeTreeId: editingTree.id }))}
        onChange={(ornaments) => update((d) => updateTree(d, editingTree.id, (t) => ({ ...t, ornaments })))}
        onOpenGallery={() => setScreen('gallery')}
        onOpenSettings={() => setScreen('settings')}
      />
      {overlay && <div className="overlay">{overlay}</div>}
    </>
  );
}
