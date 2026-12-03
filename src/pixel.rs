//! World post-process: Classic (depth blur + soft bloom) and 16-bit Pixel Art (WebGL1 / GLES2 safe).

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

const FRAG: &str = r#"#version 100
precision mediump float;
varying vec2 uv;
varying vec4 color;
uniform sampler2D Texture;
uniform vec4 uPixel; // x=pixelSize, y=mode(0=classic depth blur, 1=pixel art), z=resX, w=resY

float bayer4(vec2 p) {
    vec2 c = mod(floor(p), 4.0);
    int x = int(c.x);
    int y = int(c.y);
    int idx = y * 4 + x;
    if (idx == 0)  return 0.0 / 16.0;
    if (idx == 1)  return 8.0 / 16.0;
    if (idx == 2)  return 2.0 / 16.0;
    if (idx == 3)  return 10.0 / 16.0;
    if (idx == 4)  return 12.0 / 16.0;
    if (idx == 5)  return 4.0 / 16.0;
    if (idx == 6)  return 14.0 / 16.0;
    if (idx == 7)  return 6.0 / 16.0;
    if (idx == 8)  return 3.0 / 16.0;
    if (idx == 9)  return 11.0 / 16.0;
    if (idx == 10) return 1.0 / 16.0;
    if (idx == 11) return 9.0 / 16.0;
    if (idx == 12) return 15.0 / 16.0;
    if (idx == 13) return 7.0 / 16.0;
    if (idx == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
}

void main() {
    vec2 res = max(uPixel.zw, vec2(1.0));
    float mode = uPixel.y;

    if (mode > 0.5) {
        // 16-bit Pixel Art mode
        float px = max(uPixel.x, 2.0);
        vec2 grid = floor((uv * res) / px);
        vec2 sampleUv = clamp(((grid + 0.5) * px) / res, vec2(0.001), vec2(0.999));
        vec3 c = texture2D(Texture, sampleUv).rgb;
        float lum = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(lum), c, 1.18);
        c = clamp((c - 0.5) * 1.06 + 0.5, 0.0, 1.0);
        float levels = 14.0;
        float d = (bayer4(grid) - 0.5) * (0.75 / levels);
        c = floor(clamp(c + d, 0.0, 1.0) * levels + 0.5) / levels;
        gl_FragColor = vec4(c, 1.0) * color;
    } else {
        // Classic mode: Depth-of-field blur + underwater soft bloom + depth vignette
        vec2 texel = 1.0 / res;
        vec3 center = texture2D(Texture, uv).rgb;
        float edge = length((uv - 0.5) * vec2(1.0, 1.15));
        float blurAmt = smoothstep(0.22, 0.80, edge);
        vec2 r = texel * (1.2 + blurAmt * 3.8);

        vec3 b = (
            texture2D(Texture, clamp(uv + vec2(r.x, 0.0), 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv - vec2(r.x, 0.0), 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv + vec2(0.0, r.y), 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv - vec2(0.0, r.y), 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv + vec2(r.x, r.y) * 0.7, 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv + vec2(-r.x, r.y) * 0.7, 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv + vec2(r.x, -r.y) * 0.7, 0.0, 1.0)).rgb +
            texture2D(Texture, clamp(uv + vec2(-r.x, -r.y) * 0.7, 0.0, 1.0)).rgb
        ) * 0.125;

        // Depth blur blend + soft highlight bloom
        vec3 c = mix(center, b, blurAmt * 0.58);
        vec3 hi = max(b - vec3(0.68), vec3(0.0));
        c += hi * 0.35;

        // Subtle deep-water edge darkening for depth
        float vig = 1.0 - smoothstep(0.45, 0.95, edge) * 0.16;
        c *= vig;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0) * color;
    }
}
"#;

pub struct PixelFx {
    pub material: Material,
    pub rt: RenderTarget,
    pub rt_w: u32,
    pub rt_h: u32,
}

impl PixelFx {
    pub fn try_new(w: u32, h: u32) -> Option<Self> {
        let material = load_material(
            ShaderSource::Glsl {
                vertex: VERT,
                fragment: FRAG,
            },
            MaterialParams {
                uniforms: vec![UniformDesc::new("uPixel", UniformType::Float4)],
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

    pub fn ensure_size(&mut self, w: u32, h: u32, pixel_mode: bool) {
        let w = w.max(64);
        let h = h.max(64);
        let filt = if pixel_mode { FilterMode::Nearest } else { FilterMode::Linear };
        if w != self.rt_w || h != self.rt_h {
            self.rt = render_target(w, h);
            self.rt_w = w;
            self.rt_h = h;
        }
        self.rt.texture.set_filter(filt);
    }

    pub fn pixel_size(vh: f32) -> f32 {
        (2.4 * (vh / 720.0)).clamp(2.0, 3.2)
    }
}
