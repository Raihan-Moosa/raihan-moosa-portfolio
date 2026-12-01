"""Choose which neurons the website's live network diagram shows, and what each one fires for.

Run after export.py (it rewrites digit-model.js):   python viz.py
Needs model_128_64.npz from train.py and the MNIST digits from `npm install mnist`.
Appends window.DIGIT_MODEL.viz to ../assets/js/digit-model.js (replacing any previous copy).
"""
import json, base64
import numpy as np
SRC = 'node_modules/mnist/src/digits/'
OUT = '../assets/js/digit-model.js'

X, y = [], []
for d in range(10):
    raw = np.array(json.load(open(f'{SRC}{d}.json'))['data'], dtype=np.float32); n = raw.size // 784
    X.append(raw[: n * 784].reshape(n, 784)); y.append(np.full(n, d))
X = np.concatenate(X); y = np.concatenate(y)

m = np.load('model_128_64.npz'); W = [m['W0'], m['W1'], m['W2']]; b = [m['b0'], m['b1'], m['b2']]
def quant(w):  # same int8 scheme as export.py, so the numbers match what runs in the browser
    s = np.abs(w).max(0) / 127.0; s[s == 0] = 1e-8
    return np.round(w / s).astype(np.int8).astype(np.float32) * s
W = [quant(w) for w in W]
h1 = np.maximum(0, X @ W[0] + b[0]); h2 = np.maximum(0, h1 @ W[1] + b[1])

def norm(H):
    p99 = np.percentile(H, 99, axis=0) + 1e-6; a = np.minimum(1, H / p99)
    mu = np.stack([a[y == c].mean(0) for c in range(10)])                 # mean firing per digit
    lit = np.stack([(a[y == c] > 0.5).mean(0) for c in range(10)])         # how often it clearly fires per digit
    return p99, a, mu, lit
p1, a1, mu1, lit1 = norm(h1); p2, a2, mu2, lit2 = norm(h2)
alive1, alive2 = (h1 > 0).mean(0), (h2 > 0).mean(0)

# layer 2: the neuron most specific to each digit (and strong enough to light up), then two for coverage
S2 = []
for c in range(10):
    margin = mu2[c] - np.max(np.delete(mu2, c, 0), 0)
    for j in np.argsort(-(margin + 0.5 * mu2[c])):
        if j not in S2: S2.append(int(j)); break
def fill(S, k, lit, alive, cap, score_extra=lambda j: 0.0):
    cov = lit[:, S].sum(1)
    while len(S) < k:
        best, bj = -1e9, None
        for j in range(lit.shape[1]):
            if j in S or alive[j] < 0.05: continue
            sc = (np.minimum(cap, cov + lit[:, j]) - np.minimum(cap, cov)).sum() - 0.5 * lit[:, j].mean() + score_extra(j)
            if sc > best: best, bj = sc, j
        S.append(int(bj)); cov += lit[:, bj]
    return S
S2 = fill(S2, 12, lit2, alive2, 1.6)

# layer 1: for each digit, the neuron that feeds that digit's layer-2 neuron the most, then fill to 16
S1 = []
for c, j in enumerate(S2[:10]):
    C = (h1[y == c] * W[1][:, j]).mean(0)
    for i in np.argsort(-C):
        if i not in S1: S1.append(int(i)); break
feed = lambda i: 0.6 * sum(max(0.0, float((h1[y == c, i] * W[1][i, j]).mean())) for c, j in enumerate(S2[:10])) / p2[S2[:10]].mean()
S1 = fill(S1, 16, lit1, alive1, 2.6, feed)

def likes(H, j, k=200):  # digits among the 200 drawings that make it fire hardest
    top = np.argsort(-H[:, j])[:k]; share = np.bincount(y[top], minlength=10) / k
    o = np.argsort(-share); return [int(c) for c in o[:3] if share[c] >= 0.2] or [int(o[0])]
def avg_img(H, j, k=60):  # what those drawings look like on average (shown in the tooltip)
    im = X[np.argsort(-H[:, j])[:k]].mean(0); im /= max(im.max(), 1e-6)
    return base64.b64encode(np.round(im * 255).astype(np.uint8).tobytes()).decode()
def order(S, H):  # top-to-bottom by the digit each neuron prefers
    return sorted(S, key=lambda j: (likes(H, j)[0], S.index(j)))
S1, S2 = order(S1, h1), order(S2, h2)

samp = range(0, len(X), 7)  # typical strength of the brightest signal line, used to scale line brightness
scale = [float(np.median([(X[n][:, None] * W[0][:, S1]).max() for n in samp])),
         float(np.median([(h1[n, S1][:, None] * W[1][np.ix_(S1, S2)]).max() for n in samp])),
         float(np.median([(h2[n, S2][:, None] * W[2][S2]).max() for n in samp]))]
viz = {'l1': S1, 'l2': S2, 'p1': [round(float(p1[j]), 4) for j in S1], 'p2': [round(float(p2[j]), 4) for j in S2],
       'k1': [likes(h1, j) for j in S1], 'k2': [likes(h2, j) for j in S2],
       'im1': [avg_img(h1, j) for j in S1], 'im2': [avg_img(h2, j) for j in S2], 'norm': [round(v, 4) for v in scale]}
js = open(OUT).read()
if 'window.DIGIT_MODEL.viz=' in js: js = js[: js.index('window.DIGIT_MODEL.viz=')]
open(OUT, 'w').write(js + 'window.DIGIT_MODEL.viz=' + json.dumps(viz, separators=(',', ':')) + ';\n')
print('layer 1:', S1, '\nlayer 2:', S2)
