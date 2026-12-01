// Offline lightmap baker: sun, sky through the windows, small sphere lamps and
// multi-bounce indirect light, written into one RGB irradiance atlas.
//   build: g++ -O3 -ffast-math -march=native -pthread -std=c++17 bake.cpp -o bake
//   usage: bake in.bin out.bin [sunSamples] [hemiSamples]
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <thread>
#include <unordered_map>
#include <vector>

static const float PI = 3.14159265358979f;

struct V3 {
  float x = 0, y = 0, z = 0;
  V3() {}
  V3(float a, float b, float c) : x(a), y(b), z(c) {}
  V3 operator+(const V3& o) const { return {x + o.x, y + o.y, z + o.z}; }
  V3 operator-(const V3& o) const { return {x - o.x, y - o.y, z - o.z}; }
  V3 operator*(float s) const { return {x * s, y * s, z * s}; }
  V3 operator*(const V3& o) const { return {x * o.x, y * o.y, z * o.z}; }
  V3& operator+=(const V3& o) { x += o.x; y += o.y; z += o.z; return *this; }
  float operator[](int i) const { return i == 0 ? x : i == 1 ? y : z; }
};
static inline float dot(const V3& a, const V3& b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V3 cross(const V3& a, const V3& b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline float length(const V3& a) { return std::sqrt(dot(a, a)); }
static inline V3 normalize(const V3& a) { float l = length(a); return l > 1e-20f ? a * (1.0f / l) : V3(0, 1, 0); }
static inline V3 vmin(const V3& a, const V3& b) { return {std::min(a.x, b.x), std::min(a.y, b.y), std::min(a.z, b.z)}; }
static inline V3 vmax(const V3& a, const V3& b) { return {std::max(a.x, b.x), std::max(a.y, b.y), std::max(a.z, b.z)}; }

struct Tri {
  V3 p0, e1, e2, n0, n1, n2, ng, albedo, emissive;
  float uv[6];
  uint32_t flags;
};
struct Light { V3 pos; float radius; V3 color; };
struct Scene {
  std::vector<Tri> tris;
  std::vector<Light> lights;
  V3 sunDir, sunColor, skyZenith, skyHorizon, ground;
  float sunSpread = 0.02f;
  int W = 0, H = 0;
};

enum { RECEIVE = 1, OCCLUDE = 2 };

static void die(const std::string& msg) {
  std::fprintf(stderr, "bake: %s\n", msg.c_str());
  std::exit(1);
}

static Scene load(const char* path) {
  FILE* f = std::fopen(path, "rb");
  if (!f) die(std::string("cannot open ") + path);
  auto u32 = [&]() { uint32_t v; if (std::fread(&v, 4, 1, f) != 1) die("truncated input (u32)"); return v; };
  auto f32 = [&]() { float v; if (std::fread(&v, 4, 1, f) != 1) die("truncated input (f32)"); return v; };
  auto v3 = [&]() { float x = f32(), y = f32(), z = f32(); return V3(x, y, z); };
  if (u32() != 0x4b42434e) die("bad magic");
  if (u32() != 1) die("unsupported version");
  Scene s;
  uint32_t n = u32();
  s.W = (int)u32();
  s.H = (int)u32();
  if (n == 0 || n > 5000000u || s.W < 16 || s.W > 8192 || s.H < 16 || s.H > 8192) die("implausible header");
  s.sunDir = normalize(v3());
  s.sunColor = v3();
  s.sunSpread = f32();
  s.skyZenith = v3();
  s.skyHorizon = v3();
  s.ground = v3();
  uint32_t nl = u32();
  if (nl > 64) die("too many lights");
  for (uint32_t i = 0; i < nl; i++) {
    Light l;
    l.pos = v3();
    l.radius = f32();
    l.color = v3();
    s.lights.push_back(l);
  }
  s.tris.resize(n);
  for (uint32_t i = 0; i < n; i++) {
    Tri& t = s.tris[i];
    V3 a = v3(), b = v3(), c = v3();
    t.p0 = a;
    t.e1 = b - a;
    t.e2 = c - a;
    t.n0 = normalize(v3());
    t.n1 = normalize(v3());
    t.n2 = normalize(v3());
    for (int k = 0; k < 6; k++) t.uv[k] = f32();
    t.albedo = v3();
    t.emissive = v3();
    t.flags = u32();
    t.ng = normalize(cross(t.e1, t.e2));
    // orient the geometric normal like the authored one
    if (dot(t.ng, t.n0 + t.n1 + t.n2) < 0) t.ng = t.ng * -1.0f;
  }
  std::fclose(f);
  return s;
}

// ---------------------------------------------------------------- BVH ----
struct Node { V3 lo, hi; uint32_t first, count; };

struct BVH {
  const std::vector<Tri>& tris;
  std::vector<Node> nodes;
  std::vector<uint32_t> ids;
  std::vector<V3> lo, hi, mid;

  explicit BVH(const std::vector<Tri>& t) : tris(t) {
    for (uint32_t i = 0; i < t.size(); i++) {
      if (!(t[i].flags & OCCLUDE)) continue;
      ids.push_back(i);
    }
    if (ids.empty()) die("scene has no occluders");
    lo.resize(t.size());
    hi.resize(t.size());
    mid.resize(t.size());
    for (uint32_t i : ids) {
      V3 a = t[i].p0, b = a + t[i].e1, c = a + t[i].e2;
      lo[i] = vmin(a, vmin(b, c));
      hi[i] = vmax(a, vmax(b, c));
      mid[i] = (lo[i] + hi[i]) * 0.5f;
    }
    nodes.reserve(ids.size() * 2);
    nodes.push_back(Node());
    build(0, 0, (uint32_t)ids.size(), 0);
  }

  static float area(const V3& l, const V3& h) {
    V3 d = h - l;
    return d.x * d.y + d.y * d.z + d.z * d.x;
  }

  void build(uint32_t node, uint32_t first, uint32_t count, int depth) {
    V3 bl(1e30f, 1e30f, 1e30f), bh(-1e30f, -1e30f, -1e30f), cl = bl, ch = bh;
    for (uint32_t i = first; i < first + count; i++) {
      uint32_t t = ids[i];
      bl = vmin(bl, lo[t]);
      bh = vmax(bh, hi[t]);
      cl = vmin(cl, mid[t]);
      ch = vmax(ch, mid[t]);
    }
    nodes[node].lo = bl;
    nodes[node].hi = bh;
    nodes[node].first = first;
    nodes[node].count = count;
    if (count <= 4 || depth > 48) return;
    const int BINS = 16;
    float bestCost = 1e30f;
    int bestAxis = -1, bestSplit = 0;
    for (int axis = 0; axis < 3; axis++) {
      float a = cl[axis], b = ch[axis];
      if (b - a < 1e-6f) continue;
      V3 binLo[BINS], binHi[BINS];
      int binCount[BINS] = {0};
      for (int k = 0; k < BINS; k++) {
        binLo[k] = V3(1e30f, 1e30f, 1e30f);
        binHi[k] = V3(-1e30f, -1e30f, -1e30f);
      }
      for (uint32_t i = first; i < first + count; i++) {
        uint32_t t = ids[i];
        int k = std::min(BINS - 1, (int)((mid[t][axis] - a) / (b - a) * BINS));
        binCount[k]++;
        binLo[k] = vmin(binLo[k], lo[t]);
        binHi[k] = vmax(binHi[k], hi[t]);
      }
      for (int split = 1; split < BINS; split++) {
        V3 l0(1e30f, 1e30f, 1e30f), h0(-1e30f, -1e30f, -1e30f), l1 = l0, h1 = h0;
        int n0 = 0, n1 = 0;
        for (int k = 0; k < BINS; k++) {
          if (!binCount[k]) continue;
          if (k < split) { n0 += binCount[k]; l0 = vmin(l0, binLo[k]); h0 = vmax(h0, binHi[k]); }
          else { n1 += binCount[k]; l1 = vmin(l1, binLo[k]); h1 = vmax(h1, binHi[k]); }
        }
        if (!n0 || !n1) continue;
        float cost = area(l0, h0) * n0 + area(l1, h1) * n1;
        if (cost < bestCost) { bestCost = cost; bestAxis = axis; bestSplit = split; }
      }
    }
    if (bestAxis < 0) return;
    float a = cl[bestAxis], b = ch[bestAxis];
    auto it = std::partition(ids.begin() + first, ids.begin() + first + count, [&](uint32_t t) {
      return std::min(BINS - 1, (int)((mid[t][bestAxis] - a) / (b - a) * BINS)) < bestSplit;
    });
    uint32_t leftCount = (uint32_t)(it - (ids.begin() + first));
    if (leftCount == 0 || leftCount == count) return;
    uint32_t child = (uint32_t)nodes.size();
    nodes.push_back(Node());
    nodes.push_back(Node());
    nodes[node].first = child;
    nodes[node].count = 0;
    build(child, first, leftCount, depth + 1);
    build(child + 1, first + leftCount, count - leftCount, depth + 1);
  }

  static inline bool slab(const Node& n, const V3& o, const V3& inv, float tmax, float& tnear) {
    float t0 = (n.lo.x - o.x) * inv.x, t1 = (n.hi.x - o.x) * inv.x;
    float a = std::min(t0, t1), b = std::max(t0, t1);
    t0 = (n.lo.y - o.y) * inv.y; t1 = (n.hi.y - o.y) * inv.y;
    a = std::max(a, std::min(t0, t1)); b = std::min(b, std::max(t0, t1));
    t0 = (n.lo.z - o.z) * inv.z; t1 = (n.hi.z - o.z) * inv.z;
    a = std::max(a, std::min(t0, t1)); b = std::min(b, std::max(t0, t1));
    tnear = a;
    return b >= std::max(a, 0.0f) && a < tmax;
  }

  inline bool hitTri(uint32_t id, const V3& o, const V3& d, float tmax, float& t, float& u, float& v) const {
    const Tri& tr = tris[id];
    V3 p = cross(d, tr.e2);
    float det = dot(tr.e1, p);
    if (std::fabs(det) < 1e-12f) return false;
    float inv = 1.0f / det;
    V3 s = o - tr.p0;
    u = dot(s, p) * inv;
    if (u < -1e-5f || u > 1.00001f) return false;
    V3 q = cross(s, tr.e1);
    v = dot(d, q) * inv;
    if (v < -1e-5f || u + v > 1.00001f) return false;
    t = dot(tr.e2, q) * inv;
    return t > 1e-5f && t < tmax;
  }

  bool trace(const V3& o, const V3& d, float tmax, bool anyHit, uint32_t& tri, float& th, float& uh, float& vh) const {
    V3 inv(1.0f / (std::fabs(d.x) > 1e-9f ? d.x : 1e-9f), 1.0f / (std::fabs(d.y) > 1e-9f ? d.y : 1e-9f), 1.0f / (std::fabs(d.z) > 1e-9f ? d.z : 1e-9f));
    uint32_t stack[128];
    int sp = 0;
    stack[sp++] = 0;
    bool found = false;
    float tn;
    while (sp) {
      const Node& n = nodes[stack[--sp]];
      if (!slab(n, o, inv, tmax, tn)) continue;
      if (n.count) {
        for (uint32_t i = n.first; i < n.first + n.count; i++) {
          float t, u, v;
          if (hitTri(ids[i], o, d, tmax, t, u, v)) {
            found = true;
            if (anyHit) return true;
            tmax = t;
            tri = ids[i];
            th = t;
            uh = u;
            vh = v;
          }
        }
      } else {
        float ta, tb;
        bool a = slab(nodes[n.first], o, inv, tmax, ta), b = slab(nodes[n.first + 1], o, inv, tmax, tb);
        if (a && b) {
          if (ta < tb) { stack[sp++] = n.first + 1; stack[sp++] = n.first; }
          else { stack[sp++] = n.first; stack[sp++] = n.first + 1; }
        } else if (a) stack[sp++] = n.first;
        else if (b) stack[sp++] = n.first + 1;
      }
    }
    return found;
  }
};

// ------------------------------------------------------------ texels ----
struct Texel { uint32_t tri; float b1, b2; uint8_t prio; float dist; };

struct Rng {
  uint32_t s;
  explicit Rng(uint32_t seed) : s(seed * 2654435761u + 0x9e3779b9u) { next(); next(); }
  uint32_t next() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; }
  float f() { return (next() >> 8) * (1.0f / 16777216.0f); }
};

/** Barycentrics of (px,py) in the triangle; outside points snap to the nearest edge. */
static float bary2d(const float* uv, int W, int H, float px, float py, float& b1, float& b2) {
  float ax = uv[0] * W, ay = uv[1] * H, bx = uv[2] * W, by = uv[3] * H, cx = uv[4] * W, cy = uv[5] * H;
  float den = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  if (std::fabs(den) > 1e-9f) {
    b1 = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / den;
    b2 = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / den;
    if (b1 >= -1e-5f && b2 >= -1e-5f && b1 + b2 <= 1.00001f) return 0.0f;
  }
  float best = 1e30f;
  auto edge = [&](float x0, float y0, float x1, float y1, int which) {
    float dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
    float t = l2 > 1e-12f ? std::max(0.0f, std::min(1.0f, ((px - x0) * dx + (py - y0) * dy) / l2)) : 0.0f;
    float qx = x0 + dx * t - px, qy = y0 + dy * t - py, d = qx * qx + qy * qy;
    if (d < best) {
      best = d;
      if (which == 0) { b1 = t; b2 = 0; }
      else if (which == 1) { b1 = 1 - t; b2 = t; }
      else { b1 = 0; b2 = 1 - t; }
    }
  };
  edge(ax, ay, bx, by, 0);
  edge(bx, by, cx, cy, 1);
  edge(cx, cy, ax, ay, 2);
  return std::sqrt(best);
}

static std::vector<Texel> rasterize(const Scene& s) {
  std::vector<Texel> grid((size_t)s.W * s.H, Texel{0, 0, 0, 0, 1e9f});
  for (uint32_t i = 0; i < s.tris.size(); i++) {
    const Tri& t = s.tris[i];
    if (!(t.flags & RECEIVE) || t.uv[0] < 0) continue;
    float x0 = 1e9f, y0 = 1e9f, x1 = -1e9f, y1 = -1e9f;
    for (int k = 0; k < 3; k++) {
      x0 = std::min(x0, t.uv[k * 2] * s.W);
      x1 = std::max(x1, t.uv[k * 2] * s.W);
      y0 = std::min(y0, t.uv[k * 2 + 1] * s.H);
      y1 = std::max(y1, t.uv[k * 2 + 1] * s.H);
    }
    for (int y = std::max(0, (int)y0 - 1); y <= std::min(s.H - 1, (int)y1 + 1); y++) {
      for (int x = std::max(0, (int)x0 - 1); x <= std::min(s.W - 1, (int)x1 + 1); x++) {
        float b1, b2;
        float d = bary2d(t.uv, s.W, s.H, x + 0.5f, y + 0.5f, b1, b2);
        uint8_t prio = d <= 0.0f ? 2 : d <= 0.9f ? 1 : 0;
        if (!prio) continue;
        Texel& cell = grid[(size_t)y * s.W + x];
        if (prio > cell.prio || (prio == cell.prio && d < cell.dist)) cell = Texel{i, b1, b2, prio, d};
      }
    }
  }
  return grid;
}

// ----------------------------------------------------------- shading ----
struct Surface { V3 p, n, ng; };

/** Keep sample points a few millimetres inside the triangle: a point lying exactly
 *  on an edge can see "through" the wall that meets it there and leak light. */
static inline void inset(const Tri& t, float& b1, float& b2) {
  const float margin = 0.003f;
  float area2 = length(cross(t.e1, t.e2));
  if (area2 < 1e-12f) return;
  float m0 = margin * length(t.e2 - t.e1) / area2, m1 = margin * length(t.e2) / area2, m2 = margin * length(t.e1) / area2;
  if (m0 + m1 + m2 >= 1.0f) { b1 = b2 = 1.0f / 3; return; }
  float s0 = std::max(0.0f, 1 - b1 - b2 - m0), s1 = std::max(0.0f, b1 - m1), s2 = std::max(0.0f, b2 - m2);
  float total = s0 + s1 + s2, room = 1 - m0 - m1 - m2;
  if (total <= room || total < 1e-9f) { b1 = m1 + s1; b2 = m2 + s2; return; }
  b1 = m1 + s1 * room / total;
  b2 = m2 + s2 * room / total;
}

static inline Surface surfaceAt(const Tri& t, float b1, float b2) {
  inset(t, b1, b2);
  Surface s;
  s.p = t.p0 + t.e1 * b1 + t.e2 * b2;
  s.n = normalize(t.n0 * (1 - b1 - b2) + t.n1 * b1 + t.n2 * b2);
  s.ng = t.ng;
  return s;
}

static inline void basis(const V3& n, V3& t, V3& b) {
  V3 a = std::fabs(n.x) > 0.8f ? V3(0, 1, 0) : V3(1, 0, 0);
  t = normalize(cross(a, n));
  b = cross(n, t);
}

static inline float radicalInverse(uint32_t v) {
  v = (v << 16) | (v >> 16);
  v = ((v & 0x55555555u) << 1) | ((v & 0xAAAAAAAAu) >> 1);
  v = ((v & 0x33333333u) << 2) | ((v & 0xCCCCCCCCu) >> 2);
  v = ((v & 0x0F0F0F0Fu) << 4) | ((v & 0xF0F0F0F0u) >> 4);
  v = ((v & 0x00FF00FFu) << 8) | ((v & 0xFF00FF00u) >> 8);
  return v * 2.3283064365386963e-10f;
}

static V3 sky(const Scene& s, const V3& d) {
  if (d.y < 0) return s.ground;
  float k = std::sqrt(std::min(1.0f, d.y));
  return s.skyHorizon * (1 - k) + s.skyZenith * k;
}

static V3 bilinear(const std::vector<V3>& img, int W, int H, float u, float v) {
  float x = u * W - 0.5f, y = v * H - 0.5f;
  int x0 = (int)std::floor(x), y0 = (int)std::floor(y);
  float fx = x - x0, fy = y - y0;
  auto at = [&](int i, int j) { return img[(size_t)std::max(0, std::min(H - 1, j)) * W + std::max(0, std::min(W - 1, i))]; };
  return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
}

template <typename F>
static void parallelFor(size_t n, F fn) {
  unsigned threads = std::max(1u, std::thread::hardware_concurrency());
  std::atomic<size_t> next{0};
  std::vector<std::thread> pool;
  for (unsigned k = 0; k < threads; k++) {
    pool.emplace_back([&]() {
      for (;;) {
        size_t begin = next.fetch_add(256);
        if (begin >= n) break;
        for (size_t i = begin; i < std::min(n, begin + 256); i++) fn(i);
      }
    });
  }
  for (auto& t : pool) t.join();
}

struct Baker {
  const Scene& s;
  const BVH& bvh;
  std::vector<Texel> grid;
  std::vector<uint32_t> live;   // indices of covered texels
  std::vector<V3> pos, nrm;     // per live texel (centre)
  std::vector<float> spacing;   // world distance between neighbouring texels
  std::vector<uint8_t> valid;   // per live texel

  Baker(const Scene& scene, const BVH& b) : s(scene), bvh(b), grid(rasterize(scene)) {
    for (uint32_t i = 0; i < grid.size(); i++) if (grid[i].prio) live.push_back(i);
    pos.resize(live.size());
    nrm.resize(live.size());
    spacing.resize(live.size());
    valid.assign(live.size(), 1);
    for (size_t i = 0; i < live.size(); i++) {
      const Texel& tx = grid[live[i]];
      const Tri& t = s.tris[tx.tri];
      Surface sf = surfaceAt(t, tx.b1, tx.b2);
      pos[i] = sf.p;
      nrm[i] = sf.n;
      float uvArea = std::fabs((t.uv[2] - t.uv[0]) * (t.uv[5] - t.uv[1]) - (t.uv[4] - t.uv[0]) * (t.uv[3] - t.uv[1])) * 0.5f * s.W * s.H;
      float area = length(cross(t.e1, t.e2)) * 0.5f;
      spacing[i] = std::max(0.002f, std::min(0.05f, std::sqrt(area / std::max(uvArea, 1e-3f))));
    }
  }

  Surface jittered(size_t i, Rng& r) const {
    const Texel& tx = grid[live[i]];
    const Tri& t = s.tris[tx.tri];
    float x = (live[i] % s.W) + r.f(), y = (live[i] / s.W) + r.f(), b1, b2;
    bary2d(t.uv, s.W, s.H, x, y, b1, b2);
    return surfaceAt(t, b1, b2);
  }

  std::vector<V3> direct(int sunSamples, int lampSamples) const {
    std::vector<V3> out(live.size());
    V3 st, sb;
    basis(s.sunDir, st, sb);
    parallelFor(live.size(), [&](size_t i) {
      Rng r((uint32_t)i * 7 + 1);
      V3 sum;
      uint32_t tri; float th, uh, vh;
      float rot = r.f();
      for (int k = 0; k < sunSamples; k++) {
        Surface sf = jittered(i, r);
        float rad = std::sqrt((k + r.f()) / sunSamples) * s.sunSpread;
        float ang = (radicalInverse(k) + rot) * 2 * PI;
        V3 d = normalize(s.sunDir + st * (rad * std::cos(ang)) + sb * (rad * std::sin(ang)));
        float c = dot(sf.n, d);
        if (c <= 0) continue;
        V3 o = sf.p + sf.ng * 0.0012f;
        if (!bvh.trace(o, d, 1e6f, true, tri, th, uh, vh)) sum += s.sunColor * c;
      }
      V3 e = sum * (1.0f / sunSamples);
      for (const Light& l : s.lights) {
        V3 ls;
        // surfaces close to a lamp see it change a lot from one side to the other, so they get
        // more samples; every sample set is stratified over the lamp's sphere and turned a
        // different amount at each texel, which turns what is left into fine grain
        const Surface c0 = jittered(i, r);
        float near = length(l.pos - c0.p);
        int more = std::min(8, std::max(1, (int)std::ceil(l.radius * 3.0f / std::max(near, 0.3f))));
        int n = lampSamples * more;
        float r1 = r.f(), r2 = r.f();
        for (int k = 0; k < n; k++) {
          Surface sf = jittered(i, r);
          float zz = (k + r.f()) / n + r1;
          zz -= std::floor(zz);
          float z = zz * 2 - 1;
          float a = (radicalInverse(k) + r2) * 2 * PI, q = std::sqrt(std::max(0.0f, 1 - z * z));
          V3 target = l.pos + V3(q * std::cos(a), z, q * std::sin(a)) * l.radius;
          V3 o = sf.p + sf.ng * 0.0012f;
          V3 to = target - o;
          float dist = length(to);
          if (dist < 1e-4f) continue;
          V3 d = to * (1.0f / dist);
          float c = dot(sf.n, d);
          if (c <= 0) continue;
          if (!bvh.trace(o, d, dist - 0.002f, true, tri, th, uh, vh)) ls += l.color * (c / std::max(dist * dist, 0.1f));
        }
        e += ls * (1.0f / n);
      }
      out[i] = e;
    });
    return out;
  }

  /** One gathering pass; `source` holds the previous irradiance as a full image. */
  std::vector<V3> gather(const std::vector<V3>& source, int samples, uint32_t seed, bool markInvalid) {
    std::vector<V3> out(live.size());
    parallelFor(live.size(), [&](size_t i) {
      Rng r((uint32_t)i * 13 + seed);
      float r1 = r.f(), r2 = r.f();
      V3 sum;
      int back = 0;
      for (int k = 0; k < samples; k++) {
        Surface sf = jittered(i, r);
        V3 t, b;
        basis(sf.n, t, b);
        float u1 = (k + 0.5f) / samples + r1;
        float u2 = radicalInverse(k) + r2;
        u1 -= std::floor(u1);
        u2 -= std::floor(u2);
        float rad = std::sqrt(u1), phi = 2 * PI * u2;
        V3 d = t * (rad * std::cos(phi)) + b * (rad * std::sin(phi)) + sf.n * std::sqrt(std::max(0.0f, 1 - u1));
        V3 o = sf.p + sf.ng * 0.0012f;
        uint32_t tri; float th, uh, vh;
        if (!bvh.trace(o, d, 1e6f, false, tri, th, uh, vh)) {
          sum += sky(s, d);
          continue;
        }
        const Tri& h = s.tris[tri];
        if (dot(d, h.ng) > 0) {
          back++;
          continue;
        }
        V3 radiance = h.emissive;
        if ((h.flags & RECEIVE) && h.uv[0] >= 0) {
          float w = 1 - uh - vh;
          float u = h.uv[0] * w + h.uv[2] * uh + h.uv[4] * vh;
          float v = h.uv[1] * w + h.uv[3] * uh + h.uv[5] * vh;
          radiance += h.albedo * bilinear(source, s.W, s.H, u, v) * (1.0f / PI);
        }
        sum += radiance;
      }
      out[i] = sum * (PI / samples);
      if (markInvalid) valid[i] = back > samples / 4 ? 0 : 1;
    });
    return out;
  }

  /** Edge-aware blur in world space, so chart boundaries stay invisible. */
  std::vector<V3> denoise(const std::vector<V3>& in, float radiusTexels, float maxRadius = 0.075f) const {
    const float cell = 0.04f;
    auto key = [&](int x, int y, int z) { return ((uint64_t)(x + 1024) << 42) | ((uint64_t)(y + 1024) << 21) | (uint64_t)(z + 1024); };
    std::unordered_map<uint64_t, std::vector<uint32_t>> hash;
    hash.reserve(live.size() / 4 + 16);
    for (uint32_t i = 0; i < live.size(); i++) {
      if (!valid[i]) continue;
      hash[key((int)std::floor(pos[i].x / cell), (int)std::floor(pos[i].y / cell), (int)std::floor(pos[i].z / cell))].push_back(i);
    }
    std::vector<V3> out(live.size());
    parallelFor(live.size(), [&](size_t i) {
      // invalid texels reach further so they can borrow light from outside
      float radius = std::min(maxRadius, spacing[i] * radiusTexels * (valid[i] ? 1.0f : 3.0f));
      float sigma = radius * 0.55f;
      int x0 = (int)std::floor((pos[i].x - radius) / cell), x1 = (int)std::floor((pos[i].x + radius) / cell);
      int y0 = (int)std::floor((pos[i].y - radius) / cell), y1 = (int)std::floor((pos[i].y + radius) / cell);
      int z0 = (int)std::floor((pos[i].z - radius) / cell), z1 = (int)std::floor((pos[i].z + radius) / cell);
      V3 sum;
      float total = 0;
      for (int x = x0; x <= x1; x++) {
        for (int y = y0; y <= y1; y++) {
          for (int z = z0; z <= z1; z++) {
            auto it = hash.find(key(x, y, z));
            if (it == hash.end()) continue;
            for (uint32_t j : it->second) {
              V3 d = pos[j] - pos[i];
              float d2 = dot(d, d);
              if (d2 > radius * radius) continue;
              float nd = dot(nrm[i], nrm[j]);
              if (nd < 0.7f) continue;
              float plane = std::fabs(dot(d, nrm[i]));
              if (plane > 0.004f + spacing[i] * 0.6f) continue;
              float w = std::exp(-d2 / (2 * sigma * sigma)) * nd * nd * nd * nd;
              sum += in[j] * w;
              total += w;
            }
          }
        }
      }
      out[i] = total > 0 ? sum * (1.0f / total) : in[i];
    });
    return out;
  }

  /** Scatter live values into an image and bleed them into the gutters. */
  std::vector<V3> image(const std::vector<V3>& values, int bleed) const {
    std::vector<V3> img((size_t)s.W * s.H);
    std::vector<uint8_t> has((size_t)s.W * s.H, 0);
    for (size_t i = 0; i < live.size(); i++) {
      img[live[i]] = values[i];
      has[live[i]] = 1;
    }
    for (int pass = 0; pass < bleed; pass++) {
      std::vector<uint8_t> next = has;
      for (int y = 0; y < s.H; y++) {
        for (int x = 0; x < s.W; x++) {
          size_t at = (size_t)y * s.W + x;
          if (has[at]) continue;
          V3 sum;
          int n = 0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              int u = x + dx, v = y + dy;
              if (u < 0 || v < 0 || u >= s.W || v >= s.H) continue;
              size_t o = (size_t)v * s.W + u;
              if (!has[o]) continue;
              sum += img[o];
              n++;
            }
          }
          if (n) {
            img[at] = sum * (1.0f / n);
            next[at] = 1;
          }
        }
      }
      has.swap(next);
    }
    return img;
  }
};

