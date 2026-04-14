import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import "../styles/components/AppsModal.scss";

export default function AppsModal({ apps = [], isOpen, onClose, anchorRef }) {
    const [searchTerm, setSearchTerm] = useState("");
    const modalRef = useRef(null);
    const inputRef = useRef(null);

    const filteredApps = useMemo(() => {
        if (!searchTerm) return apps;

        const term = searchTerm.toLowerCase();

        return apps.filter(app =>
            app.name.toLowerCase().includes(term) ||
            app.keywords?.some(k => k.toLowerCase().includes(term))
        );
    }, [apps, searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="app-modal-overlay" onClick={onClose} role="dialog">
            <div
                className="modal-content" ref={modalRef}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="modal-header">
                    <div className="search-box">
                        <Search size={16} className="search-icon" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher un service"
                            className="search-input"
                            maxLength={100}
                        />
                    </div>
                </div>

                {/* Body */}
                <div className="modal-body">
                    {filteredApps.length ? (
                        <div className="apps-grid">
                            {filteredApps.map((app, index) => (
                                <a
                                    key={app.name}
                                    href={app.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="app-card"
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <div className="app-icon">
                                        <img src={app.icon} alt={app.name} />
                                    </div>
                                    <div className="app-info">
                                        <h3>{app.name}</h3>
                                    </div>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <p className="no-results">
                            Aucune application trouvée pour “{searchTerm}”
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    <span>💡 Ouverture dans un nouvel onglet</span>
                </div>
            </div>
        </div>
    );
}
