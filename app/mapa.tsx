// Posición real de cada municipio, en kilómetros desde el taller
const home = { lat: 41.5916, lon: -1.2698 };
const km = (lat: number, lon: number) => ({
  x: (lon - home.lon) * 111.32 * Math.cos((41.6 * Math.PI) / 180),
  y: (home.lat - lat) * 111.32,
});
const places = [
  ["Calatorao", 41.522, -1.346, -4, 1.6, "end"],
  ["Cariñena", 41.338, -1.226, 0, 8.5, "middle"],
  ["Zaragoza", 41.6488, -0.8891, 4.5, -2, "start"],
  ["Ejea de los Caballeros", 42.126, -1.137, 4.5, 1.6, "start"],
  ["Horta de Sant Joan", 40.955, 0.316, 10, 8.5, "end"],
] as const;
const river = [
  [42.06, -1.6],
  [41.92, -1.42],
  [41.77, -1.12],
  [41.655, -0.88],
  [41.5, -0.68],
  [41.42, -0.49],
  [41.29, -0.3],
  [41.24, -0.04],
  [41.37, 0.3],
  [41.23, 0.55],
].map(([a, b]) => km(a, b));
const path = river
  .map((p, i) => {
    if (!i) return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    const q = river[i - 1];
    return `Q${q.x.toFixed(1)} ${q.y.toFixed(1)} ${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2).toFixed(1)}`;
  })
  .join("");
export function WorksMap() {
  return (
    <section className="places">
      <div className="wrap">
        <div>
          <h2>De Épila a donde haga falta</h2>
          <p>Cargamos la estructura en el taller y la montamos en tu obra.</p>
        </div>
        <svg
          viewBox="-44 -76 192 168"
          role="img"
          aria-label="Mapa de trabajos: Épila, Calatorao, Cariñena, Zaragoza, Ejea de los Caballeros y Horta de Sant Joan"
        >
          {[50, 100, 150].map((r) => (
            <circle key={r} r={r} className="ring" />
          ))}
          <path d={path} className="river" />
          {places.map(([name, lat, lon, dx, dy, anchor], i) => {
            const { x, y } = km(lat, lon);
            return (
              <g key={name}>
                <line x2={x} y2={y} />
                <circle
                  cx={x}
                  cy={y}
                  r="2"
                  style={{ animationDelay: i * 0.5 + "s" }}
                />
                <text x={x + dx} y={y + dy} textAnchor={anchor}>
                  {name}
                </text>
              </g>
            );
          })}
          <circle r="3.4" className="base" />
          <text x="-6" y="-3" textAnchor="end" className="here">
            Épila
          </text>
        </svg>
      </div>
    </section>
  );
}
