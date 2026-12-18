import React from 'react';
import { Design3D } from '../types';

interface DesignGalleryProps {
  designs: Design3D[];
  onUseDesign: (design: Design3D) => void;
}

export const DesignGallery: React.FC<DesignGalleryProps> = ({ designs, onUseDesign }) => (
  <main className="content-page">
    <div className="page-heading">
      <p className="auth-eyebrow">ARCHIVO DE ESTAMPADOS</p>
      <h1>Galería de diseños</h1>
      <p>Explora todos los diseños publicados en NEONTHREAD y llévalos al configurador 3D.</p>
    </div>

    {designs.length === 0 ? (
      <div className="empty-state">Todavía no hay diseños en el catálogo.</div>
    ) : (
      <div className="design-gallery">
        {designs.map((design) => (
          <article className="gallery-card" key={design.id}>
            <div
              className="gallery-art"
              style={{
                '--design-primary': design.primary_neon,
                '--design-secondary': design.secondary_neon,
              } as React.CSSProperties}
              aria-hidden="true"
            >
              <span>{design.pattern_type.replace(/_/g, ' ')}</span>
            </div>
            <div className="gallery-card-content">
              <span className="design-code">{design.code}</span>
              <h2>{design.name}</h2>
              <div className="gallery-colors">
                <i style={{ backgroundColor: design.primary_neon }} />
                <i style={{ backgroundColor: design.secondary_neon }} />
                <span>INTENSIDAD {design.glow_intensity.toFixed(1)}</span>
              </div>
              <button className="nav-btn" onClick={() => onUseDesign(design)}>
                PERSONALIZAR CON ESTE DISEÑO
              </button>
            </div>
          </article>
        ))}
      </div>
    )}
  </main>
);
