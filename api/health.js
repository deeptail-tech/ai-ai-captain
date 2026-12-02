import { send, cors } from '../lib/http.js';
import { hasKey, MODEL } from '../lib/anthropic.js';

export default function handler(req, res) {
  cors(res);
  send(res, 200, { live: hasKey(), model: hasKey() ? MODEL : null });
}
