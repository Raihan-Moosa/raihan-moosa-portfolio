"""Train the Lab's digit reader: an MLP (784-H1-H2-10) on 10,000 real MNIST digits.

Data: `npm install mnist` (cazala/mnist bundles 10k MNIST digits as JSON) next to this script.
Usage: python train.py 128 64 40 3e-4 0.05   ->  writes model_128_64.npz and test.npz, then run export.py and viz.py
"""
import json, time, base64, sys
import numpy as np
from scipy import ndimage as ndi
H1, H2, EPOCHS, LAM, SMOOTH = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
SRC = 'node_modules/mnist/src/digits/'
rng = np.random.default_rng(7)
X, y = [], []
for d in range(10):
    raw = np.array(json.load(open(f'{SRC}{d}.json'))['data'], dtype=np.float32); n = raw.size // 784
    X.append(raw[: n * 784].reshape(n, 784)); y.append(np.full(n, d))
X = np.concatenate(X); y = np.concatenate(y)
split = np.random.default_rng(42)
tr, te = [], []
for d in range(10):
    idx = split.permutation(np.where(y == d)[0]); k = int(len(idx) * 0.85); tr += list(idx[:k]); te += list(idx[k:])
Xtr, ytr, Xte, yte = X[tr], y[tr], X[te], y[te]
def recenter(img):
    if img.sum() <= 0: return img
    cy, cx = ndi.center_of_mass(img); return ndi.shift(img, (14 - cy, 14 - cx), order=1, mode='constant')
def elastic(img, alpha=34, sigma=4.5):
    dx = ndi.gaussian_filter(rng.uniform(-1, 1, img.shape), sigma) * alpha
    dy = ndi.gaussian_filter(rng.uniform(-1, 1, img.shape), sigma) * alpha
    yy, xx = np.meshgrid(np.arange(28), np.arange(28), indexing='ij')
    return ndi.map_coordinates(img, [yy + dy, xx + dx], order=1, mode='constant')
def augment(img):
    a = np.deg2rad(rng.uniform(-15, 15)); sc = rng.uniform(0.8, 1.12); sh = rng.uniform(-0.2, 0.2)
    M = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]) @ np.array([[1, sh], [0, 1]]) / sc
    c = np.array([14, 14]); out = ndi.affine_transform(img, M, offset=c - M @ c, order=1, mode='constant')
    if rng.random() < 0.5: out = elastic(out)
    r = rng.random()
    if r < 0.30: out = ndi.grey_dilation(out, size=(2, 2))
    elif r < 0.40: out = ndi.grey_erosion(out, size=(2, 1)) if rng.random() < .5 else ndi.gaussian_filter(out, 0.7)
    return recenter(np.clip(out * rng.uniform(0.85, 1.2), 0, 1))
imgs = Xtr.reshape(-1, 28, 28)
Xte_aug = np.stack([augment(im) for im in Xte.reshape(-1, 28, 28)]).reshape(-1, 784).astype(np.float32)
sizes = [784, H1, H2, 10]
W = [rng.normal(0, np.sqrt(2 / sizes[i]), (sizes[i], sizes[i + 1])).astype(np.float32) for i in range(3)]
b = [np.zeros(sizes[i + 1], np.float32) for i in range(3)]
mW = [np.zeros_like(w) for w in W]; vW = [np.zeros_like(w) for w in W]; mb = [np.zeros_like(x) for x in b]; vb = [np.zeros_like(x) for x in b]
def forward(Xb, W=W, b=b):
    h1 = np.maximum(0, Xb @ W[0] + b[0]); h2 = np.maximum(0, h1 @ W[1] + b[1]); z = h2 @ W[2] + b[2]
    z = z - z.max(1, keepdims=True); p = np.exp(z); p /= p.sum(1, keepdims=True); return h1, h2, p
def acc(Xs, ys, W=W, b=b): return float((forward(Xs, W, b)[2].argmax(1) == ys).mean())
t = 0; BS = 128; t0 = time.time()
for ep in range(EPOCHS):
    XA = np.concatenate([Xtr, np.stack([augment(im) for im in imgs]).reshape(-1, 784), np.stack([augment(im) for im in imgs]).reshape(-1, 784)]).astype(np.float32)
    yA = np.tile(ytr, 3)
    lr = 2e-3 * (0.5 * (1 + np.cos(np.pi * ep / EPOCHS))) + 3e-5
    perm = rng.permutation(len(XA))
    for i in range(0, len(XA), BS):
        bi = perm[i:i + BS]; Xb = XA[bi]; yb = yA[bi]
        h1, h2, p = forward(Xb)
        tgt = np.full_like(p, SMOOTH / 10); tgt[np.arange(len(yb)), yb] += 1 - SMOOTH
        d3 = (p - tgt) / len(yb)
        g3 = h2.T @ d3; gb3 = d3.sum(0); d2 = (d3 @ W[2].T) * (h2 > 0); g2 = h1.T @ d2; gb2 = d2.sum(0)
        d1 = (d2 @ W[1].T) * (h1 > 0); g1 = Xb.T @ d1; gb1 = d1.sum(0)
        t += 1
        for l, (gw, gb) in enumerate([(g1 + LAM * W[0], gb1), (g2 + LAM * W[1], gb2), (g3 + LAM * W[2], gb3)]):
            for P, G, M_, V_ in ((W[l], gw, mW[l], vW[l]), (b[l], gb, mb[l], vb[l])):
                M_ *= 0.9; M_ += 0.1 * G; V_ *= 0.999; V_ += 0.001 * G * G
                P -= lr * (M_ / (1 - 0.9 ** t)) / (np.sqrt(V_ / (1 - 0.999 ** t)) + 1e-8)
    if (ep + 1) % 10 == 0 or ep == EPOCHS - 1:
        print(f'[{H1}-{H2} lam={LAM} ls={SMOOTH}] epoch {ep+1} test {acc(Xte, yte):.4f} test-aug {acc(Xte_aug, yte):.4f} {time.time()-t0:.0f}s', flush=True)
np.savez(f'model_{H1}_{H2}.npz', W0=W[0], W1=W[1], W2=W[2], b0=b[0], b1=b[1], b2=b[2])
np.savez('test.npz', X=Xte, y=yte)
