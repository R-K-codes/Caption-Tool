import { useRef, useState } from 'react';
import { uploadVideo, startTranscription } from '../api.js';

export default function UploadPage({ onCreated }) {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('ur');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  async function handleUpload() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const project = await uploadVideo(file, language);
      await startTranscription(project.id);
      onCreated(project.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function pickFile(f) {
    if (!f) return;
    if (!f.type || f.type === 'video/mp4' || /\.mp4$/i.test(f.name)) {
      setFile(f);
      setError('');
    } else {
      setError('Please choose an .mp4 video file.');
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) pickFile(f);
  }

  return (
    <div className="card hero-card">
      <div className="hero-grid">
        <div className="hero-left">
          <span className="eyebrow">Step 1 · Add your video</span>
          <h2>
            Give your videos a <span className="accent">voice everyone can read</span>.
          </h2>
          <p>
            Upload your video and get captions in Roman Urdu or Hinglish. Fix any line,
            choose how it looks, then export a video that is ready to post.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="video/mp4"
            className="hidden-input"
            onChange={(e) => pickFile(e.target.files[0] || null)}
          />

          <div
            className={'dropzone' + (dragOver ? ' dragover' : '') + (file ? ' has-file' : '')}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
          >
            <div className="dz-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 16V4M12 4l-4 4M12 4l4 4" />
                <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </div>
            {file ? (
              <>
                <div className="dz-title">Ready to caption</div>
                <div className="dz-file">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/></svg>
                  {file.name}
                </div>
              </>
            ) : (
              <>
                <div className="dz-title">Drop your MP4 here, or click to browse</div>
                <div className="dz-hint">Up to ~100 MB works best · .mp4 only</div>
              </>
            )}
          </div>

          <div className="spread" style={{ marginTop: 18 }}>
            <div className="lang-pill" role="group" aria-label="Spoken language">
              <button
                type="button"
                className={language === 'ur' ? 'active' : ''}
                onClick={() => setLanguage('ur')}
              >Urdu</button>
              <button
                type="button"
                className={language === 'hi' ? 'active' : ''}
                onClick={() => setLanguage('hi')}
              >Hindi</button>
            </div>

            <button onClick={handleUpload} disabled={!file || busy}>
              {busy ? (<><span className="spinner" /> Uploading your video…</>) : (
                <>
                  Start captioning
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </>
              )}
            </button>
          </div>

          {error && <div className="error">{error}</div>}
        </div>

        <div className="hero-right">
          <div className="hero-feature">
            <span className="num">01</span>
            <div>
              <strong>Upload your video</strong>
              <p>Drop in an MP4 and choose Urdu or Hindi. Videos up to about 100 MB work best.</p>
            </div>
          </div>
          <div className="hero-feature">
            <span className="num">02</span>
            <div>
              <strong>Check your captions</strong>
              <p>Fix any word or timing, then pick the font, style and position you like.</p>
            </div>
          </div>
          <div className="hero-feature">
            <span className="num">03</span>
            <div>
              <strong>Export and share</strong>
              <p>Download your finished video with the captions built in, ready to post.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
