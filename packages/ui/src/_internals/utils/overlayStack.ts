/**
 * 화면에 떠 있는 모달형 오버레이(Modal, 이후 Drawer 등)의 쌓임 순서를 관리해요.
 *
 * 쌓임 순서 하나로 아래 두 가지를 함께 결정해요.
 * - **Escape**: 가장 위의 레이어만 닫혀요.
 * - **inert**: 가장 위의 레이어를 뺀 `body`의 나머지 자식을 inert로 만들어요.
 *   스크린 리더 가상 커서와 마우스가 배경으로 새지 않게 막는 장치예요.
 *
 * inert는 React prop이 아니라 DOM 속성으로 직접 걸어요.
 * React 18은 `inert={true}`를 버리고, React 19는 `inert=""`를 false로 처리해서
 * 두 버전에서 똑같이 동작하는 prop 값이 없기 때문이에요.
 * 게다가 배경 요소는 Modal이 렌더링하는 요소가 아니라서 어차피 prop으로는 닿지 않아요.
 */

export interface OverlayLayer {
  /** `body`에 붙어 있는 레이어의 최상위 요소예요. 이 요소는 inert에서 제외돼요. */
  element: HTMLElement;
  /** 이 레이어가 가장 위에 있을 때 Escape를 누르면 호출돼요. */
  onEscape: () => void;
}

const stack: OverlayLayer[] = [];

/** 이 모듈이 직접 inert를 건 요소예요. 원래부터 inert였던 요소는 담지 않아서 건드리지 않아요. */
const inertedByStack = new Set<Element>();

/** 화면에 그려지지 않는 요소는 inert를 걸 필요가 없어요. */
const NON_RENDERED_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "TEMPLATE",
  "LINK",
  "NOSCRIPT",
]);

const getTopLayer = (): OverlayLayer | undefined => stack[stack.length - 1];

const releaseInert = () => {
  for (const element of inertedByStack) {
    element.removeAttribute("inert");
  }
  inertedByStack.clear();
};

const syncInert = () => {
  releaseInert();

  const top = getTopLayer();
  if (!top) return;

  for (const child of Array.from(document.body.children)) {
    const isTopLayer = child === top.element || child.contains(top.element);
    if (
      isTopLayer ||
      NON_RENDERED_TAGS.has(child.tagName) ||
      child.hasAttribute("inert")
    ) {
      continue;
    }

    child.setAttribute("inert", "");
    inertedByStack.add(child);
  }
};

/**
 * 한글처럼 조합형 입력 중에 누른 Escape는 "조합 취소"예요. 모달을 닫으면 안 돼요.
 * Safari는 조합 중 keydown에 `isComposing` 대신 `keyCode` 229를 주기도 해서 둘 다 확인해요.
 */
const isComposingEvent = (event: KeyboardEvent) =>
  event.isComposing || event.keyCode === 229;

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key !== "Escape") return;
  // 모달 안의 Select·Combobox 등이 Escape를 먼저 처리했다면 양보해요.
  if (event.defaultPrevented || isComposingEvent(event)) return;

  const top = getTopLayer();
  if (!top) return;

  event.preventDefault();
  top.onEscape();
};

/**
 * 레이어를 쌓임 맨 위에 올려요. 반환된 함수를 호출하면 쌓임에서 빠져요.
 *
 * 가운데 레이어가 먼저 빠져도(예: 아래 모달이 먼저 닫힘) 남은 레이어 기준으로 다시 계산해요.
 */
export const pushOverlayLayer = (layer: OverlayLayer) => {
  stack.push(layer);
  if (stack.length === 1) {
    // bubble 단계의 document에서 들어서, React 핸들러(root·portal 컨테이너)가 먼저
    // preventDefault할 기회를 가져요.
    document.addEventListener("keydown", handleKeyDown);
  }
  syncInert();

  return () => {
    const index = stack.indexOf(layer);
    if (index === -1) return;

    stack.splice(index, 1);
    if (stack.length === 0) {
      document.removeEventListener("keydown", handleKeyDown);
    }
    syncInert();
  };
};
