/** Copies Google's body detector (MediaPipe Pose, Apache 2.0) next to the site, so photos never leave the visitor's device. */
import { copyFile, mkdir } from "node:fs/promises";
const from = "node_modules/@mediapipe/pose", to = "public/pose";
await mkdir(to, { recursive: true });
// Renamed to plain extensions, because some hosts refuse or mislabel the original ones.
for (const [a, b] of [["pose.js"], ["pose_solution_packed_assets_loader.js"], ["pose_solution_packed_assets.data", "assets.wasm"], ["pose_solution_simd_wasm_bin.js"], ["pose_solution_simd_wasm_bin.wasm"], ["pose_solution_wasm_bin.js"], ["pose_solution_wasm_bin.wasm"], ["pose_web.binarypb", "graph.wasm"], ["pose_landmark_lite.tflite", "model.wasm"]]) await copyFile(`${from}/${a}`, `${to}/${b ?? a}`);
