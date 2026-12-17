import { type RefObject, useEffect, useRef } from "react";
import {
  canRestoreFocus,
  createTabKeyTrap,
  focusInitialElement,
} from "../utils/focusScope";
import { pushOverlayLayer } from "../utils/overlayStack";

interface UseOverlayLayerOptions {
  /** 레이어가 열려 있고 DOM에 그려졌는지 여부예요. */
  isOpen: boolean;
  /** `body`에 붙는 레이어 최상위 요소(overlay)예요. inert에서 제외돼요. */
  layerRef: RefObject<HTMLElement | null>;
  /** 포커스를 가둘 요소(dialog)예요. */
  contentRef: RefObject<HTMLElement | null>;
  /** 가장 위 레이어일 때 Escape를 누르면 호출돼요. */
  onEscape: () => void;
}

/**
 * 모달형 오버레이의 쌓임·포커스 생명주기를 한곳에서 관리해요.
 *
 * - 열림: 쌓임에 올리고(Escape·inert) → Tab을 가두고 → 첫 포커스를 둬요.
 * - 닫힘: Tab 가두기를 풀고 → 쌓임에서 빼고(inert 해제) → 열기 전 요소로 포커스를 돌려줘요.
 *
 * 닫힐 때 **inert 해제가 포커스 복원보다 먼저**여야 해요.
 * 브라우저는 inert 요소에 포커스를 주지 않아서, 순서가 바뀌면 복원이 조용히 실패해요.
 * 그래서 두 동작을 하나의 effect cleanup 안에서 순서대로 실행해요.
 */
export const useOverlayLayer = ({
  isOpen,
  layerRef,
  contentRef,
  onEscape,
}: UseOverlayLayerOptions) => {
  // 리스너를 다시 달지 않고도 항상 최신 onEscape를 부르기 위해 ref로 들고 있어요.
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  });

  // 열리는 렌더에서 "열기 직전에 포커스가 있던 요소"를 기억해요.
  // effect에서 읽으면 늦어요. 안쪽 요소의 autoFocus가 effect보다 먼저 포커스를 옮기거든요.
  const restoreTargetRef = useRef<Element | null>(null);
  if (!isOpen) {
    restoreTargetRef.current = null;
  } else if (
    restoreTargetRef.current === null &&
    typeof document !== "undefined"
  ) {
    restoreTargetRef.current = document.activeElement;
  }

  useEffect(() => {
    if (!isOpen) return;

    const layer = layerRef.current;
    const content = contentRef.current;
    if (!layer || !content) return;

    // 닫히는 렌더가 ref를 비운 뒤에 cleanup이 실행되므로, 복원 대상은 지금 클로저에 담아둬요.
    const restoreTarget = restoreTargetRef.current;

    const releaseLayer = pushOverlayLayer({
      element: layer,
      onEscape: () => onEscapeRef.current(),
    });
    const trapTabKey = createTabKeyTrap(content);
    content.addEventListener("keydown", trapTabKey);
    focusInitialElement(content);

    return () => {
      content.removeEventListener("keydown", trapTabKey);
      releaseLayer();

      if (canRestoreFocus(restoreTarget)) {
        restoreTarget.focus();
      }
    };
  }, [isOpen, layerRef, contentRef]);
};
