import{E as e,Lt as t,Or as n,Pt as r,Qi as i,U as a,Yt as o,_r as s,ar as c,do as l,io as u,j as d,no as f,qt as p,ra as m,ro as h,rr as g,ta as _}from"./three.core-BF58tRDi.js";import{j as v}from"./index-CXjeIiD4.js";var y=.5,b=`#1966f3`,x=`#f7f8fa`,S=`#182036`,C=4,w=1e6,T=new g().fromArray([.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777]),E=new g().fromArray([1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602]),D=`
  uniform mat3 uIn; uniform mat3 uOut; uniform mat3 uInInv; uniform mat3 uOutInv; uniform float uExposure;
  vec3 fit(vec3 v) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081); }
  // The fit's other way: y (0.983729 v² + 0.432951 v + 0.238081) = v² + 0.0245786 v - 0.000090537, its positive root.
  vec3 unfit(vec3 y) {
    y = clamp(y, 0.0, 0.995);
    vec3 a = 0.983729 * y - 1.0, b = 0.4329510 * y - 0.0245786, c = 0.238081 * y + 0.000090537;
    return (-b - sqrt(max(b * b - 4.0 * a * c, 0.0))) / (2.0 * a);
  }
  vec3 oetf(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
  vec3 eotf(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
  /** The scene's light as the screen shows it, and back. */
  vec3 shown(vec3 c) { return oetf(clamp(uOut * fit(uIn * (c * uExposure / 0.6)), 0.0, 1.0)); }
  vec3 light(vec3 d) { return max(uInInv * unfit(uOutInv * eotf(d)), 0.0) * 0.6 / uExposure; }
`;function O(e,t){return new _({vertexShader:`void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, ${C.toFixed(1)}); }`,side:e,transparent:!0,depthWrite:!1,depthTest:!0,depthFunc:6,fog:!1,toneMapped:!1,blending:5,blendEquation:100,blendSrc:200,blendDst:201,blendEquationAlpha:t,blendSrcAlpha:201,blendDstAlpha:201})}function k(e,t){let n=0,r=0,i=e.length/2;for(let t=0;t<e.length;t+=2)n+=e[t],r+=e[t+1];n/=i,r/=i;let a=!1;for(let e=0,i=t.length-2;e<t.length;i=e,e+=2){let o=t[i],s=t[i+1],c=t[e],l=t[e+1];s>r!=l>r&&n<(c-o)*(r-s)/(l-s)+o&&(a=!a)}return a}function A(e,t,n){let r=e.length/2;r>1&&e[0]===e[2*r-2]&&e[1]===e[2*r-1]&&r--;let i=0;for(let t=0,n=r-1;t<r;n=t++)i+=e[2*n]*e[2*t+1]-e[2*t]*e[2*n+1];let a=(i>0?1:-1)*(n?-1:1),o=[];for(let n=0;n<r;n++){let i=(n+r-1)%r,s=(n+1)%r,c=e[2*n],l=e[2*n+1],u=c-e[2*i],d=l-e[2*i+1],p=e[2*s]-c,m=e[2*s+1]-l,h=Math.hypot(u,d)||1,g=Math.hypot(p,m)||1;u/=h,d/=h,p/=g,m/=g;let _=t/(1+Math.max(-.8,u*p+d*m));o.push(new f(c+a*(d+m)*_,l-a*(u+p)*_))}return o}var j=class{stage;buildings;blocks;group=new p;box=new e;copy=null;selected=null;waiting=null;waitTimer=0;back=O(1,100);front=O(0,102);paint;quad;corner=new u;constructor(e,n,r){this.stage=e,this.buildings=n,this.blocks=r,this.group.name=`kortteli-selected-building`;let i=e=>e.clone().invert();this.paint=new _({uniforms:{tCopy:{value:null},uRect:{value:new u},uView:{value:new f(1,1)},uPx:{value:1},uIn:{value:T},uOut:{value:E},uInInv:{value:i(T)},uOutInv:{value:i(E)},uExposure:{value:1},uBlue:{value:M(b)},uLight:{value:M(x)},uNavy:{value:M(S)}},vertexShader:`
        uniform vec4 uRect; uniform vec2 uView;
        void main() { gl_Position = vec4(mix(uRect.xy, uRect.zw, position.xy) / uView * 2.0 - 1.0, 0.0, 1.0); }`,fragmentShader:`
        uniform sampler2D tCopy; uniform vec4 uRect; uniform float uPx;
        uniform vec3 uBlue; uniform vec3 uLight; uniform vec3 uNavy;
        ${D}
        // How much of a pixel is the building: its marks, from none to all of its samples (the scene's own alpha is 1).
        float seen(ivec2 p) {
          if (p.x < int(uRect.x) || p.y < int(uRect.y) || p.x >= int(uRect.z) || p.y >= int(uRect.w)) return 0.0;
          return clamp((texelFetch(tCopy, p, 0).a - 1.0) / ${C.toFixed(1)}, 0.0, 1.0);
        }
        float near(ivec2 p, float r) {
          float m = 0.0, d = r * 0.70711;
          m = max(m, seen(p + ivec2(round(vec2(r, 0.0))))); m = max(m, seen(p - ivec2(round(vec2(r, 0.0)))));
          m = max(m, seen(p + ivec2(round(vec2(0.0, r))))); m = max(m, seen(p - ivec2(round(vec2(0.0, r)))));
          m = max(m, seen(p + ivec2(round(vec2(d, d))))); m = max(m, seen(p - ivec2(round(vec2(d, d)))));
          m = max(m, seen(p + ivec2(round(vec2(d, -d))))); m = max(m, seen(p - ivec2(round(vec2(d, -d)))));
          return m;
        }
        void main() {
          ivec2 p = ivec2(gl_FragCoord.xy);
          vec4 c = texelFetch(tCopy, p, 0);
          float f = seen(p);
          vec3 base = c.rgb;
          if (f < 1.0) {
            // The rim: light up to 2 px from what is seen of the building, then a navy line 1 px wide.
            float lit = max(near(p, uPx), near(p, 2.0 * uPx)), line = near(p, 3.0 * uPx);
            if (f <= 0.0 && lit <= 0.0 && line <= 0.0) discard;
            base = mix(mix(base, light(uNavy), line), light(uLight), lit);
          }
          if (f > 0.0) {
            // The blue, as the screen shows it, as bright as the building is there (SCRATCH/blue-building.mjs).
            vec3 d = shown(c.rgb), blue = uBlue;
            float s = clamp(dot(d, vec3(0.2126, 0.7152, 0.0722)) / dot(blue, vec3(0.2126, 0.7152, 0.0722)), 0.35, 1.9);
            base = mix(base, light(d * 0.2 + min(vec3(1.0), blue * s) * 0.8), f);
          }
          gl_FragColor = vec4(base, 1.0);
        }`,transparent:!0,depthTest:!1,depthWrite:!1,blending:0,fog:!1,toneMapped:!1});let a=new d;a.setAttribute(`position`,new t([0,0,0,1,0,0,1,1,0,0,0,0,1,1,0,0,1,0],3)),this.quad=new c(a,this.paint),this.quad.frustumCulled=!1,this.quad.renderOrder=1000002,this.quad.onBeforeRender=(e,t,n,r,i)=>this.prepare(e,n,i)}select(e){if(e===null?this.selected===null&&this.waiting===null:e===this.selected||e===this.waiting)return;this.stopWaiting(),this.clear();let t=this.buildings;if(e===null)return;let i=t.g[e],a=this.blocks?.layered?this.blocks.shapeOf(e):null;if(!a?.length&&!t.hasShape(e)){this.wait(e);return}let o=a?.length?a:t.parts(e)?.map(e=>({rings:e.slice(2),top:e[1],bot:e[0]}))??[{rings:t.outline(e),top:i+t.h[e],bot:t.m[e]>.5?i+t.m[e]:0}],s=a?.length?o.map(e=>e.top):o.map(({rings:e,top:t,bot:n})=>o.reduce((t,r)=>r.top>t&&Math.abs(r.bot-n)<.5&&r.rings.length&&e.length&&k(r.rings[0],e[0])?r.top:t,t)),l=[];for(let[e,{rings:t,bot:a}]of o.entries()){let o=s[e];if(!t.length||t[0].length<6||!(o>a))continue;let c=o+y,u=a>0?a-y:Math.min(i,o)-6,d=new m(A(t[0],y,!1));for(let e of t.slice(1))e.length>=6&&d.holes.push(new n(A(e,y,!0)));let f=new r(d,{depth:c-u,bevelEnabled:!1});f.rotateX(Math.PI/2),f.translate(0,c,0),l.push(f.deleteAttribute(`uv`).deleteAttribute(`normal`))}if(!l.length)return;let u=l.length===1?l[0]:v(l);if(l.length>1)for(let e of l)e.dispose();if(!u)return;u.computeBoundingBox(),this.box.copy(u.boundingBox);let d=new c(u,this.back),f=new c(u,this.front);d.renderOrder=w,f.renderOrder=1000001,this.group.add(d,f,this.quad),this.stage.scene.add(this.group),this.stage.noAO.push(this.group),this.selected=e}wait(e){this.waiting=e;let t=0;this.waitTimer=window.setInterval(()=>{this.waiting!==e||++t>200?this.stopWaiting():(this.buildings.hasShape(e)||this.blocks?.layered&&this.blocks.shapeOf(e)?.length)&&(this.stopWaiting(),this.select(e))},300)}stopWaiting(){window.clearInterval(this.waitTimer),this.waitTimer=0,this.waiting=null}refresh(){if(this.waiting!==null)return;let e=this.selected;e!==null&&(this.clear(),this.select(e))}clear(){if(this.selected===null)return;this.selected=null,this.stage.scene.remove(this.group);let e=this.stage.noAO.indexOf(this.group);e>=0&&this.stage.noAO.splice(e,1),this.group.children.find(e=>e!==this.quad)?.geometry.dispose(),this.group.clear(),this.copy?.dispose(),this.copy=null}prepare(e,t,n){let r=this.paint.uniforms,i=r.uRect.value;i.set(0,0,0,0);let a=e.getRenderTarget();if(n!==this.paint||!a)return;let c=a.width,u=a.height,d=c/Math.max(1,e.domElement.clientWidth),f=1/0,p=1/0,m=-1/0,h=-1/0,g=this.box,_=this.corner;for(let e=0;e<8;e++){if(_.set(e&1?g.max.x:g.min.x,e&2?g.max.y:g.min.y,e&4?g.max.z:g.min.z,1).applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix),_.w<=.001){f=p=0,m=c,h=u;break}let n=(_.x/_.w+1)/2*c,r=(_.y/_.w+1)/2*u;f=Math.min(f,n),m=Math.max(m,n),p=Math.min(p,r),h=Math.max(h,r)}let v=Math.ceil(4*d)+1;if(f=Math.max(0,Math.floor(f)-v),p=Math.max(0,Math.floor(p)-v),m=Math.min(c,Math.ceil(m)+v),h=Math.min(u,Math.ceil(h)+v),m<=f||h<=p)return;this.copy&&this.copy.width===c&&this.copy.height===u||(this.copy?.dispose(),this.copy=new l(c,u,{type:o,depthBuffer:!1,minFilter:s,magFilter:s,generateMipmaps:!1}),e.initRenderTarget(this.copy),e.setRenderTarget(a));let y=e.properties.get(this.copy).__webglFramebuffer;if(!y)return;let b=e.getContext(),x=b.getParameter(b.DRAW_FRAMEBUFFER_BINDING),S=b.getParameter(b.READ_FRAMEBUFFER_BINDING),C=b.isEnabled(b.SCISSOR_TEST);C&&b.disable(b.SCISSOR_TEST),b.bindFramebuffer(b.READ_FRAMEBUFFER,x),b.bindFramebuffer(b.DRAW_FRAMEBUFFER,y),b.blitFramebuffer(f,p,m,h,f,p,m,h,b.COLOR_BUFFER_BIT,b.NEAREST),b.bindFramebuffer(b.READ_FRAMEBUFFER,S),b.bindFramebuffer(b.DRAW_FRAMEBUFFER,x),C&&b.enable(b.SCISSOR_TEST),i.set(f,p,m,h),r.uView.value.set(c,u),r.uPx.value=d,r.uExposure.value=e.toneMappingExposure,r.tCopy.value=this.copy.texture}dispose(){this.stopWaiting(),this.clear(),this.back.dispose(),this.front.dispose(),this.paint.dispose(),this.quad.geometry.dispose()}};function M(e){let{r:t,g:n,b:r}=new a(e).getRGB({r:0,g:0,b:0},i);return new h(t,n,r)}export{j as BuildingHighlight};