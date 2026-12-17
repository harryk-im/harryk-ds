/** 지금 스크롤을 잠그고 있는 곳의 수예요. 여러 모달이 겹쳐도 하나의 잠금으로 다뤄요. */
let lockCount = 0;
/** 첫 잠금 직전의 body overflow 값이에요. 마지막 잠금이 풀릴 때 이 값으로 돌려놔요. */
let originalOverflow = "";

/**
 * body 스크롤을 잠그고, 잠금을 푸는 함수를 돌려줘요.
 *
 * 잠금 횟수를 세서, 잠근 순서와 상관없이 **마지막 잠금이 풀릴 때만** 처음 값으로 돌아와요.
 * 그래서 겹친 모달 중 아래 모달이 먼저 닫혀도 배경 스크롤이 풀리지 않아요.
 *
 * 카운트는 모든 컴포넌트 인스턴스가 공유해야 해서 훅이 아닌 모듈 상태로 둬요.
 */
export const lockBodyScroll = () => {
  if (lockCount === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = originalOverflow;
    }
  };
};
