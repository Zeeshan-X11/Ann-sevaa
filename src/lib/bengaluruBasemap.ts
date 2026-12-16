import L from 'leaflet';

export type LocalBasemapStyle = 'paper' | 'blueprint';

function hash2d(x: number, y: number, seed = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Minimal offline canvas fallback ONLY used if network tile loading fails.
 */
export function createOfflineFallbackTileLayer(style: LocalBasemapStyle): L.GridLayer {
  const OfflineLayer = L.GridLayer.extend({
    createTile(coords: L.Coords): HTMLElement {
      const tile = document.createElement('canvas');
      const size = this.getTileSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      tile.width = size.x * dpr;
      tile.height = size.y * dpr;
      tile.style.width = `${size.x}px`;
      tile.style.height = `${size.y}px`;

      const ctx = tile.getContext('2d');
      if (!ctx) return tile;
      ctx.scale(dpr, dpr);

      const w = size.x;
      const h = size.y;
      const isStreet = style === 'paper';

      ctx.fillStyle = isStreet ? '#EDEAE2' : '#F3F4F6';
      ctx.fillRect(0, 0, w, h);

      const cells = coords.z >= 15 ? 4 : 3;
      const stepX = w / cells;
      const stepY = h / cells;

      for (let gx = 0; gx < cells; gx++) {
        for (let gy = 0; gy < cells; gy++) {
          const shade = hash2d(coords.x * cells + gx, coords.y * cells + gy, coords.z);
          ctx.fillStyle = isStreet
            ? shade > 0.6
              ? '#E5E1D8'
              : '#ECE8DF'
            : '#EAECEF';
          ctx.fillRect(gx * stepX + 3, gy * stepY + 3, stepX - 6, stepY - 6);
        }
      }

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = coords.z >= 15 ? 4 : 2.5;
      for (let i = 0; i <= cells; i++) {
        const px = Math.round(i * stepX);
        const py = Math.round(i * stepY);
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }

      return tile;
    },
  });

  return new (OfflineLayer as unknown as new () => L.GridLayer)();
}

/**
 * Real, zero-API-key street map tile layer for Bengaluru using CartoDB Voyager (Street)
 * or OpenStreetMap Standard (OSM), with seamless automatic offline fallback if blocked.
 */
export function createBengaluruStreetTileLayer(
  style: LocalBasemapStyle,
  onFallbackOffline?: () => void,
): L.TileLayer {
  const isVoyager = style === 'paper';
  const url = isVoyager
    ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  const layer = L.tileLayer(url, {
    subdomains: isVoyager ? 'abcd' : 'abc',
    maxZoom: 19,
    crossOrigin: true,
    attribution: isVoyager
      ? '&copy; OpenStreetMap &copy; CARTO'
      : '&copy; OpenStreetMap contributors',
  });

  if (onFallbackOffline) {
    let errorCount = 0;
    let triggered = false;
    layer.on('tileerror', () => {
      errorCount += 1;
      if (!triggered && errorCount >= 4) {
        triggered = true;
        onFallbackOffline();
      }
    });
  }

  return layer;
}
