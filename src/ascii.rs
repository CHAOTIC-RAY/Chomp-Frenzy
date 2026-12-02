//! Dot-matrix / ASCII post-process (WebGL1 / GLES2 safe).

use macroquad::prelude::*;
use macroquad::window::miniquad::{ShaderSource, UniformDesc, UniformType};

const VERT: &str = r#"#version 100
attribute vec3 position;
attribute vec2 texcoord;
attribute vec4 color0;
varying lowp vec2 uv;
varying lowp vec4 color;
uniform mat4 Model;
uniform mat4 Projection;
void main() {
    gl_Position = Projection * Model * vec4(position, 1.0);
    color = color0 / 255.0;
    uv = texcoord;
}
"#;

// Cell grid of glowing dots / glyphs by luminance. Dark gaps, mild bloom, shimmer.
const FRAG: &str = r#"#version 100
precision mediump float;
varying vec2 uv;
varying vec4 color;
uniform sampler2D Texture;
uniform vec4 uCell; // x=cellPx, y=time, z=resX, w=resY

float satBoost(vec3 c) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(l, 1.0, 0.35);
}

void main() {
    float cellPx = max(uCell.x, 4.0);
    float t = uCell.y;
    vec2 res = max(uCell.zw, vec2(1.0));

    vec2 pix = uv * res;
    vec2 cell = floor(pix / cellPx);
    vec2 local = (pix - (cell + 0.5) * cellPx) / cellPx; // -0.5..0.5
    vec2 sampleUv = ((cell + 0.5) * cellPx) / res;
    sampleUv = clamp(sampleUv, vec2(0.001), vec2(0.999));

    vec3 src = texture2D(Texture, sampleUv).rgb;
    // slight neighborhood bloom sample
    vec2 o = cellPx / res;
    vec3 bloom = texture2D(Texture, clamp(sampleUv + vec2(o.x, 0.0), 0.0, 1.0)).rgb
               + texture2D(Texture, clamp(sampleUv - vec2(o.x, 0.0), 0.0, 1.0)).rgb
               + texture2D(Texture, clamp(sampleUv + vec2(0.0, o.y), 0.0, 1.0)).rgb
               + texture2D(Texture, clamp(sampleUv - vec2(0.0, o.y), 0.0, 1.0)).rgb;
    bloom *= 0.12;
    src = src + bloom;

    float lum = dot(src, vec3(0.299, 0.587, 0.114));
    // saturate
    float l0 = lum + 1e-4;
    src = mix(vec3(lum), src * (satBoost(src) / l0), 0.55);
    src = clamp(src * 1.25, 0.0, 1.0);

    // glyph ramp by luminance: empty / tiny dot / colon / plus / filled
    float mask = 0.0;
    float d = length(local);
    if (lum > 0.08) {
        float r = mix(0.10, 0.38, smoothstep(0.08, 0.85, lum));
        mask = 1.0 - smoothstep(r, r + 0.06, d);
        // colon-like for mid values
        if (lum > 0.22 && lum < 0.55) {
            float d1 = length(local - vec2(0.0, 0.22));
            float d2 = length(local + vec2(0.0, 0.22));
            float rr = 0.12;
            mask = max(1.0 - smoothstep(rr, rr + 0.05, d1), 1.0 - smoothstep(rr, rr + 0.05, d2));
        } else if (lum >= 0.55 && lum < 0.78) {
            // plus
            float ax = 1.0 - smoothstep(0.08, 0.14, abs(local.x));
            float ay = 1.0 - smoothstep(0.08, 0.14, abs(local.y));
            float cross = max(ax * (1.0 - smoothstep(0.32, 0.40, abs(local.y))),
                              ay * (1.0 - smoothstep(0.32, 0.40, abs(local.x))));
            mask = max(mask * 0.35, cross);
        }
        // soft glow halo
        float halo = 1.0 - smoothstep(0.42, 0.62, d);
        mask = max(mask, halo * lum * 0.25);
    }

    float shimmer = 0.90 + 0.10 * sin(t * 7.5 + cell.x * 0.73 + cell.y * 1.17);
    vec3 outc = src * mask * shimmer;
    // near-black gaps
    vec3 bg = vec3(0.02, 0.025, 0.035);
    outc = mix(bg, outc, clamp(mask * 1.2, 0.0, 1.0));
    gl_FragColor = vec4(outc, 1.0) * color;
}
"#;

pub struct AsciiFx {
    pub material: Material,
    pub rt: RenderTarget,
    pub rt_w: u32,
    pub rt_h: u32,
}

impl AsciiFx {
    pub fn try_new(w: u32, h: u32) -> Option<Self> {
        let material = load_material(
            ShaderSource::Glsl {
                vertex: VERT,
                fragment: FRAG,
            },
            MaterialParams {
                uniforms: vec![UniformDesc::new("uCell", UniformType::Float4)],
                ..Default::default()
            },
        )
        .ok()?;
        let rt = render_target(w.max(64), h.max(64));
        rt.texture.set_filter(FilterMode::Linear);
        Some(Self {
            material,
            rt,
            rt_w: w.max(64),
            rt_h: h.max(64),
        })
    }

    pub fn ensure_size(&mut self, w: u32, h: u32) {
        let w = w.max(64);
        let h = h.max(64);
        if w == self.rt_w && h == self.rt_h {
            return;
        }
        self.rt = render_target(w, h);
        self.rt.texture.set_filter(FilterMode::Linear);
        self.rt_w = w;
        self.rt_h = h;
    }

    pub fn cell_px(vh: f32) -> f32 {
        (7.0 * (vh / 720.0)).clamp(5.0, 12.0)
    }
}
