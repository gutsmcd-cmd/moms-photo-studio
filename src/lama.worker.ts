// LaMa inpainting worker (onnxruntime-web, WASM). Model: Carve/LaMa-ONNX lama_fp32.onnx (Apache-2.0).
import * as ort from 'onnxruntime-web/wasm'

import { ensure as ensureFiles, bytes } from './modelstore'
const MODEL_KEY = 'Carve/LaMa-ONNX/lama_fp32.onnx'
ort.env.wasm.numThreads = 1 // GitHub Pages has no cross-origin isolation

let session: ort.InferenceSession | null = null

// Downloads only this tool's model (verified, resumable) from this site's model store, then works offline.
async function loadModel(): Promise<ArrayBuffer> {
  await ensureFiles((p) => postMessage({ type: 'progress', got: p.got, total: p.total }), [MODEL_KEY])
  return (await bytes(MODEL_KEY)).buffer as ArrayBuffer
}

async function ensure() {
  if (session) return
  const model = await loadModel()
  postMessage({ type: 'loading' })
  session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
}

onmessage = async (e: MessageEvent) => {
  const m = e.data
  try {
    if (m.type !== 'run') return
    await ensure()
    postMessage({ type: 'working' })
    const N = 512 * 512
    const rgba = m.rgba as Uint8ClampedArray, mk = m.mask as Uint8ClampedArray
    const img = new Float32Array(3 * N), mask = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      img[i] = rgba[i * 4] / 255; img[N + i] = rgba[i * 4 + 1] / 255; img[2 * N + i] = rgba[i * 4 + 2] / 255
      mask[i] = mk[i * 4 + 3] > 20 ? 1 : 0
    }
    const out = await session!.run({
      image: new ort.Tensor('float32', img, [1, 3, 512, 512]),
      mask: new ort.Tensor('float32', mask, [1, 1, 512, 512]),
    })
    const o = out.output.data as Float32Array
    const res = new Uint8ClampedArray(N * 4)
    for (let i = 0; i < N; i++) { res[i * 4] = o[i]; res[i * 4 + 1] = o[N + i]; res[i * 4 + 2] = o[2 * N + i]; res[i * 4 + 3] = 255 }
    postMessage({ type: 'done', rgba: res }, { transfer: [res.buffer] })
  } catch (err) {
    postMessage({ type: 'error', msg: String(err) })
  }
}