int main(int argc, char** argv) {
  if (argc < 3) die("usage: bake in.bin out.bin [sunSamples] [hemiSamples]");
  int sunSamples = argc > 3 ? std::atoi(argv[3]) : 32;
  int hemiSamples = argc > 4 ? std::atoi(argv[4]) : 128;
  if (sunSamples < 1 || hemiSamples < 8) die("sample counts too small");
  Scene s = load(argv[1]);
  BVH bvh(s.tris);
  Baker baker(s, bvh);
  std::fprintf(stderr, "bake: %zu triangles, %zu texels\n", s.tris.size(), baker.live.size());

  std::vector<V3> direct = baker.direct(sunSamples, std::max(6, sunSamples / 3));
  std::vector<V3> total = direct;
  const int bounces = 3;
  for (int pass = 0; pass < bounces; pass++) {
    bool last = pass == bounces - 1;
    std::vector<V3> source = baker.image(total, 4);
    std::vector<V3> indirect = baker.gather(source, last ? hemiSamples : std::max(16, hemiSamples / 3), 101 + pass * 977, pass == 0);
    // indirect light is low-frequency, so it can be smoothed over a wide area; the sparse
    // samples that reach in through small windows would otherwise show as blotches
    indirect = baker.denoise(indirect, 5.0f, 0.22f);
    if (last) indirect = baker.denoise(indirect, 3.0f, 0.14f);
    for (size_t i = 0; i < total.size(); i++) total[i] = direct[i] + indirect[i];
    std::fprintf(stderr, "bake: bounce %d done\n", pass + 1);
  }
  // texels buried inside other geometry take their neighbours' light
  std::vector<V3> repaired = baker.denoise(total, 2.5f);
  size_t buried = 0;
  for (size_t i = 0; i < total.size(); i++) {
    if (!baker.valid[i]) {
      total[i] = repaired[i];
      buried++;
    }
    const Tri& t = s.tris[baker.grid[baker.live[i]].tri];
    total[i] += t.emissive * PI;
  }
  std::fprintf(stderr, "bake: repaired %zu buried texels\n", buried);

  std::vector<V3> img = baker.image(total, 10);
  FILE* f = std::fopen(argv[2], "wb");
  if (!f) die(std::string("cannot write ") + argv[2]);
  uint32_t head[3] = {0x4d4c434e, (uint32_t)s.W, (uint32_t)s.H};
  std::fwrite(head, 4, 3, f);
  std::fwrite(img.data(), sizeof(V3), img.size(), f);
  std::fclose(f);
  return 0;
}
