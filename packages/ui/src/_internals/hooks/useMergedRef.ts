import { type Ref, useCallback } from "react";

const assignRef = <T>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref) {
    (ref as { current: T | null }).current = node;
  }
};

/**
 * 사용자에게 받은 ref와 내부에서 쓰는 ref를 한 요소에 함께 연결해요.
 *
 * callback ref에서 아무것도 반환하지 않아서, React 18(반환값 무시)과
 * React 19(cleanup 함수를 반환하면 null 호출을 생략)에서 똑같이 동작해요.
 */
export const useMergedRef = <T>(
  first: Ref<T> | undefined,
  second: Ref<T> | undefined
) =>
  useCallback(
    (node: T | null) => {
      assignRef(first, node);
      assignRef(second, node);
    },
    [first, second]
  );
