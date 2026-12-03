"use strict";

const { execFileSync, spawn } = require("node:child_process");
const { mkdirSync, mkdtempSync, writeFileSync, rmSync, copyFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

const viewport = { width: 1280, height: 800 };
const fps = 15;
const chapters = [
  ["the-delivery", "The Delivery", "Fit the frontage stops, follow the porch light, and reveal the missing carbon receipt."],
  ["four-in-the-frame", "Four in the Frame", "Weigh the reserve tray, test the tin setting, and use the flashlight to recover the attic photograph. Then open the Study notebook."],
  ["the-reference-frames", "The Reference Frames", "Compare the room footage, replay three changing scenes, collect the camera tags, and align the second pass."],
  ["the-west-door", "The West Door", "Escape the repeating door, correct the register, align the window tracing, and lay out the linen bolt."],
  ["the-room-that-goes-missing", "The Room That Goes Missing", "Get caught, retry, hide under the bed, and escape. Sort the genuine archive leaves and restore the room."],
  ["the-transfer-book", "The Transfer Book", "Fit the West Bedroom carrier, work out the service stair tally, and file Mara Hale’s six transfers."],
  ["the-cut-frames", "The Cut Frames", "Set the booth timing drums, align the contact print on the light box, survive the searching faults, and raise the Return Circuit shutter."],
  ["the-unsent-report", "The Unsent Report", "Read Mara’s letter, align the Study carbon, match the recorded pressure trace, and reproduce the filing error."],
  ["the-splice-room", "The Splice Room", "Mark the cut at the bench, set the gear and crank stop, and dispatch the proof before playing the master reel."],
  ["the-second-delivery", "The Second Delivery", "Replay the street footage, compare both gate tags, and pin the public plate on the porch carrier."],
];
const sealedChapter = ["sealed-window-archive", "The Window Archive", "Choose the sealed dispatch, verify the raised seal, and latch Mara’s original in the matching archive rail."];

function duration(file) {
  const result = execFileSync(process.env.HOUSE17_FFPROBE || "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { encoding: "utf8" });
  const seconds = Number(result.trim());
  if (!(seconds > 0)) throw new Error("Could not measure " + file);
  return seconds;
}

function clock(seconds) {
  const total = Math.round(seconds * 1000);
  return Math.floor(total / 3600000) + ":" + String(Math.floor(total / 60000) % 60).padStart(2, "0")
    + ":" + String(Math.floor(total / 1000) % 60).padStart(2, "0") + "." + String(total % 1000).padStart(3, "0");
}

function segment(file, startedAt) {
  const ffmpeg = spawn(process.env.HOUSE17_FFMPEG, [
    "-nostdin", "-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-vcodec", "mjpeg",
    "-i", "pipe:0", "-an", "-vf", `scale=${viewport.width}:${viewport.height}:flags=bicubic`,
    "-c:v", "libx264", "-preset", "veryfast", "-threads", "2", "-crf", "21",
    "-pix_fmt", "yuv420p", file,
  ], { stdio: ["pipe", "ignore", "inherit"] });
  const exit = new Promise(resolve => {
    ffmpeg.once("close", code => resolve(code));
    ffmpeg.once("error", error => resolve(error));
  });
  ffmpeg.stdin.on("error", () => {});
  let frames = 0;
  let writes = Promise.resolve();

  function advance(through, buffer) {
    if (!buffer) return;
    // Round the absolute position within the chapter. Rounding frame gaps
    // independently lets fast compositor frames stretch the timeline.
    const next = Math.max(frames, Math.round((through - startedAt) * fps / 1000));
    const count = next - frames;
    if (!count) return;
    frames = next;
    writes = writes.then(async () => {
      for (let i = 0; i < count; i++) {
        await new Promise((resolve, reject) => ffmpeg.stdin.write(buffer, error => error ? reject(error) : resolve()));
      }
    });
    writes.catch(() => {});
  }

  async function close(at, buffer) {
    advance(at, buffer);
    await writes;
    ffmpeg.stdin.end();
    const code = await exit;
    if (code !== 0) throw new Error("Chapter encoder failed for " + file + " (" + code + ")");
  }

  return { startedAt, file, advance, close };
}

async function create(browser, { storageState, alternate = false } = {}) {
  const scratch = mkdtempSync(path.join(tmpdir(), "house17-walkthrough-"));
  const context = await browser.newContext({ viewport, storageState });
  const track = alternate ? [sealedChapter] : chapters;
  const destination = path.resolve(alternate ? "game_walk/alternates" : "game_walk/videos");
  await context.addInitScript(() => {
    window.__WALKTHROUGH__ = true;
    // Record the game's actual master bus before the browser audio device.
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...ports) {
      const result = connect.call(this, destination, ...ports);
      if (destination !== this.context.destination || window.__walkAudio) return result;
      const stream = this.context.createMediaStreamDestination();
      connect.call(this, stream);
      const recorder = new MediaRecorder(stream.stream, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 96000 });
      const chunks = [];
      recorder.addEventListener("dataavailable", event => chunks.push(event.data));
      const complete = new Promise(resolve => {
        recorder.addEventListener("stop", () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(new Blob(chunks, { type: recorder.mimeType }));
        }, { once: true });
      });
      window.__walkAudio = { startedAt: Date.now(), stop: async () => { recorder.stop(); return complete; } };
      recorder.start(1000);
      return result;
    };
  });
  const segments = [];
  const pending = [];
  let lastFrame;
  let recording;
  let current;

  function newSegment(index, at) {
    current = segment(path.join(scratch, "chapter-" + index + ".mp4"), at);
    segments.push(current);
  }

  async function start(page) {
    recording = await context.newCDPSession(page);
    newSegment(0, Date.now());
    recording.on("Page.screencastFrame", event => {
      recording.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
      const at = event.metadata.timestamp * 1000 || Date.now();
      if (at < current.startedAt) return;
      const image = Buffer.from(event.data, "base64");
      current.advance(at, lastFrame || image);
      lastFrame = image;
    });
    await recording.send("Page.startScreencast", {
      format: "jpeg", quality: 75, maxWidth: viewport.width, maxHeight: viewport.height, everyNthFrame: 2,
    });
  }

  function mark(index) {
    if (index !== segments.length) throw new Error("Chapter marks must be recorded in order.");
    const at = Date.now();
    const previous = current.close(at, lastFrame);
    previous.catch(() => {});
    pending.push(previous);
    newSegment(index, at);
    console.log("chapter:", track[index][1]);
  }

  async function finish(page) {
    if (segments.length !== track.length) throw new Error("The recorded route has missing chapter marks.");
    await recording.send("Page.stopScreencast");
    const stop = Date.now();
    const final = current.close(stop, lastFrame);
    final.catch(() => {});
    pending.push(final);
    const receipt = await page.evaluate(async () => ({
      time: State.get().playMs, splits: State.get().chapterMs, ending: State.get().ending, cases: Survey.totalFiled(),
      demonstrationChecks: DemoRecords.checks(), referenceChecks: ReferenceReplay.checks(), transferChecks: OperatorTrail.checks(),
      reportChecks: OfficeReport.checks(), closingChecks: ReturnDelivery.progress(),
      audioStartedAt: window.__walkAudio?.startedAt, audio: await window.__walkAudio?.stop(),
    }));
    await context.close();
    await Promise.all(pending);
    const audioPath = path.join(scratch, "audio.webm");
    if (receipt.audio) writeFileSync(audioPath, Buffer.from(receipt.audio, "base64"));
    const clips = [];
    for (const [i, [slug, title, note]] of track.entries()) {
      const { file, startedAt } = segments[i];
      const length = duration(file);
      const end = segments[i + 1]?.startedAt ?? stop;
      if (Math.abs(length - (end - startedAt) / 1000) > .16) throw new Error("Capture clock drift in " + title);
      const filename = (alternate ? "" : String(i + 1).padStart(2, "0") + "-") + slug + ".mp4";
      const readyFile = path.join(scratch, filename);
      const offset = (startedAt - receipt.audioStartedAt) / 1000;
      const audioArgs = !receipt.audio ? [] : [
        offset < 0 ? "-itsoffset" : "-ss", Math.abs(offset).toFixed(3), "-i", audioPath,
        "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "112k",
      ];
      execFileSync(process.env.HOUSE17_FFMPEG, [
        "-nostdin", "-v", "error", "-y", "-i", file, ...audioArgs, "-t", length.toFixed(3),
        "-c:v", "copy", "-movflags", "+faststart", readyFile,
      ]);
      clips.push({ filename, title, note, seconds: duration(readyFile) });
      console.log("video:", filename, clock(clips.at(-1).seconds));
    }
    mkdirSync(destination, { recursive: true });
    for (const clip of clips) copyFileSync(path.join(scratch, clip.filename), path.join(destination, clip.filename));
    rmSync(scratch, { recursive: true, force: true });
    if (alternate) {
      const [clip] = clips;
      writeFileSync(path.join(destination, "timings.json"), JSON.stringify({ ...clip,
        startsAt: "The Splice Room · pre-dispatch save", closingChecks: receipt.closingChecks,
        ending: receipt.ending, audio: !!receipt.audio,
      }, null, 2) + "\n");
      return clip;
    }
    const sum = clips.reduce((acc, clip) => acc + clip.seconds, 0);
    const remaining = Math.max(0, 180 * 60 - sum);
    writeFileSync(path.resolve("game_walk/TIMINGS.md"), [
      "# Measured walkthrough time",
      "",
      "A continuous Chromium playthrough on Full Survey. The recording uses known solutions and shows gameplay at 1× speed." + (receipt.audio ? " It includes the game's audio." : ""),
      "",
      "| Chapter | Video | Duration |",
      "| --- | --- | ---: |",
      ...clips.map(clip => `| ${clip.title} | [Video](videos/${clip.filename}) | ${clock(clip.seconds)} |`),
      `| **Total** | **${clips.length} clips** | **${clock(sum)}** |`,
      "",
      `The exported video durations sum to **${sum.toFixed(3)} seconds**. The ending receipt logged **${clock(receipt.time / 1000)}** of foreground game time, **${receipt.cases}** filed cases, **${receipt.demonstrationChecks}** demonstration checks, **${receipt.referenceChecks}** second-pass checks, **${receipt.transferChecks}** transfer checks, **${receipt.reportChecks}** report checks, and **${receipt.closingChecks}** closing checks. The ending was **${receipt.ending.toUpperCase()}** at the public register.`,
      "",
      remaining ? `The video is **${clock(remaining)} short of three hours**. This guided run measures a solved route. First-play duration still needs blind timing.`
        : "The video reaches three hours. First-play duration is a separate measurement.",
      "",
      "## What each clip covers",
      "",
      ...clips.map(clip => `- **${clip.title}.** ${clip.note}`),
      "",
      "The alternate ending starts at the saved dispatch choice in the Splice Room. [Window Archive video](alternates/sealed-window-archive.mp4) · [Alternate timing](alternates/timings.json)",
      "",
    ].join("\n"));
    writeFileSync(path.resolve("game_walk/timings.json"), JSON.stringify({
      clips, totalSeconds: sum, targetSeconds: 10800, remainingSeconds: remaining,
      foregroundGameSeconds: receipt.time / 1000, chapterSeconds: Object.fromEntries(
        Object.entries(receipt.splits).map(([title, ms]) => [title, ms / 1000])),
      cases: receipt.cases, demonstrationChecks: receipt.demonstrationChecks, referenceChecks: receipt.referenceChecks, transferChecks: receipt.transferChecks,
      reportChecks: receipt.reportChecks, closingChecks: receipt.closingChecks, ending: receipt.ending, audio: !!receipt.audio,
    }, null, 2) + "\n");
    writeFileSync(path.resolve("game_walk/playlist.js"), "const HOUSE17_VIDEO = " + JSON.stringify({ clips, totalSeconds: sum }, null, 2) + ";\n");
    console.log("Measured total:", clock(sum));
  }

  return { context, start, mark, finish };
}

module.exports = { create };
