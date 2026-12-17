import { renderHook } from "@testing-library/react";
import { useScrollLock } from "./useScrollLock";

beforeEach(() => {
  document.body.style.overflow = "";
});

describe("useScrollLock", () => {
  it("잠그면 body 스크롤을 막고, 풀면 원래 값으로 돌려놔요", () => {
    document.body.style.overflow = "scroll";
    const { rerender } = renderHook(({ locked }) => useScrollLock(locked), {
      initialProps: { locked: true },
    });

    expect(document.body.style.overflow).toBe("hidden");

    rerender({ locked: false });

    expect(document.body.style.overflow).toBe("scroll");
  });

  it("잠그지 않으면 body 스타일을 건드리지 않아요", () => {
    document.body.style.overflow = "scroll";
    renderHook(() => useScrollLock(false));

    expect(document.body.style.overflow).toBe("scroll");
  });

  it("잠근 채로 언마운트되면 원래 값으로 돌려놔요", () => {
    const { unmount } = renderHook(() => useScrollLock(true));

    unmount();

    expect(document.body.style.overflow).toBe("");
  });

  it("여러 곳이 잠그면 먼저 잠근 쪽이 먼저 풀려도 잠금이 유지되고, 모두 풀리면 원래 값으로 돌아와요", () => {
    const first = renderHook(() => useScrollLock(true));
    const second = renderHook(() => useScrollLock(true));

    first.unmount();
    expect(document.body.style.overflow).toBe("hidden");

    second.unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
