"""Quantise the trained model to int8 and write ../assets/js/digit-model.js for the website.
Run viz.py afterwards: it adds the data for the live network diagram.
"""
import json, base64
import numpy as np
m = np.load('model_128_64.npz'); W = [m['W0'], m['W1'], m['W2']]; b = [m['b0'], m['b1'], m['b2']]
T = np.load('test.npz'); Xte, yte = T['X'], T['y']
def forward(Xb, W, b):
    h1 = np.maximum(0, Xb @ W[0] + b[0]); h2 = np.maximum(0, h1 @ W[1] + b[1]); z = h2 @ W[2] + b[2]
    z = z - z.max(1, keepdims=True); p = np.exp(z); p /= p.sum(1, keepdims=True); return h1, h2, p
def quant(w):
    s = np.abs(w).max(0) / 127.0; s[s == 0] = 1e-8
    return np.round(w / s).astype(np.int8), s.astype(np.float32)
Q = [quant(w) for w in W]; Wq = [q.astype(np.float32) * s for q, s in Q]
a32 = float((forward(Xte, W, b)[2].argmax(1) == yte).mean()); a8 = float((forward(Xte, Wq, b)[2].argmax(1) == yte).mean())
print('float32', round(a32, 4), 'int8', round(a8, 4), 'n_test', len(yte))
rng = np.random.default_rng(3); ex = []
for d in range(10):
    ids = rng.permutation(np.where(yte == d)[0])
    good = [i for i in ids if forward(Xte[i:i+1], Wq, b)[2][0, d] > 0.9][:3]
    for i in good: ex.append({'d': d, 'px': base64.b64encode(np.round(Xte[i] * 255).astype(np.uint8).tobytes()).decode()})
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
model = {'arch': [784, 128, 64, 10], 'W': [b64(q) for q, s in Q], 'S': [[round(float(v), 8) for v in s] for q, s in Q],
         'b': [[round(float(v), 6) for v in x] for x in b],
         'meta': {'train': 8495, 'test': int(len(yte)), 'acc': round(a8 * 100, 1), 'params': int(sum(w.size for w in W) + sum(x.size for x in b))},
         'examples': ex}
js = '/* Handwritten-digit MLP 784-128-64-10 trained by Raihan Moosa on real MNIST digits; int8 weights, per-neuron scales. */\nwindow.DIGIT_MODEL=' + json.dumps(model, separators=(',', ':')) + ';\n'
open('../assets/js/digit-model.js', 'w').write(js)
# reference outputs for a JS parity test
np.save('ref_in.npy', Xte[:50]); np.save('ref_out.npy', forward(Xte[:50], Wq, b)[2])
print('examples', len(ex), 'js KB', len(js) // 1024, 'params', model['meta']['params'])
