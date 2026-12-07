import { useState } from 'react';
import UploadPage from './components/UploadPage.jsx';
import StatusPage from './components/StatusPage.jsx';
import EditorPage from './components/EditorPage.jsx';

function idFromHash() {
  const h = window.location.hash.replace('#', '');
  return /^[0-9a-f-]{36}$/.test(h) ? h : null;
}

export default function App() {
  const [projectId, setProjectId] = useState(idFromHash());
  const [project, setProject] = useState(null);

  function openProject(id) {
    window.location.hash = id;
    setProject(null);
    setProjectId(id);
  }

  function reset() {
    history.replaceState(null, '', window.location.pathname);
    setProject(null);
    setProjectId(null);
  }

  const home = !projectId;

  return (
    <div className="container">
      <header className="app-header">
        <a className="brand" href="/" onClick={(e) => { e.preventDefault(); reset(); }}>
          <span className="brand-mark" aria-hidden="true">C</span>
          <span className="brand-text">
            <span className="brand-name">Caption Studio</span>
            <span className="brand-tagline">Upload a video, add captions, export it ready to share.</span>
          </span>
        </a>
        <div className="header-actions">
          <span className="header-tag">
            <span className="dot" />
            Urdu &amp; Hindi videos · Roman captions
          </span>
          {!home && <button className="cta sm" onClick={reset}>New video</button>}
        </div>
      </header>

      {home && <UploadPage onCreated={openProject} />}

      {projectId && !project && (
        <StatusPage projectId={projectId} onReady={setProject} onBack={reset} />
      )}
      {projectId && project && (
        <EditorPage key={project.id} project={project} onBack={reset} />
      )}

      <footer className="app-footer">
        Made with <span className="heart">&hearts;</span> for creators · Caption Studio
      </footer>
    </div>
  );
}
