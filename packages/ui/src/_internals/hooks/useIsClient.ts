import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * 클라이언트에서 DOM을 쓸 수 있는 렌더인지 알려줘요.
 *
 * 서버 렌더와 하이드레이션 첫 렌더에서는 `false`, 그 뒤로는 `true`예요.
 * 렌더 중에 `typeof document`로 분기하면 서버와 클라이언트 결과가 달라져
 * 하이드레이션 불일치가 나는데, 이 훅은 그 차이를 React가 알고 처리하게 해줘요.
 *
 * `useSyncExternalStore`는 React 18과 19에 모두 있어요.
 */
export const useIsClient = () =>
  useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
