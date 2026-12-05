"use strict";

const { existsSync } = require("node:fs");

const ffmpeg = process.env.HOUSE17_FFMPEG || "/usr/bin/ffmpeg";
if (!existsSync(ffmpeg)) throw new Error("Set HOUSE17_FFMPEG to an installed ffmpeg executable.");
process.env.HOUSE17_WALKTHROUGH = "1";
process.env.HOUSE17_FFMPEG = ffmpeg;
require("../qa/shoot");
