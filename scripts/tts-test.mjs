import { KokoroTTS } from 'kokoro-js';
import { env } from '@huggingface/transformers';

// This sandbox cannot reach huggingface.co. The model files were sourced
// instead from: npm-hosted ONNX weight shards (kokoro-q8-shards, reassembled
// and sha256-verified), npm-hosted voice embeddings (kokoro-local-runtime),
// and the tiny config/tokenizer files fetched out-of-band — all placed here
// in the exact directory layout @huggingface/transformers expects locally.
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = './models';

const model_id = 'onnx-community/Kokoro-82M-v1.0-ONNX';
console.log('Loading Kokoro model from local files (CPU, quantized)...');
const tts = await KokoroTTS.from_pretrained(model_id, {
	dtype: 'q8',
	device: 'cpu',
});

console.log('Generating narration...');
const audio = await tts.generate(
	'Why do we always say we will do it tomorrow, even when we know better?',
	{ voice: 'am_michael' },
);

await audio.save('out/narration-test.wav');
console.log('Saved out/narration-test.wav');
