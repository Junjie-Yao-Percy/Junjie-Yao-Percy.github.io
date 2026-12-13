// A moving light field, not a visualization of experiment data. The three
// posters contain the dense particle geometry; WebGL animates it in one pass.
(() => {
  const hero = document.querySelector('.hero');
  const field = hero.querySelector('.field');
  const image = field.querySelector('img');
  const canvas = field.querySelector('canvas');
  const modes = hero.querySelectorAll('[data-mode]');
  const toggle = hero.querySelector('.run');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches, inView = true, time = 0, frame = 0, last = 0;
  let draw, selected = 0, request = 0;
  const pointer = [0, 0], position = [0, 0];

  function createRenderer(gl) {
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec2 pos;
      varying vec2 uv;
      void main(){ gl_Position=vec4(pos,0.,1.); uv=pos*vec2(.5,-.5)+.5; }
    `);
    attach(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform sampler2D light;
      uniform vec2 cursor;
      uniform float clock;
      void main(){
        vec2 p=uv-.5;
        float radius=length(p);
        float angle=.09*sin(clock*.38)+.14*sin(8.*radius-clock*.52)+cursor.x*.08;
        float sn=sin(angle),cs=cos(angle);
        vec2 q=mat2(cs,-sn,sn,cs)*p;
        q+=vec2(.033*sin(q.y*9.+clock*.45),.036*cos(q.x*8.+clock*.53));
        q+=.011*vec2(cos(q.y*14.-clock*.57),sin(q.x*13.-clock*.45));
        q+=cursor*.019;
        q=mix(q,p,smoothstep(.38,.51,radius));
        vec3 rgb=texture2D(light,.5+q).rgb;
        float pulse=sin(clock*1.2+q.x*12.+q.y*6.);
        float glow=pow(.5+.5*pulse,5.);
        gl_FragColor=vec4(rgb*(.96+.22*glow)+rgb.bgr*glow*.055,1.);
      }
    `);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const vertex = gl.getAttribLocation(program,'pos');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1, 3,-1, -1,3]),gl.STATIC_DRAW);
    gl.vertexAttribPointer(vertex,2,gl.FLOAT,false,0,0);
    gl.enableVertexAttribArray(vertex);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for (const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const clock = gl.getUniformLocation(program,'clock');
    const cursor = gl.getUniformLocation(program,'cursor');
    let current;
    return () => {
      if (image.src !== current && image.complete && image.naturalWidth) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        current = image.src;
      }
      if (!current) return;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(clock,time);
      gl.uniform2fv(cursor,position);
      gl.drawArrays(gl.TRIANGLES,0,3);
      field.classList.add('ready');
    };
  }

  function step(now) {
    if (now - last >= 1000/32) {
      time += Math.min(65, now-last) / 1000;
      last = now;
      for (let i=0;i<2;i++) position[i]+=(pointer[i]-position[i])*.045;
      draw();
    }
    frame = requestAnimationFrame(step);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const active = playing && inView && !document.hidden;
    field.classList.toggle('frozen',!active);
    toggle.classList.toggle('paused',!playing);
    toggle.setAttribute('aria-label',playing ? 'Pause animation' : 'Play animation');
    if (active && draw) frame = requestAnimationFrame(step);
  }
  function init() {
    try {
      const gl = canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
      if (gl) draw = createRenderer(gl);
    } catch { draw = null; }
    field.classList.toggle('fallback', !draw);
    draw?.();
    sync();
  }
  function resize() {
    const scale = Math.min(2,window.devicePixelRatio);
    canvas.width = Math.min(1750, Math.round(field.clientWidth*scale));
    canvas.height = Math.round(canvas.width*.78);
    draw?.();
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); draw=null;field.classList.remove('ready');field.classList.add('fallback');sync();
  });
  canvas.addEventListener('webglcontextrestored',init);
  hero.addEventListener('pointermove', e => {
    if (!playing || e.pointerType!=='mouse') return;
    const r = field.getBoundingClientRect();
    pointer[0]=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));
    pointer[1]=2*(e.clientY-r.top)/r.height-1;
  });
  hero.addEventListener('pointerleave',()=>pointer.fill(0));
  toggle.onclick=()=>{ playing=!playing;sync(); };
  reduced.addEventListener('change',()=>{ playing=!reduced.matches;sync(); });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();}).observe(hero);
  new ResizeObserver(resize).observe(field);
  modes.forEach((button,i)=>button.onclick=async()=>{
    const id=++request;
    if (i===selected) return;
    const next=new Image();next.src=`assets/fields/${i}.webp`;
    try { await next.decode(); } catch { return; }
    if (id!==request) return;
    image.src=next.src;
    selected=i;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    hero.querySelector('.number').textContent=`0${i+1} / 03`;
    if (!reduced.matches) field.animate([{opacity:.35},{opacity:1}],{duration:520,easing:'ease-out'});
  });
  image.onload=()=>draw?.();
  resize();init();
})();
