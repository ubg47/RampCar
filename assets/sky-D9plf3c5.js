import{Bn as e,Kn as t,_t as n,m as r,mr as i}from"./three.core-D5SRHxNW.js";var a=`
  varying vec3 vDir;
  void main() {
    // The dome is re-centred on the camera every frame, so the local position
    // is already the view direction.
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,o=`
  precision highp float;

  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunDir;
  uniform vec3 uSunColour;
  uniform float uTime;

  varying vec3 vDir;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Deep overhead, pale at the horizon, which is also where the fog sits.
    vec3 col = mix(uHorizon, uZenith, pow(h, 0.62));

    float sun = max(dot(dir, uSunDir), 0.0);
    col += uSunColour * pow(sun, 500.0) * 2.2;          // disc
    col += uSunColour * pow(sun, 12.0) * 0.16;          // tight halo
    col += uSunColour * pow(sun, 3.0) * 0.05;           // broad warmth

    // Clouds live on a plane overhead. Projecting the view direction onto it
    // makes them converge towards the horizon the way real cloud decks do.
    if (dir.y > 0.005) {
      vec2 uv = dir.xz / dir.y * 0.6;
      uv += uTime * vec2(0.0045, 0.0018);

      float base = fbm(uv * 0.9);
      float detail = fbm(uv * 2.6 + base * 0.8);
      float density = base * 0.68 + detail * 0.42;

      float cover = smoothstep(0.46, 0.82, density);
      // Fade out towards the horizon, otherwise the projection smears into an
      // infinitely long streak right where it meets the ground.
      cover *= smoothstep(0.0, 0.30, dir.y);

      // Cheap lighting: thicker parts sit in their own shadow.
      float lit = smoothstep(0.30, 0.95, density);
      vec3 cloud = mix(vec3(0.62, 0.66, 0.74), vec3(1.0, 0.99, 0.96), lit);
      cloud += uSunColour * pow(sun, 6.0) * 0.35 * cover;

      col = mix(col, cloud, cover * 0.95);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;function s({radius:s=1e3,sunDirection:c}={}){let l={uZenith:{value:new r(2846660)},uHorizon:{value:new r(12375784)},uSunDir:{value:(c??new i(.45,.72,.3)).clone().normalize()},uSunColour:{value:new r(16773840)},uTime:{value:0}},u=new n(new t(s,32,20),new e({uniforms:l,vertexShader:a,fragmentShader:o,side:1,depthWrite:!1,fog:!1}));return u.renderOrder=-1,u.frustumCulled=!1,{mesh:u,horizon:l.uHorizon.value,uniforms:l,update(e,t){l.uTime.value=e,u.position.copy(t.position)}}}export{s as t};