// Packs pictures into blocks of 4x4 texels that a graphics chip reads as they are, a quarter of the memory: BC7 for computers, ASTC 4x4 for phones. Used by src/veg/squeeze.ts while the game loads.
// After a change here, build src/veg/squeeze.wasm again (clang 18 with wasm-ld; no library is used) and run tests/veg-squeeze.test.ts:
//   clang --target=wasm32 -O2 -fno-strict-aliasing -ffast-math -msimd128 -nostdlib -fno-builtin -Wl,--no-entry -Wl,-s -Wl,-z,stack-size=16384 -o src/veg/squeeze.wasm tools/assets-veg/squeeze.c
// Most blocks: one straight line through red, green, blue and alpha with 16 steps. Where that fits badly, alpha gets steps of its own (the edge of a leaf in front of a flower).
// Formats: BC7, Khronos Data Format Specification, chapter "BPTC" (modes 5 and 6); ASTC, the same book, chapter "ASTC" (one part, colour ends of kind 12, one or two planes of weights).
#include <wasm_simd128.h>
#define BAD 800 /* squared error of a block, all channels, from which the second kind is tried */
#define AGAIN 1 /* how often the ends of a line are moved to where the steps fit best; a second time gains little */
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32; typedef unsigned long long u64; typedef v128_t V;
#define EX(n) __attribute__((export_name(n)))
#define S(x) wasm_f32x4_splat(x)
#define ADD wasm_f32x4_add
#define SUB wasm_f32x4_sub
#define MUL wasm_f32x4_mul
static inline float hsum(V v) { v = ADD(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1)); return wasm_f32x4_extract_lane(v, 0) + wasm_f32x4_extract_lane(v, 1); }
static inline float hmin(V v) { v = wasm_f32x4_pmin(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1)); v = wasm_f32x4_pmin(v, wasm_i32x4_shuffle(v, v, 1, 0, 3, 2)); return wasm_f32x4_extract_lane(v, 0); }
static inline float hmax(V v) { v = wasm_f32x4_pmax(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1)); v = wasm_f32x4_pmax(v, wasm_i32x4_shuffle(v, v, 1, 0, 3, 2)); return wasm_f32x4_extract_lane(v, 0); }
typedef struct { V c[4][4]; } Block; // [channel][row]
static inline void load(const u8 *p, int stride, Block *b) {
  const V m = wasm_i32x4_splat(255);
  for (int y = 0; y < 4; y++) { V v = wasm_v128_load(p + y * stride); b->c[0][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(v, m)); b->c[1][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(wasm_u32x4_shr(v, 8), m)); b->c[2][y] = wasm_f32x4_convert_i32x4(wasm_v128_and(wasm_u32x4_shr(v, 16), m)); b->c[3][y] = wasm_f32x4_convert_i32x4(wasm_u32x4_shr(v, 24)); }
}
/* ends of the line through the colours of the block, along its longest direction */
static inline int line(const Block *b, V *e0, V *e1) {
  float mean[4]; V d[4][4];
  for (int c = 0; c < 4; c++) { mean[c] = hsum(ADD(ADD(b->c[c][0], b->c[c][1]), ADD(b->c[c][2], b->c[c][3]))) * 0.0625f; V m = S(mean[c]); for (int y = 0; y < 4; y++) d[c][y] = SUB(b->c[c][y], m); }
  float k[4][4]; for (int i = 0; i < 4; i++) for (int j = i; j < 4; j++) { V s = MUL(d[i][0], d[j][0]); for (int y = 1; y < 4; y++) s = ADD(s, MUL(d[i][y], d[j][y])); k[i][j] = k[j][i] = hsum(s); }
  int g = 0; for (int i = 1; i < 4; i++) if (k[i][i] > k[g][g]) g = i;
  V M = wasm_f32x4_make(mean[0], mean[1], mean[2], mean[3]); if (k[g][g] < 1e-3f) { *e0 = *e1 = M; return 0; }
  V K[4]; for (int i = 0; i < 4; i++) K[i] = wasm_v128_load(k[i]); V a = K[g];
  for (int it = 0; it < 4; it++) { a = MUL(a, S(1.0f / hmax(wasm_f32x4_abs(a)))); a = ADD(ADD(MUL(K[0], wasm_i32x4_shuffle(a, a, 0, 0, 0, 0)), MUL(K[1], wasm_i32x4_shuffle(a, a, 1, 1, 1, 1))), ADD(MUL(K[2], wasm_i32x4_shuffle(a, a, 2, 2, 2, 2)), MUL(K[3], wasm_i32x4_shuffle(a, a, 3, 3, 3, 3)))); }
  a = MUL(a, S(1.0f / hmax(wasm_f32x4_abs(a)))); a = MUL(a, S(1.0f / __builtin_sqrtf(hsum(MUL(a, a)))));
  V lo = S(1e9f), hi = S(-1e9f), A[4]; for (int c = 0; c < 4; c++) A[c] = S(((float *)&a)[c]);
  for (int y = 0; y < 4; y++) { V t = ADD(ADD(MUL(d[0][y], A[0]), MUL(d[1][y], A[1])), ADD(MUL(d[2][y], A[2]), MUL(d[3][y], A[3]))); lo = wasm_f32x4_pmin(lo, t); hi = wasm_f32x4_pmax(hi, t); }
  *e0 = ADD(M, MUL(a, S(hmin(lo)))); *e1 = ADD(M, MUL(a, S(hmax(hi)))); return 1;
}
static inline V clampf(V v) { return wasm_f32x4_pmin(wasm_f32x4_pmax(v, S(0)), S(255)); }
/* index 0..n of every texel on the line v0..v1, one byte each; returns the squared error */
static inline V indices(const Block *b, V v0, V v1, float n, float *err) {
  V d = SUB(v1, v0); float dd = hsum(MUL(d, d)); V D[4], O[4], id[4], E = S(0); float *dv = (float *)&d, *o = (float *)&v0; float r = dd > 0 ? n / dd : 0;
  for (int c = 0; c < 4; c++) { D[c] = S(dv[c]); O[c] = S(o[c]); }
  for (int y = 0; y < 4; y++) {
    V q[4]; for (int c = 0; c < 4; c++) q[c] = SUB(b->c[c][y], O[c]);
    V t = MUL(ADD(ADD(MUL(q[0], D[0]), MUL(q[1], D[1])), ADD(MUL(q[2], D[2]), MUL(q[3], D[3]))), S(r)); t = wasm_f32x4_nearest(wasm_f32x4_pmin(wasm_f32x4_pmax(t, S(0)), S(n))); id[y] = wasm_i32x4_trunc_sat_f32x4(t);
    if (err) { V w = MUL(t, S(1 / n)); for (int c = 0; c < 4; c++) { V z = SUB(q[c], MUL(D[c], w)); E = ADD(E, MUL(z, z)); } }
  }
  if (err) *err = hsum(E); return wasm_u8x16_narrow_i16x8(wasm_i16x8_narrow_i32x4(id[0], id[1]), wasm_i16x8_narrow_i32x4(id[2], id[3]));
}
/* best ends for given indices (least squares) */
static inline int refine(const Block *b, V idx, float n, V *e0, V *e1) {
  V lo = wasm_u16x8_extend_low_u8x16(idx), hi = wasm_u16x8_extend_high_u8x16(idx), k = S(1 / n), w[4] = { MUL(wasm_f32x4_convert_i32x4(wasm_u32x4_extend_low_u16x8(lo)), k), MUL(wasm_f32x4_convert_i32x4(wasm_u32x4_extend_high_u16x8(lo)), k), MUL(wasm_f32x4_convert_i32x4(wasm_u32x4_extend_low_u16x8(hi)), k), MUL(wasm_f32x4_convert_i32x4(wasm_u32x4_extend_high_u16x8(hi)), k) };
  V a = S(0), c = S(0), m = S(0); for (int y = 0; y < 4; y++) { V u = SUB(S(1), w[y]); a = ADD(a, MUL(u, u)); m = ADD(m, MUL(u, w[y])); c = ADD(c, MUL(w[y], w[y])); }
  float A = hsum(a), B = hsum(m), C = hsum(c), det = A * C - B * B; if (det < 1e-4f) return 0; det = 1 / det; float x[4], z[4];
  for (int ch = 0; ch < 4; ch++) { V p = S(0), q = S(0); for (int y = 0; y < 4; y++) { V r = MUL(b->c[ch][y], w[y]); q = ADD(q, r); p = ADD(p, SUB(b->c[ch][y], r)); } float P = hsum(p), Q = hsum(q); x[ch] = (P * C - Q * B) * det; z[ch] = (Q * A - P * B) * det; }
  *e0 = clampf(wasm_v128_load(x)); *e1 = clampf(wasm_v128_load(z)); return 1;
}
/* The second kind of block: one channel has steps of its own (4), the other three share theirs (4). For leaves and flowers that end inside the block, and for four unrelated numbers. */
typedef struct { V a0, a1, b0, b1, ia, ib; float err; } Two;
static inline int worst(const Block *b, V v0, V v1, V id, float n) { // the channel that the single line meets worst
  V D = SUB(v1, v0), w[4]; float *d = (float *)&D, *o = (float *)&v0, top = -1; int at = 3; V lo = wasm_u16x8_extend_low_u8x16(id), hi = wasm_u16x8_extend_high_u8x16(id); w[0] = wasm_u32x4_extend_low_u16x8(lo); w[1] = wasm_u32x4_extend_high_u16x8(lo); w[2] = wasm_u32x4_extend_low_u16x8(hi); w[3] = wasm_u32x4_extend_high_u16x8(hi);
  for (int c = 0; c < 4; c++) { V E = S(0); for (int y = 0; y < 4; y++) { V z = SUB(b->c[c][y], ADD(S(o[c]), MUL(wasm_f32x4_convert_i32x4(w[y]), S(d[c] / n)))); E = ADD(E, MUL(z, z)); } float e = hsum(E); if (e > top) { top = e; at = c; } } return at;
}
static inline void split(const Block *b, int ch, Block *q, Block *r) { for (int c = 0; c < 4; c++) for (int y = 0; y < 4; y++) { q->c[c][y] = c == ch ? S(0) : b->c[c][y]; r->c[c][y] = c ? S(0) : b->c[ch][y]; } }
static inline void two(const Block *b, int ch, Two *t) { // ends not rounded yet
  Block q, r; split(b, ch, &q, &r);
  V x, z; line(&q, &t->a0, &t->a1); t->a0 = clampf(t->a0); t->a1 = clampf(t->a1); for (int k = 0; k < 2; k++) { t->ia = indices(&q, t->a0, t->a1, 3, 0); if (!refine(&q, t->ia, 3, &x, &z)) break; t->a0 = x; t->a1 = z; }
  line(&r, &t->b0, &t->b1); if (((float *)&t->b0)[0] > ((float *)&t->b1)[0]) { V s = t->b0; t->b0 = t->b1; t->b1 = s; } for (int k = 0; k < 2; k++) { t->ib = indices(&r, t->b0, t->b1, 3, 0); if (!refine(&r, t->ib, 3, &x, &z)) break; t->b0 = x; t->b1 = z; }
}
static inline void steps(const Block *b, int ch, Two *t) { // for the rounded ends
  Block q, r; float e, f; split(b, ch, &q, &r); t->ia = indices(&q, t->a0, t->a1, 3, &e); t->ib = indices(&r, t->b0, t->b1, 3, &f); t->err = e + f;
}
// ---- BC7, mode 6: one line of 16 steps through red, green, blue and alpha
static inline V pbit(V e, V *q, int *p) { // 7 bits a channel and one shared lowest bit
  V h = S(0.5f), q0 = wasm_f32x4_pmin(wasm_f32x4_nearest(MUL(e, h)), S(127)), q1 = wasm_f32x4_pmax(wasm_f32x4_pmin(wasm_f32x4_nearest(MUL(SUB(e, S(1)), h)), S(127)), S(0)), v0 = ADD(q0, q0), v1 = ADD(ADD(q1, q1), S(1)), d0 = SUB(v0, e), d1 = SUB(v1, e);
  if (hsum(MUL(d1, d1)) < hsum(MUL(d0, d0))) { *q = q1; *p = 1; return v1; } *q = q0; *p = 0; return v0;
}
static inline u32 crumbs(V id) { V v = wasm_v128_or(id, wasm_u16x8_shr(id, 6)); v = wasm_v128_or(v, wasm_u32x4_shr(v, 12)); u32 a[4]; wasm_v128_store(a, wasm_v128_and(v, wasm_i32x4_splat(255))); return a[0] | a[1] << 8 | a[2] << 16 | a[3] << 24; } // 16 numbers of two bits
static void bc7(const Block *b, u64 *out, int srgb) {
  V e0, e1, q0, q1, v0, v1; int p0, p1; line(b, &e0, &e1); e0 = clampf(e0); e1 = clampf(e1); v0 = pbit(e0, &q0, &p0); v1 = pbit(e1, &q1, &p1); float err, er2; V id = indices(b, v0, v1, 15, &err);
  for (int k = 0; k < AGAIN && err > 16; k++) { V f0, f1, r0, r1, w0, w1; int s0, s1; if (!refine(b, id, 15, &f0, &f1)) break; w0 = pbit(f0, &r0, &s0); w1 = pbit(f1, &r1, &s1); V i2 = indices(b, w0, w1, 15, &er2); if (er2 >= err) break; err = er2; id = i2; v0 = w0; v1 = w1; q0 = r0; q1 = r1; p0 = s0; p1 = s1; }
  if (err > BAD) { // mode 5
    int ch = srgb ? 3 : worst(b, v0, v1, id, 15); Two t; two(b, ch, &t); V k = S(127.0f / 255), a0 = wasm_f32x4_nearest(MUL(t.a0, k)), a1 = wasm_f32x4_nearest(MUL(t.a1, k)); V i0 = wasm_i32x4_trunc_sat_f32x4(a0), i1 = wasm_i32x4_trunc_sat_f32x4(a1); u32 b0 = (u32)(wasm_f32x4_extract_lane(t.b0, 0) + 0.5f), b1 = (u32)(wasm_f32x4_extract_lane(t.b1, 0) + 0.5f);
    t.a0 = wasm_f32x4_convert_i32x4(wasm_v128_or(wasm_i32x4_shl(i0, 1), wasm_u32x4_shr(i0, 6))); t.a1 = wasm_f32x4_convert_i32x4(wasm_v128_or(wasm_i32x4_shl(i1, 1), wasm_u32x4_shr(i1, 6))); t.b0 = wasm_f32x4_make(b0, 0, 0, 0); t.b1 = wasm_f32x4_make(b1, 0, 0, 0); steps(b, ch, &t);
    if (t.err < err) {
      u32 ca = crumbs(t.ia), cb = crumbs(t.ib); if (ca & 2) { V s = i0; i0 = i1; i1 = s; ca = ~ca; } if (cb & 2) { u32 s = b0; b0 = b1; b1 = s; cb = ~cb; }
      u32 z[4]; wasm_v128_store(z, wasm_v128_or(i0, wasm_i32x4_shl(i1, 7))); if (ch < 3) z[ch] = z[3]; // the block's own alpha travels in place of the channel that stands alone
      out[0] = 32ull | (u64)((ch + 1) & 3) << 6 | (u64)z[0] << 8 | (u64)z[1] << 22 | (u64)z[2] << 36 | (u64)b0 << 50 | (u64)b1 << 58; out[1] = b1 >> 6 | (u64)(ca >> 1 & ~1u | ca & 1) << 2 | (u64)(cb >> 1 & ~1u | cb & 1) << 33; return; } }
  if (wasm_u8x16_extract_lane(id, 0) & 8) { V t = q0; q0 = q1; q1 = t; int s = p0; p0 = p1; p1 = s; id = wasm_i8x16_sub(wasm_i8x16_splat(15), id); }
  V i0 = wasm_i32x4_trunc_sat_f32x4(q0), i1 = wasm_i32x4_trunc_sat_f32x4(q1), z = wasm_v128_or(i0, wasm_i32x4_shl(i1, 7)); // 14 bits a channel
  out[0] = 64ull | (u64)(u32)wasm_i32x4_extract_lane(z, 0) << 7 | (u64)(u32)wasm_i32x4_extract_lane(z, 1) << 21 | (u64)(u32)wasm_i32x4_extract_lane(z, 2) << 35 | (u64)(u32)wasm_i32x4_extract_lane(z, 3) << 49 | (u64)p0 << 63;
  V n = wasm_v128_or(id, wasm_u16x8_shr(id, 4)); n = wasm_i8x16_shuffle(n, n, 0, 2, 4, 6, 8, 10, 12, 14, 0, 2, 4, 6, 8, 10, 12, 14); u64 w = wasm_i64x2_extract_lane(n, 0); out[1] = (w & ~15ull) | (w & 15) << 1 | p1;
}
// ---- ASTC 4x4: the same line, with 16 steps between ends of 48 levels or 8 steps between ends of 192 levels
static u8 near48[256][2], near192[256][2], trits[243]; // [code, value]
static int unq(int bits, int code, int trit) { // colour value of a trit and `bits` bits (ASTC specification, colour unquantization)
  int A = code & 1 ? 511 : 0, h = code >> 1, B, C; if (bits == 4) { B = h << 6 | h; C = 22; } else { B = h << 4 | h >> 4; C = 5; } int T = trit * C + B; T ^= A; return (A & 128) | T >> 2;
}
static void tables(void) {
  for (int s = 0; s < 2; s++) { int bits = s ? 6 : 4; u8 (*t)[2] = s ? near192 : near48; for (int v = 0; v < 256; v++) { int best = 999; for (int tr = 0; tr < 3; tr++) for (int c = 0; c < 1 << bits; c++) { int u = unq(bits, c, tr), d = u > v ? u - v : v - u; if (d < best) { best = d; t[v][0] = tr << bits | c; t[v][1] = u; } } } }
  for (int T = 255; T >= 0; T--) { // five trits in eight bits
    int C, t0, t1, t2, t3, t4; if ((T >> 2 & 7) == 7) { C = (T >> 5 & 7) << 2 | (T & 3); t4 = t3 = 2; } else { C = T & 31; if ((T >> 5 & 3) == 3) { t4 = 2; t3 = T >> 7 & 1; } else { t4 = T >> 7 & 1; t3 = T >> 5 & 3; } }
    if ((C & 3) == 3) { t2 = 2; t1 = C >> 4 & 1; t0 = (C >> 3 & 1) << 1 | ((C >> 2 & 1) & ~(C >> 3 & 1)); } else if ((C >> 2 & 3) == 3) { t2 = 2; t1 = 2; t0 = C & 3; } else { t2 = C >> 4 & 1; t1 = C >> 2 & 3; t0 = (C >> 1 & 1) << 1 | ((C & 1) & ~(C >> 1 & 1)); }
    trits[t0 + 3 * t1 + 9 * t2 + 27 * t3 + 81 * t4] = T; }
}
static inline V ends(V e, u8 (*t)[2], u8 *code) { V i = wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(e)); u32 *v = (u32 *)&i; float o[4]; for (int c = 0; c < 4; c++) { code[c] = t[v[c]][0]; o[c] = t[v[c]][1]; } return wasm_v128_load(o); }
static inline u64 rev(u64 x) { V v = wasm_i64x2_splat(x), m = wasm_i8x16_splat(15); v = wasm_i8x16_shuffle(v, v, 7, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0); const V t = wasm_i8x16_const(0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15); return wasm_i64x2_extract_lane(wasm_v128_or(wasm_i8x16_shl(wasm_i8x16_swizzle(t, wasm_v128_and(v, m)), 4), wasm_i8x16_swizzle(t, wasm_u8x16_shr(v, 4))), 0); }
static inline void put(u64 *o, int *at, u32 v, int n) { int a = *at; *at = a + n; if (a > 63) o[1] |= (u64)v << (a - 64); else { o[0] |= (u64)v << a; if (a + n > 64) o[1] |= (u64)v >> (64 - a); } }
static void astc(const Block *b, u64 *out, int srgb) {
  V e0, e1; line(b, &e0, &e1); e0 = clampf(e0); e1 = clampf(e1); V d = SUB(e1, e0); int many = hsum(MUL(d, d)) > 400; float n = many ? 15 : 7; u8 (*t)[2] = many ? near48 : near192; int bits = many ? 4 : 6;
  u8 c0[4], c1[4]; V v0 = ends(e0, t, c0), v1 = ends(e1, t, c1); float err, er2; V id = indices(b, v0, v1, n, &err);
  for (int k = 0; k < AGAIN && err > 16; k++) { V f0, f1, w0, w1; u8 d0[4], d1[4]; if (!refine(b, id, n, &f0, &f1)) break; w0 = ends(f0, t, d0); w1 = ends(f1, t, d1); V i2 = indices(b, w0, w1, n, &er2); if (er2 >= err) break; err = er2; id = i2; v0 = w0; v1 = w1; *(u32 *)c0 = *(u32 *)d0; *(u32 *)c1 = *(u32 *)d1; }
  int ch = -1; if (err > BAD) {
    int c = srgb ? 3 : worst(b, v0, v1, id, n); Two q; two(b, c, &q); u8 d0[4], d1[4], f0[4], f1[4]; q.a0 = ends(q.a0, near48, d0); q.a1 = ends(q.a1, near48, d1); V g0 = ends(q.b0, near48, f0), g1 = ends(q.b1, near48, f1); V one = wasm_i32x4_make(-1, 0, 0, 0); q.b0 = wasm_v128_and(g0, one); q.b1 = wasm_v128_and(g1, one); steps(b, c, &q);
    if (q.err < err) { // both parts run from dark to bright, each for itself
      float *a = (float *)&q.a0, *z = (float *)&q.a1; ((float *)&q.a0)[c] = ((float *)&q.a1)[c] = 0; if (z[0] + z[1] + z[2] < a[0] + a[1] + a[2]) { u32 s = *(u32 *)d0; *(u32 *)d0 = *(u32 *)d1; *(u32 *)d1 = s; q.ia = wasm_i8x16_sub(wasm_i8x16_splat(3), q.ia); } if (((float *)&q.b1)[0] < ((float *)&q.b0)[0]) { u8 s = f0[0]; f0[0] = f1[0]; f1[0] = s; q.ib = wasm_i8x16_sub(wasm_i8x16_splat(3), q.ib); }
      d0[c] = f0[0]; d1[c] = f1[0]; *(u32 *)c0 = *(u32 *)d0; *(u32 *)c1 = *(u32 *)d1; id = wasm_v128_or(q.ia, wasm_i8x16_shl(q.ib, 2)); ch = c; many = 1; bits = 4; } }
  float *a = (float *)&v0, *z = (float *)&v1; if (ch < 0 && z[0] + z[1] + z[2] < a[0] + a[1] + a[2]) { u32 s = *(u32 *)c0; *(u32 *)c0 = *(u32 *)c1; *(u32 *)c1 = s; id = wasm_i8x16_sub(wasm_i8x16_splat(many ? 15 : 7), id); } // the second end must be the brighter one
  u8 v[10] = { c0[0], c1[0], c0[1], c1[1], c0[2], c1[2], c0[3], c1[3], 0, 0 }; u64 o[2] = { (ch >= 0 ? 0x442 | (u64)ch << 62 : many ? 0x242 : 0x53) | 12 << 13, 0 }; int at = 17, m = (1 << bits) - 1;
  for (int g = 0; g < 2; g++) { u8 *q = v + g * 5; int T = trits[(q[0] >> bits) + 3 * (q[1] >> bits) + 9 * (q[2] >> bits) + 27 * (q[3] >> bits) + 81 * (q[4] >> bits)]; static const u8 tb[5] = { 2, 2, 1, 2, 1 }, from[5] = { 0, 2, 4, 5, 7 }; for (int i = 0; i < (g ? 3 : 5); i++) { put(o, &at, q[i] & m, bits); put(o, &at, T >> from[i] & ((1 << tb[i]) - 1), tb[i]); } }
  u64 w = 0; u8 *i8 = (u8 *)&id; if (many) { V k = wasm_v128_or(id, wasm_u16x8_shr(id, 4)); k = wasm_i8x16_shuffle(k, k, 0, 2, 4, 6, 8, 10, 12, 14, 0, 2, 4, 6, 8, 10, 12, 14); w = wasm_i64x2_extract_lane(k, 0); } else for (int i = 0; i < 16; i++) w |= (u64)i8[i] << i * 3;
  out[0] = o[0]; out[1] = o[1] | rev(w);
}
// ---- one picture and all its smaller ones
static u16 lin[256]; static u8 back[16385]; extern u8 __heap_base;
EX("lin") u16 *linAt(void) { return lin; }
EX("heap") u8 *heap(void) { return (u8 *)(((u32)&__heap_base + 15) & ~15u); }
EX("start") void start(void) { tables(); for (int v = 0, i = 0; i <= 16384; i++) { while (v < 255 && i * 4 > (lin[v] + lin[v + 1]) / 2) v++; back[i] = v; } }
static void half(u8 *p, int w, int h, int srgb) { // in place: every write lies before what is still to be read
  int W = w > 1 ? w >> 1 : 1, H = h > 1 ? h >> 1 : 1, dx = w > 1 ? 4 : 0, dy = h > 1 ? w * 4 : 0; u8 *o = p;
  for (int y = 0; y < H; y++) { const u8 *q = p + y * 2 * w * 4; for (int x = 0; x < W; x++, q += 8, o += 4) { const u8 *r = q + dy; if (srgb) for (int c = 0; c < 3; c++) o[c] = back[(lin[q[c]] + lin[q[c + dx]] + lin[r[c]] + lin[r[c + dx]] + 8) >> 4]; else for (int c = 0; c < 3; c++) o[c] = (q[c] + q[c + dx] + r[c] + r[c + dx] + 2) >> 2; o[3] = (q[3] + q[3 + dx] + r[3] + r[3 + dx] + 2) >> 2; } }
}
EX("squeeze") u8 *squeeze(u8 *p, int w, int h, u8 *out, int kind, int srgb) {
  for (;;) {
    for (int y = 0; y < h; y += 4) for (int x = 0; x < w; x += 4) {
      Block b; if (w - x >= 4 && h - y >= 4) load(p + (y * w + x) * 4, w * 4, &b); else { u32 t[16]; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) t[j * 4 + i] = ((u32 *)p)[(y + j < h ? y + j : h - 1) * w + (x + i < w ? x + i : w - 1)]; load((u8 *)t, 16, &b); }
      if (kind) astc(&b, (u64 *)out, srgb); else bc7(&b, (u64 *)out, srgb); out += 16; }
    if (w == 1 && h == 1) return out; half(p, w, h, srgb); w = w > 1 ? w >> 1 : 1; h = h > 1 ? h >> 1 : 1;
  }
}
