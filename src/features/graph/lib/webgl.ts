/**
 * 이 브라우저가 그래프를 그릴 수 있는지. sigma 는 WebGL 이 없으면 안내 없이 예외를 던진다 —
 * 전역(WebGLRenderingContext)이 없으면 모듈을 불러오다가, 컨텍스트를 못 만들면 화면에 붙은 뒤에.
 * ⚠️ 그래서 sigma 를 불러오기 전에 물어봐야 한다. 이 파일에서 sigma 를 import 하지 말 것.
 */
export function canUseWebGL(): boolean {
  if (typeof WebGLRenderingContext === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    // 브라우저가 동시에 여는 컨텍스트 수에 상한이 있다 — 확인용은 바로 돌려준다
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
