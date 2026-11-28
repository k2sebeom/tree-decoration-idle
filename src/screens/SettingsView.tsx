import type { Settings } from '../lib/types';

interface Props {
  settings: Settings;
  onChange: (s: Settings) => void;
  onResetTree: () => void;
  onBack: () => void;
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="row">
      <span>{label}</span>
      <button role="switch" aria-checked={value} className={`toggle ${value ? 'on' : ''}`} onClick={() => onChange(!value)}>
        <span className="knob" />
      </button>
    </label>
  );
}

export default function SettingsView({ settings, onChange, onResetTree, onBack }: Props) {
  const set = <K extends keyof Settings>(key: K) => (v: Settings[K]) => onChange({ ...settings, [key]: v });

  return (
    <div className="screen settings">
      <div className="settings-card">
        <div className="settings-head">
          <h1>설정</h1>
          <button className="link-btn" onClick={onBack}>
            완료
          </button>
        </div>

        <h2>효과</h2>
        <Toggle label="눈 내리기" value={settings.snow} onChange={set('snow')} />
        <Toggle label="반짝이는 전구" value={settings.twinkle} onChange={set('twinkle')} />
        <Toggle label="흔들리는 오너먼트" value={settings.sway} onChange={set('sway')} />
        <Toggle label="산책하는 고양이" value={settings.cat} onChange={set('cat')} />
        <Toggle label="산책하는 강아지" value={settings.dog} onChange={set('dog')} />
        <Toggle label="징글벨 효과음" value={settings.sound} onChange={set('sound')} />

        <h2>창</h2>
        <Toggle label="항상 위에 표시" value={settings.alwaysOnTop} onChange={set('alwaysOnTop')} />
        <Toggle label="시작 시 자동 실행" value={settings.launchAtStartup} onChange={set('launchAtStartup')} />

        <div className="row slider-row">
          <span>트리 크기</span>
          <span className="muted">{Math.round(settings.treeScale * 100)}%</span>
        </div>
        <input
          className="slider"
          type="range"
          min={0.6}
          max={1}
          step={0.05}
          value={settings.treeScale}
          onChange={(e) => set('treeScale')(Number(e.target.value))}
        />

        <button
          className="primary-btn"
          onClick={() => {
            if (window.confirm('지금 트리의 장식을 모두 떼어낼까요?')) onResetTree();
          }}
        >
          트리 초기화
        </button>
      </div>
    </div>
  );
}
