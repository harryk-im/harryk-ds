---
"@harryk-ds/ui": minor
---

Make `Modal` a proper accessible dialog. While open, it now moves focus into the modal, keeps `Tab` inside it, and returns focus to the element that opened it when it closes; an element with `autoFocus` gets the first focus. The background is made `inert` and page scroll is locked until every open modal has closed. `Escape` and clicks on the dimmed overlay still close the modal, but now only the topmost one when modals are stacked, never while Korean/Japanese/Chinese input is composing or after a child has called `preventDefault()`, and pressing inside the modal and releasing over the overlay (e.g. selecting text) no longer closes it. Scroll lock, `Escape` and overlay-click closing are built in and cannot be turned off. Both React 18 and React 19 are supported.

The modal's accessible name now comes only from `aria-labelledby` or `aria-label` on `Modal`. Point `aria-labelledby` at your visible title, e.g. `<Heading id={titleId}>` with `titleId` from `useId()`; use `aria-label` only when there is no visible title. If neither is given, `Modal` logs a one-time `console.warn` in development (never in production builds). `role="alertdialog"` is supported for confirmations that need an immediate answer.

**Breaking changes**

- `Modal.Header` no longer renders a close button, and its `onClose` prop is removed. Put your own button in the header instead: `<Button onClick={onClose}>닫기</Button>`.
- `Modal.Header`'s content is no longer used as the modal's name. Add `aria-labelledby` (or `aria-label`) to `Modal`.
- Props other than `isOpen`, `onClose`, `size`, `className` and `children` (e.g. `id`, `data-*`, `aria-*`, event handlers) are now passed to the dialog element instead of the overlay, the same element that receives `ref` and `className`.
- The `useScrollLock` and `useCloseOnEsc` hooks are no longer exported. `Modal` handles both itself; `useDisclosure` is still exported.
