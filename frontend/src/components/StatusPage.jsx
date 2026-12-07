import { useEffect, useState } from 'react';
import { getProject, startTranscription } from '../api.js';

export default function StatusPage({ projectId, onReady, onBack }) {
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stopped = false;

    async function check() {
      try {
        const p = await getProject(projectId);
        if (stopped) return;
        setProject(p);
        if (p.status === 'ready' || p.status === 'done') {
          onReady(p);
          return;
        }
        if (p.status === 'failed') return;
      } catch (err) {
        if (!stopped) setError(err.message);
      }
      if (!stopped) setTimeout(check, 3000);
    }

    check();
    return () => {
      stopped = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, attempt]);

  async function retry() {
    setError('');
    try {
      await startTranscription(projectId);
      setAttempt((a) => a + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const failed = project && project.status === 'failed';
  const status = project?.status || 'processing';

  // Map status to visible step
  const steps = [
    { key: 'uploading', label: 'Uploading' },
    { key: 'processing', label: 'Listening to the speech' },
    { key: 'romanizing', label: 'Writing captions' },
    { key: 'ready', label: 'Ready to edit' }
  ];
  const order = { uploading: 0, processing: 1, romanizing: 2, ready: 3, done: 3, failed: -1 };
  const activeIdx = order[status] ?? 1;

  return (
    <div className="card">
      <div className="status-wrap">
        <div className={'status-orb' + (failed ? ' status-fail-orb' : '')}>
          <span className="orb-inner">
            {failed ? '!' : '…'}
          </span>
        </div>
        <span className="eyebrow">{failed ? 'Oops' : 'Hang tight'}</span>
        <h2 style={{ marginTop: 4 }}>
          {failed ? 'Something went wrong' : 'Crafting your captions…'}
        </h2>
        {!failed && (
          <p className="muted" style={{ maxWidth: 460, margin: '6px auto 0' }}>
            We are writing out what is said in your video. Short videos
            usually take under a minute, so you can stay on this page.
          </p>
        )}
        {failed && (
          <p className="muted" style={{ maxWidth: 460, margin: '6px auto 0' }}>
            Your video could not be captioned this time. Try again, or upload a different video.
          </p>
        )}

        {!failed && (
          <div className="status-steps">
            {steps.map((s, i) => {
              const cls = i < activeIdx ? 'done' : i === activeIdx ? 'active' : '';
              return (
                <div key={s.key} className={'status-step ' + cls}>
                  <span className="step-dot" />
                  {s.label}
                </div>
              );
            })}
          </div>
        )}

        {failed && project?.error && <div className="error" style={{ maxWidth: 460, margin: '14px auto 0' }}>{project.error}</div>}
        {error && <div className="error" style={{ maxWidth: 460, margin: '14px auto 0' }}>{error}</div>}

        <div className="row" style={{ justifyContent: 'center', marginTop: 22 }}>
          {failed && (
            <button onClick={retry}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
              Try again
            </button>
          )}
          <button className="secondary" onClick={onBack}>Upload a different video</button>
        </div>
      </div>
    </div>
  );
}
