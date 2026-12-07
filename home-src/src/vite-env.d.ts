/// <reference types="vite/client" />

declare module '*.glsl' {
  const shader: string;
  export default shader;
}

declare module '*.vert' {
  const shader: string;
  export default shader;
}

declare module '*.frag' {
  const shader: string;
  export default shader;
}

declare module '*.vs' {
  const shader: string;
  export default shader;
}

declare module '*.fs' {
  const shader: string;
  export default shader;
}

declare module '*.wgsl' {
  const shader: string;
  export default shader;
}

declare module '*.css' {}

declare module '*.glb' {
  const assetUrl: string;
  export default assetUrl;
}

declare module '*.gltf' {
  const assetUrl: string;
  export default assetUrl;
}
