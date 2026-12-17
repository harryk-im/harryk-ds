import { useEffect } from "react";
import { lockBodyScroll } from "../utils/scrollLock";

/**
 * `isLocked`인 동안 body 스크롤을 잠가요. 언마운트되거나 `false`가 되면 풀어요.
 *
 * 여러 곳에서 동시에 잠가도 안전해요. 잠금 횟수는 {@link lockBodyScroll}이 관리해요.
 *
 * @param isLocked - 스크롤 잠금 여부
 */
export const useScrollLock = (isLocked: boolean) => {
  useEffect(() => {
    if (!isLocked) return;

    return lockBodyScroll();
  }, [isLocked]);
};
