import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, MapPin } from 'lucide-react';
import { api } from '../services/api';
import './DestinationGallery.css';

export const DestinationGallery = ({ tripId, destination }) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!tripId || !destination?.trim()) return;
    const controller = new AbortController();
    let timer;
    let attempts = 0;
    setPhotos([]);
    setLoading(true);
    const load = async () => {
      try {
        const result = await api.getDestinationPhotos(tripId, controller.signal);
        if (controller.signal.aborted) return;
        setPhotos(result.photos || []);
        if (result.status === 'generating' && attempts++ < 4) {
          timer = setTimeout(load, 4000);
          return;
        }
      } catch (error) {
        if (controller.signal.aborted) return;
      }
      if (!controller.signal.aborted) setLoading(false);
    };
    load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [tripId, destination]);

  if (!destination?.trim()) return null;

  return (
    <section className="destination-gallery" aria-label={`Destination photos for ${destination}`}>
      <div className="destination-gallery-heading">
        <div><span className="destination-gallery-kicker"><MapPin size={14} /> Destination inspiration</span>
          <h2>{destination}</h2></div>
      </div>
      {loading && photos.length === 0 ? (
        <div className="destination-gallery-empty" role="status">Loading destination photos…</div>
      ) : photos.length > 0 ? (
        <div className={`destination-gallery-grid destination-gallery-count-${photos.length}`}>
          {photos.map((photo) => (
            <div className="destination-gallery-photo" key={photo.id}>
              <img src={photo.src} alt={photo.description || `View of ${destination}`} loading="lazy"
                onError={() => setPhotos(current => current.filter(item => item.id !== photo.id))} />
            </div>
          ))}
        </div>
      ) : (
        <div className="destination-gallery-empty"><ImageIcon size={20} /> No destination photos available yet.</div>
      )}
      {photos.length > 0 && (
        <details className="destination-gallery-credits">
          <summary>Photo credits</summary>
          <ul>
            {photos.map((photo, index) => (
              <li key={photo.id}>
                Photo {index + 1} · <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.author || photo.source}</a>
                {photo.author && <> · {photo.source}</>}
                {photo.license && <> · {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license}</>}
                {photo.source === 'Wikimedia Commons' && <> · cropped to fit</>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
};
