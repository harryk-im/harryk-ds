/**
 * 컨테이너 안에 키보드 포커스를 가두는 데 필요한 DOM 유틸이에요.
 *
 * inert만으로는 jsdom·구형 브라우저에서 Tab 이탈을 막을 수 없어서,
 * Tab 순환은 inert와 별개로 직접 처리해요. (inert는 2차 방어선이에요.)
 */

const TABBABLE_CANDIDATES = [
  "a[href]",
  "area[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

const isTabbable = (element: HTMLElement) =>
  element.tabIndex >= 0 &&
  !element.hasAttribute("disabled") &&
  !element.closest("[inert], [hidden]");

/** 컨테이너 안에서 Tab으로 도달할 수 있는 요소를 문서 순서대로 돌려줘요. */
export const getTabbableElements = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLElement>(TABBABLE_CANDIDATES)
  ).filter(isTabbable);

/**
 * 열릴 때 첫 포커스를 둬요.
 *
 * 1. `autoFocus` 등으로 이미 컨테이너 안에 포커스가 있다면 그대로 둬요.
 * 2. 아니면 첫 번째 Tab 가능 요소로 옮겨요.
 * 3. 그런 요소가 없으면 컨테이너 자체(`tabIndex={-1}`)로 옮겨요.
 */
export const focusInitialElement = (container: HTMLElement) => {
  if (container.contains(document.activeElement)) return;

  const [first] = getTabbableElements(container);
  (first ?? container).focus();
};

/**
 * Tab / Shift+Tab이 컨테이너 끝에서 반대쪽 끝으로 돌아오게 하는 keydown 핸들러를 만들어요.
 *
 * React의 onKeyDown이 아니라 DOM 리스너로 붙여야 해요.
 * React 이벤트는 포털을 넘어 React 트리로 버블링돼서,
 * 안쪽 모달의 Tab이 바깥 모달 핸들러까지 올라오기 때문이에요.
 */
export const createTabKeyTrap =
  (container: HTMLElement) => (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.defaultPrevented) return;

    const tabbables = getTabbableElements(container);
    if (tabbables.length === 0) {
      event.preventDefault();
      container.focus();
      return;
    }

    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    const active = document.activeElement;
    const isOutside = !container.contains(active);

    if (
      event.shiftKey &&
      (active === first || active === container || isOutside)
    ) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && (active === last || isOutside)) {
      event.preventDefault();
      first.focus();
    }
  };

/** 닫힐 때 포커스를 돌려줄 수 있는 요소인지 확인해요. */
export const canRestoreFocus = (
  element: Element | null
): element is HTMLElement =>
  element instanceof HTMLElement &&
  element.isConnected &&
  element !== document.body;
