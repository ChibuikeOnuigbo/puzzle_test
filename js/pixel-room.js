/* Artwork of the copied room and the view below the bed rail. */
const PixelRoom = (() => {
  const width = 320, height = 180;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tint = [3, 3, 6];

  function surface() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function copy(holder, pitch) {
    if (!URL.createObjectURL) return;
    const canvas = surface();
    canvas.width = 1280 / pitch;
    canvas.height = 720 / pitch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true, alpha: false });
    if (!ctx) return;
    const scene = holder.querySelector("svg");
    const frame = scene.cloneNode(true);
    frame.setAttribute("width", "1280");
    frame.setAttribute("height", "720");
    frame.querySelectorAll("#hotspots, [data-roomlabel], animate, animateTransform, animateMotion, set")
      .forEach(node => node.remove());
    const data = new XMLSerializer().serializeToString(frame);
    const src = URL.createObjectURL(new Blob([data], { type: "image/svg+xml" }));
    const picture = new Image();
    picture.onload = () => {
      URL.revokeObjectURL(src);
      if (scene.parentNode !== holder) return;
      ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const at = (y * canvas.width + x) * 4;
          const grain = (bayer[(y % 4) * 4 + x % 4] - 7.5) * .8;
          const falloff = 1 - .24 * ((x / canvas.width - .5) * 2) ** 2;
          for (let c = 0; c < 3; c++) pixels.data[at + c] =
            Math.round((pixels.data[at + c] * falloff + grain + tint[c]) / 10) * 10;
        }
      }
      ctx.putImageData(pixels, 0, 0);
      canvas.className = "pixel-room-image";
      canvas.setAttribute("aria-hidden", "true");
      holder.prepend(canvas);
      holder.classList.add("has-pixel-room");
    };
    picture.onerror = () => URL.revokeObjectURL(src);
    picture.src = src;
  }

  function bed() {
    const canvas = surface();
    canvas.className = "bed-pixel-view";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "The Collector searches the strip of light beyond the low bed frame.");
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;
    const frame = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const floor = y >= 110;
        const distance = (y - 110) / 70;
        const joint = floor && ((x - 162) / (.28 + distance) % 66 + 66) % 66 < 3;
        const edge = Math.abs(x - (189 + distance * 25)) < 48 + Math.max(0, distance) * 34;
        const noise = ((x * 37 ^ y * 53) & 7) - 3;
        const light = edge ? (floor ? 23 + 25 * distance : 19) : floor ? 8 : 2;
        frame.data.set([18 + light + noise - (joint ? 7 : 0), 15 + light * .9 + noise, 16 + light * .7 + noise, 255], i);
      }
    }
    ctx.putImageData(frame, 0, 0);
    ctx.fillStyle = "#171619";
    ctx.fillRect(32, 42, 256, 11);
    ctx.fillStyle = "#9f865f";
    ctx.fillRect(192, 38, 3, 79);
    ctx.fillStyle = "rgba(10,8,9,.60)";
    ctx.beginPath();
    ctx.ellipse(212, 140, 58, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    CreatureArt.canvas(ctx, "crawler", 211, 138, .77, { phase: 1.4, hit: 0, down: 0, lunge: 0 });
    ctx.fillStyle = "#1d1516";
    ctx.fillRect(0, 0, width, 34);
    ctx.fillStyle = "#413032";
    ctx.fillRect(0, 31, width, 6);
    ctx.fillStyle = "#251c1e";
    ctx.fillRect(34, 33, 24, 136);
    ctx.fillStyle = "#37282a";
    ctx.fillRect(54, 35, 6, 126);
    ctx.fillStyle = "#1a1517";
    ctx.fillRect(287, 34, 33, 146);
    return canvas;
  }

  return { copy, bed };
})();
