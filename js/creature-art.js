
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
    // Two out-of-phase folds keep the ill-fitting coat from moving like one flat sheet.
    const drift = Math.sin(phase) * 5;
    const lag = Math.sin(phase - 1.1) * 4;
    const rise = Math.cos(phase * 1.3) * 2;
    const reach = lunge * 15;
    const head = (color, points) => shape(color, points.map(([x, y]) => [x + lag * .35, y + rise]));

    // Torn outer coat and its long, uneven contact edge.
    shape("#192428", [[-13,-92],[-33,-68],[-22,-51],[-28+lag,-25],[-35+lag,-4],
      [-19+drift,-15],[-23+drift,4],[-7+drift,-6],[1+lag,5],[12+lag,-9],
      [27+lag,2],[21+drift,-25],[13,-47],[24,-77],[11,-95]]);
    shape("#405251", [[-24,-74],[-40-reach,-61],[-48-reach,-42],[-51-reach+lag,-32],
      [-46-reach+lag,-34],[-43-reach,-25],[-41-reach,-39],[-28-reach,-48],[-18,-59],[-10,-77]]);
    shape("#2c3a3d", [[16,-84],[33+reach,-74],[41+reach,-58],[49+reach+drift,-46],
      [46+reach+drift,-38],[44+reach,-45],[38+reach,-43],[33+reach,-56],[18,-62],[10,-72]]);

    if (strike) {
      shape("#bc8261", [[-21,-75],[-39-reach,-63],[-51-reach,-43],[-43-reach,-41],
        [-34-reach,-55],[-17,-63],[-10,-73]]);
      shape("#bc8261", [[15,-81],[32+reach,-75],[44+reach,-58],[49+reach,-47],
        [42+reach,-44],[34+reach,-59],[19,-67],[11,-75]]);
    }
    shape("#64716a", [[-16,-72],[-5,-64],[-12+lag,-43],[-10+drift,-31],
      [-22+drift,-12],[-18+lag,-35],[-23,-55]]);
    shape("#485854", [[2,-76],[15,-67],[9,-54],[16+lag,-37],[14+lag,-17],
      [7+lag,-27],[8,-41],[1,-56]]);
    shape("#796754", [[-6,-62],[4,-60],[10,-53],[3,-55],[-3,-49],[-1,-56]]);

    // A broken, leaning hood rather than a round mask. Its single split reads
    // at distance without taking the warm attack cue's color or width.
    head("#506361", [[-22,-101],[-13,-115],[-2,-122],[3,-116],[14,-114],
      [26,-98],[19,-86],[11,-87],[3,-76],[-5,-85],[-17,-82],[-15,-92]]);
    head("#151f22", [[-15,-101],[-7,-111],[4,-108],[18,-101],[14,-95],[15,-88],
      [6,-92],[4,-83],[-6,-90],[-11,-85],[-9,-96]]);
    head(strike ? "#ffcba7" : "#b4bfac", [[10,-104],[5,-98],[8,-96],[1,-92],[2,-88],
      [-4,-84],[-2,-91],[3,-95],[0,-98],[5,-104]]);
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
