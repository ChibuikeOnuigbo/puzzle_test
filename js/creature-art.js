
/* Original silhouettes for the printing faults. Origin is the ground contact. */
const CreatureArt = (() => {
  const metrics = {
    crawler: { radius: .40, height: .66 },
    wraith: { radius: .31, height: 1.04 },
  };

  function crawler(shape, phase, lunge, strike) {
    const bob = Math.abs(Math.sin(phase)) * 4;
    for (const [side, spread, index] of [[-1, 27, 0], [1, 27, 1], [-1, 51, 2], [1, 51, 3]]) {
      const stride = Math.sin(phase + index * 2.4);
      const lift = Math.max(0, Math.cos(phase + index * 2.4)) * 10;
      const x = side * (spread + stride * 8 + lunge * 4);
      const knee = side * (spread * .8 + stride * 4);
      const root = side * (index < 2 ? 17 : 24);
      shape("#202727", [[root,-39-bob],[knee,-26],[x,-7-lift],[x+side*10,-4-lift],
        [x+side*10,-lift],[x-side*4,-lift],[knee-side*7,-18],[root-side*5,-28-bob]]);
      shape("#4b5046", [[root,-39-bob],[knee,-26],[x,-7-lift],[knee-side*2,-20],[root,-34-bob]]);
      shape("#9e907b", [[x-side*3,-lift],[x+side*11,-4-lift],[x+side*8,-lift],[x+side*4,2-lift]]);
    }
    shape("#141a1a", [[-34,-36],[-31,-53-bob],[-15,-66-bob],[10,-64-bob],
      [30,-54-bob],[37,-33],[25,-20],[2,-17],[-19,-20]]);
    shape("#4f5147", [[-34,-39],[-25,-56-bob],[-10,-67-bob],[10,-65-bob],[28,-54-bob],[30,-46],
      [8,-54-bob],[-4,-47],[-19,-48]]);
    for (let i = -2; i <= 2; i++) {
      const x = i * 9;
      const top = -65 + Math.abs(i) * 4 - bob;
      shape("#78715d", [[x-5,top+4],[x+1,top],[x+5,top+4],[x+2,top+12],[x-2,top+14]]);
    }
    const jaw = 18 + lunge * 11;
    shape("#363831", [[-15,-46],[-12,-21],[0,-17],[14,-23],[17,-45],[9,-52],[-7,-53]]);
    if (strike) {
      shape("#ae694a", [[-30,-50],[-17,-59],[-7,-54],[-16,-51],[-23,-44],[-28,-46]]);
      shape("#ae694a", [[7,-54],[18,-59],[29,-53],[29,-48],[24,-45],[18,-51]]);
    }
    shape("#101515", [[-12,-29],[-6,-27],[3,-23],[14,-29],[11,-16-jaw*.16],[0,-18-jaw*.21],[-11,-16-jaw*.16]]);
    shape("#9a8c78", [[-9,-27],[-4,-25],[-5,-20],[0,-23],[2,-18],[6,-24],[10,-25],[8,-21],[14,-28]]);
    const eyes = strike ? "#ffcba7" : "#ecc095";
    shape(eyes, [[-13,-38],[-7,-40],[-5,-35],[-11,-34]]);
    shape(eyes, [[8,-40],[14,-38],[11,-34],[6,-35]]);
  }

  function wraith(shape, phase, lunge, strike) {
    const drift = Math.sin(phase) * 7;
    const rise = Math.cos(phase * 1.3) * 3;
    const reach = lunge * 15;
    shape("#192428", [[-11,-88+rise],[-22,-64],[-22-drift*.3,-20],[-34-drift,2],[-11+drift,-12],
      [-6+drift,2],[9+drift,-12],[15+drift,6],[27+drift,-11],[17,-42],[23,-66],[12,-91+rise]]);
    shape("#3e5253", [[-17,-76],[-32-reach,-63],[-43-reach,-40],[-43-reach-drift,-21],[-36-reach,-34],
      [-27-reach,-42],[-19,-54],[-10,-72]]);
    shape("#293a3e", [[15,-78],[31+reach,-62],[43+reach,-41],[48+reach+drift,-43],[43+reach,-54],
      [37+reach,-69],[22,-87]]);
    if (strike) {
      shape("#ad8266", [[-14,-74],[-29-reach,-64],[-42-reach,-40],[-38-reach,-42],[-25-reach,-59],[-11,-72]]);
      shape("#ad8266", [[15,-76],[29+reach,-62],[43+reach,-43],[40+reach,-50],[28+reach,-67],[19,-83]]);
    }
    shape("#6c7770", [[-15,-72],[-11,-52],[-14+drift,-22],[-5+drift,-36],[-6,-54],[1,-76]]);
    shape("#4c5b58", [[7,-72],[11,-61],[8,-43],[19+drift,-15],[9+drift,-38],[17,-62],[12,-80]]);
    shape("#4b5f5e", [[-15,-91+rise],[-10,-109+rise],[1,-117+rise],[13,-109+rise],[19,-94+rise],
      [10,-79],[-3,-76],[-17,-86]]);
    shape("#131d20", [[-10,-94+rise],[-2,-104+rise],[9,-104+rise],[14,-95+rise],[7,-83],[-4,-80],[-11,-87]]);
    shape(strike ? "#ffcba7" : "#c7b6a1", [[-8,-93+rise],[0,-96+rise],[9,-99+rise],[7,-94+rise],[0,-91+rise],[-6,-88+rise]]);
    shape("#af856d", [[-9,-52],[3,-65],[6,-52],[-1,-46]]);
  }

  function parts(kind, { phase = 0, hit = 0, down = 0, lunge = 0, strike = false } = {}) {
    const result = [];
    const shape = (color, points) => result.push({
      color: hit > .65 && result.length % 3 === 0 ? "#857969" : color,
      points: points.map(([x, y]) => [
        x * (1 + down * .38) + hit * 6,
        y * (1 - down * .83) - lunge * 4,
      ]),
    });
    (kind === "crawler" ? crawler : wraith)(shape, phase, lunge, strike);
    return result;
  }

  function canvas(ctx, kind, x, y, scale, view) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(5,7,7,.57)";
    ctx.beginPath();
    ctx.ellipse(0, 1, kind === "crawler" ? 56 : 32, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1 - (view.down || 0) * .42;
    const light = view.light ?? 1;
    for (const { color, points } of parts(kind, view)) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      if (light === 1) ctx.fillStyle = color;
      else {
        const rgb = parseInt(color.slice(1), 16);
        const channels = [rgb >> 16, (rgb >> 8) & 255, rgb & 255];
        ctx.fillStyle = `rgb(${channels.map(channel => Math.round(channel * light)).join(",")})`;
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function svg(kind, view) {
    return `<g data-creature="${kind}">
      <ellipse rx="${kind === "crawler" ? 56 : 32}" ry="8" fill="#0c0c10" opacity=".72"/>
      ${parts(kind, view).map(({ color, points }) => `<polygon points="${points.map(p => p.join(",")).join(" ")}" fill="${color}"/>`).join("")}
    </g>`;
  }

  return { metrics, canvas, svg };
})();
