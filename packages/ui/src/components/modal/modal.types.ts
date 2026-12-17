import type React from "react";
import type { modalSize } from "./modal.css";

/**
 * Modal 컴포넌트의 Props예요.
 *
 * - 모달 이름은 `aria-labelledby`나 `aria-label`로 지정해주세요.
 *   보이는 제목이 있으면 그 요소의 id를 `aria-labelledby`로 연결하는 것을 권장해요.
 *   `aria-label`만 쓰면 보이는 제목을 고쳤을 때 이름이 따라 바뀌지 않아요.
 * - 둘 다 없으면 개발 모드에서 콘솔 경고를 보여줘요.
 * - 되돌릴 수 없는 작업의 확인처럼 즉각 응답이 필요한 경우 `role="alertdialog"`를 쓸 수 있어요.
 */
export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * 모달의 열림 상태를 결정해요.
   */
  isOpen: boolean;

  /**
   * 모달을 닫을 때 호출되는 함수예요.
   * 바깥 영역 클릭과 Escape 입력 시에도 호출돼요.
   *
   * - 모달이 겹쳐 있으면 Escape는 가장 위의 모달만 닫아요.
   * - 모달 안 요소가 Escape를 먼저 처리(`preventDefault`)했거나, 한글 조합 중이면 호출되지 않아요.
   * - 모달 안에서 누른 채 바깥으로 끌어 놓은 경우는 바깥 클릭으로 보지 않아요.
   */
  onClose: () => void;

  /**
   * 모달의 너비를 결정해요.
   * @default "md"
   */
  size?: ModalSize;

  /**
   * 모달 내부에 들어갈 콘텐츠예요.
   * 보통 Modal.Header, Modal.Body, Modal.Footer를 사용해요.
   */
  children?: React.ReactNode;
}

/**
 * Modal.Header 컴포넌트의 Props예요.
 *
 * children은 모달 이름이 되지 않아요. 제목을 이름으로 쓰려면 제목 요소의 id를
 * Modal의 `aria-labelledby`로 연결해주세요. 제목 의미가 필요하면 `Heading`을 넣어주세요.
 */
export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * Modal.Body 컴포넌트의 Props예요.
 */
export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * Modal.Footer 컴포넌트의 Props예요.
 */
export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * 모달의 너비를 지정해요.
 * - `sm`: 360px 너비예요.
 * - `md`: 540px 너비예요.
 * - `lg`: 720px 너비예요.
 */
export type ModalSize = keyof typeof modalSize;
