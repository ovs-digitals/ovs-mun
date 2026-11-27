import FolderArt from "./FolderArt";

// One committee shown as a file folder. Papers lift on hover; clicking opens the dossier.
export default function FolderCard({ c, onOpen }) {
  return (
    <button className="folder reveal" onClick={() => onOpen(c.id)} aria-label={`Open ${c.name} file`}>
      <span className="folder-tab">{c.file}</span>
      <div className="folder-body">
        <div className="folder-papers" aria-hidden="true"><i></i><i></i><i></i></div>
        <div className="folder-cover">
          {c.stamp && <span className="stamp">{c.stamp}</span>}
          <FolderArt kind={c.art} />
        </div>
        <div className="folder-meta">
          <h3>{c.abbr}</h3>
          <p>{c.name}</p>
          <span className="open">Open file <span>→</span></span>
        </div>
      </div>
    </button>
  );
}
