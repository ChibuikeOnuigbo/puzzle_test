/* Small diegetic controls; their names live on the buttons, not in these glyphs. */
const QuietPuzzleArt = (() => {
  function icon(path, turn = 0) {
    return `<svg viewBox="0 0 24 24" class="puzzle-icon" aria-hidden="true"><path d="${path}" transform="rotate(${turn} 12 12)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  const compass = quarter => icon("M12 20V4m-5 6 5-6 5 6", quarter * 90);
  const tray = index => icon(`M4 5h16v14H4Z M6 9h12 M6 15h12 M8 ${7 + index * 5}h8`);
  const reverse = () => icon("M5 4h7v16H5ZM19 6a7 7 0 0 1 0 12m-2-3 2 3 3-2");
  function faultTicks(count, label, data = "") {
    if (!count) return "";
    return `<span class="puzzle-fault-marks" role="img" aria-label="${label}: ${count} of 3" ${data}>${Array.from({length:3}, (_,i)=>`<span aria-hidden="true" data-puzzle-fault="${+(i<count)}"></span>`).join("")}</span>`;
  }
  return { icon, compass, tray, reverse, faultTicks };
})();
