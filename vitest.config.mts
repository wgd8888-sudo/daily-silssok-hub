import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * vitest 설정.
 *
 * 화면 코드와 같은 `@/...` 경로 별칭을 테스트에서도 그대로 쓰기 위해
 * 저장소 루트를 `@` 로 연결한다. (데이터 JSON 을 읽는 lib/ai.ts 검증용)
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
});
