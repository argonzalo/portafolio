import "./agntPreview.css"

// Resumen DOM de la viñeta 3D de AGNT (pizarra táctica, traspasos y
// sincronización). Sin WebGL: el canvas único de ADR-002 sigue libre.
// El puntero inclina la pizarra, mueve el foco y acelera los traspasos.

const PLAYERS: [number, number, "a" | "b"][] = [
  [150, 260, "a"],
  [250, 170, "b"],
  [270, 330, "a"],
  [390, 230, "b"],
  [470, 120, "a"],
  [520, 320, "b"],
  [640, 200, "a"],
  [700, 330, "b"],
]

const ARCS = [
  "M150 260 Q 270 40 390 230",
  "M390 230 Q 540 60 640 200",
  "M270 330 Q 480 420 700 330",
]

export function AgntPreview() {
  function track(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    e.currentTarget.style.setProperty("--px", (x * 2 - 1).toFixed(3))
    e.currentTarget.style.setProperty("--py", (y * 2 - 1).toFixed(3))
    e.currentTarget.style.setProperty("--mx", x * 100 + "%")
    e.currentTarget.style.setProperty("--my", y * 100 + "%")
  }

  return (
    <div
      className="agnt-preview"
      role="img"
      aria-label="Vista interactiva de AGNT: pizarra táctica con jugadores, traspasos entre clubes y sincronización con APIs de fútbol"
      onPointerMove={track}
      onPointerLeave={(e) => {
        for (const name of ["--px", "--py", "--mx", "--my"])
          e.currentTarget.style.removeProperty(name)
      }}
    >
      <div className="agnt-board">
        <svg viewBox="0 0 800 460" aria-hidden="true">
          <g className="agnt-pitch">
            <rect x="40" y="30" width="720" height="400" rx="6" />
            <line x1="400" y1="30" x2="400" y2="430" />
            <circle cx="400" cy="230" r="62" />
            <rect x="40" y="130" width="110" height="200" />
            <rect x="650" y="130" width="110" height="200" />
          </g>
          <g className="agnt-arcs">
            {ARCS.map((d, i) => (
              <g key={d} style={{ "--i": i } as React.CSSProperties}>
                <path d={d} className="agnt-arc-base" />
                <path d={d} className="agnt-arc-flow" pathLength={100} />
              </g>
            ))}
          </g>
          <g className="agnt-players">
            {PLAYERS.map(([x, y, team], i) => (
              <g
                key={i}
                className={"agnt-player agnt-player--" + team}
                style={{ "--i": i } as React.CSSProperties}
              >
                <ellipse cx={x} cy={y + 6} rx="22" ry="9" className="shadow" />
                <ellipse cx={x} cy={y} rx="20" ry="8" />
              </g>
            ))}
          </g>
        </svg>
      </div>
      <div className="agnt-focus" aria-hidden="true" />
      <div className="agnt-card agnt-card--value" aria-hidden="true">
        <span>Valuación y cláusula</span>
        <strong>€24,5M</strong>
      </div>
      <div className="agnt-card agnt-card--sync" aria-hidden="true">
        <span>Sincronización automática</span>
        <strong>
          30 clubes <em>API-Football</em>
        </strong>
      </div>
      <div className="agnt-card agnt-card--order" aria-hidden="true">
        <span>Orden · Club destino (MEX)</span>
        <strong>Matching 94%</strong>
      </div>
      <p className="agnt-hint" aria-hidden="true">
        Pasá el cursor por la pizarra
      </p>
    </div>
  )
}
