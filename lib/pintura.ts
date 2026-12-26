// Foto → peça impressa → peça pintada, em um único plano de WebGL puro (sem biblioteca).
// etapa 0..1: a impressão sobe de baixo para cima; etapa 1..2: a tinta entra da esquerda para a direita.
const VERT = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
const FRAG = `precision mediump float;
varying vec2 v; uniform sampler2D foto, cru, cor; uniform float etapa, tempo, sobe; uniform vec2 recorte, desloca;
float s(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(s(i),s(i+vec2(1,0)),f.x), mix(s(i+vec2(0,1)),s(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 uv = vec2(v.x, 1.-v.y) * recorte + desloca;
  float alt = 1. - uv.y;
  vec2 ub = vec2(uv.x, 1. - abs(1. - uv.y - sobe));      // o boneco sobe até a altura das pessoas da foto; o chão que falta embaixo é espelhado
  vec3 c;
  if (etapa <= 1.) {
    // linha de impressão: anda em camadas, com um fio de luz mel
    float p = mix(.04, .92, etapa);
    float linha = p + (n(vec2(uv.x*3., tempo*.25))-.5)*.008;
    float d = alt - linha;
    float perto = exp(-abs(d)*26.) * step(.001, etapa) * step(etapa, .999);
    vec2 u1 = uv; u1.x += sin(alt*240.)*.0045*perto*step(0.,d);      // a foto treme de leve antes de virar camada
    vec3 a = texture2D(foto, u1).rgb, b = texture2D(cru, ub).rgb;
    c = mix(b, a, smoothstep(-.002, .002, d));
    c += vec3(1.,.72,.38) * (exp(-abs(d)*420.)*.85 + perto*.16*step(d,0.)) * step(.001, etapa) * step(etapa,.999);
  } else {
    float e = etapa - 1.;
    // pinceladas largas, de cima para baixo, cada uma da esquerda para a direita
    float y = (min(uv.y + sobe, 1.) - .1) / .84 * 6. + (n(vec2(uv.x*2.6, 4.))-.5)*.55 + (n(vec2(uv.x*34., 9.))-.5)*.12 + (n(vec2(uv.x*130., 2.))-.5)*.06;
    float faixa = floor(y), ent = fract(y);
    float avanco = e * 8.4 - faixa * 1.05;
    float cerdas = n(vec2(uv.y*150., uv.x*5.))*.13 + n(vec2(uv.y*46., uv.x*2.))*.17 + abs(ent-.5)*.12;
    float frente = avanco*.92 - uv.x - cerdas;
    float m = smoothstep(0., .022, frente);
    vec3 a = texture2D(cru, ub).rgb, b = texture2D(cor, ub).rgb;
    float molhado = smoothstep(.16, 0., frente) * m * (1.-step(.999,e));
    c = mix(a, b*(1.+molhado*.16) + vec3(.79,.545,.294)*molhado*.10, m);
  }
  gl_FragColor = vec4(c, 1.);
}`;

export type Pintura = { etapa(v: number): void; medir(): void; desmontar(): void };

export async function criarPintura(canvas: HTMLCanvasElement, fontes: [string, string, string], foco: () => { x: number; y: number; sobe: number }): Promise<Pintura | null> {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const imgs = await Promise.all(fontes.map(async (src) => { const i = new Image(); i.decoding = 'async'; i.src = src; await i.decode(); return 'createImageBitmap' in window ? createImageBitmap(i).catch(() => i) : i; }));
  const respira = (ms = 0) => new Promise((r) => setTimeout(r, ms));      // divide o preparo em pedaços para não travar o toque
  const prog = gl.createProgram()!;
  for (const [t, f] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(t)!; gl.shaderSource(s, f); gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  const par = gl.getExtension('KHR_parallel_shader_compile');      // pergunta só depois de pronto; perguntar antes trava a página
  for (let i = 0; par && i < 60 && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR); i++) await respira(25);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  for (const [i, img] of imgs.entries()) {
    await respira();
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(u(['foto', 'cru', 'cor'][i]), i);
  }
  const uE = u('etapa'), uT = u('tempo'), uR = u('recorte'), uD = u('desloca'), uS = u('sobe'), prop = imgs[0].width / imgs[0].height;
  let e = 0, quadro = 0, fim = false;
  const pinta = () => { quadro = 0; if (fim) return; gl.uniform1f(uE, e); gl.uniform1f(uT, performance.now() / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const pede = () => { if (!quadro && !fim) quadro = requestAnimationFrame(pinta); };
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    // igual a object-fit: cover com object-position
    const q = w / h, f = foco(), rx = q < prop ? q / prop : 1, ry = q < prop ? 1 : prop / q;
    gl.uniform2f(uR, rx, ry); gl.uniform2f(uD, (1 - rx) * f.x, (1 - ry) * f.y); gl.uniform1f(uS, f.sobe); pinta();
  };
  await respira(); medir();
  const ro = new ResizeObserver(medir); ro.observe(canvas);
  return {
    etapa(v) { if (v !== e) { e = v; pede(); } },
    medir,
    desmontar() { fim = true; cancelAnimationFrame(quadro); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
