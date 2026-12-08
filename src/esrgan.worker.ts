// Real-ESRGAN realesr-general-x4v3 (SRVGGNetCompact, BSD-3-Clause) via onnxruntime-web WASM, tiled.
import * as ort from 'onnxruntime-web/wasm'

import { ensure as ensureFiles, bytes } from './modelstore'
const MODEL_KEY = 'CoderViking/realesr-general-x4v3-onnx/realesr-general-x4v3.onnx'
ort.env.wasm.numThreads = 1 // GitHub Pages has no cross-origin isolation
let session: ort.InferenceSession | null = null

// Downloads only this tool's model (verified, resumable) from this site's model store, then works offline.
async function loadModel(): Promise<ArrayBuffer> {
  await ensureFiles((p) => postMessage({ type: 'progress', got: p.got, total: p.total }), [MODEL_KEY])
  return (await bytes(MODEL_KEY)).buffer as ArrayBuffer
}

// Input: one tile (RGBA, w×h). Output: 4x tile RGBA.
onmessage = async (e: MessageEvent) => {
  const m = e.data
  try {
    if (!session) {
      const model = await loadModel(); postMessage({ type: 'loading' })
      session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
    }
    const { rgba, w, h } = m as { rgba: Uint8ClampedArray; w: number; h: number }
    const N = w * h; const x = new Float32Array(3 * N)
    for (let i = 0; i < N; i++) { x[i] = rgba[i * 4] / 255; x[N + i] = rgba[i * 4 + 1] / 255; x[2 * N + i] = rgba[i * 4 + 2] / 255 }
    const out = await session.run({ input: new ort.Tensor('float32', x, [1, 3, h, w]) })
    const y = (out.output ?? Object.values(out)[0]).data as Float32Array
    const M = N * 16; const res = new Uint8ClampedArray(M * 4)
    for (let i = 0; i < M; i++) { res[i * 4] = y[i] * 255; res[i * 4 + 1] = y[M + i] * 255; res[i * 4 + 2] = y[2 * M + i] * 255; res[i * 4 + 3] = 255 }
    postMessage({ type: 'done', rgba: res }, { transfer: [res.buffer] })
  } catch (err) { postMessage({ type: 'error', msg: String(err) }) }
}
