import React from "react";
import { createPortal } from "react-dom";
import {
  useIsClient,
  useMergedRef,
  useOverlayLayer,
  useScrollLock,
} from "../../_internals/hooks";
import {
  modalBodyStyle,
  modalContentStyle,
  modalFooterStyle,
  modalHeaderStyle,
  overlayStyle,
} from "./modal.css";
import type {
  ModalBodyProps,
  ModalFooterProps,
  ModalHeaderProps,
  ModalProps,
} from "./modal.types";

const cx = (...classNames: Array<string | undefined>) =>
  classNames.filter(Boolean).join(" ");

/**
 * overlay에서 누르고 뗀 클릭만 닫기로 봐요.
 */
const useOverlayDismiss = (onDismiss: () => void) => {
  const isPressedOnOverlay = React.useRef(false);

  return {
    onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
      isPressedOnOverlay.current = event.target === event.currentTarget;
    },
    onClick: (event: React.MouseEvent<HTMLDivElement>) => {
      const isOverlayClicked =
        isPressedOnOverlay.current && event.target === event.currentTarget;
      isPressedOnOverlay.current = false;
      if (isOverlayClicked) onDismiss();
    },
  };
};

// 패키지에 @types/node가 없어서 사용하는 모양만 선언해요.
// 소비자 번들러가 `process.env.NODE_ENV`를 문자 그대로 치환하므로 이 형태를 지켜야 해요.
declare const process: { env: { NODE_ENV?: string } };

const hasText = (value: string | undefined) => Boolean(value?.trim());

/**
 * 이름 없이 열린 dialog를 개발 모드에서 한 번 알려줘요.
 *
 * 스크린 리더는 이름이 없는 dialog를 "대화상자"라고만 읽어서 무엇에 대한 창인지 알 수 없어요.
 * 이름은 Modal의 `aria-label`·`aria-labelledby`로만 정하기 때문에 props만 보고 판단해요.
 */
const useMissingNameWarning = (
  isOpen: boolean,
  { "aria-label": label, "aria-labelledby": labelledBy }: React.AriaAttributes
) => {
  const hasWarned = React.useRef(false);
  const hasName = hasText(label) || hasText(labelledBy);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!isOpen || hasName || hasWarned.current) return;

    hasWarned.current = true;
    console.warn(
      "[harryk-ds] Modal에 접근 가능한 이름이 없어요. " +
        "보이는 제목이 있으면 그 요소의 id를 aria-labelledby로, 없으면 aria-label로 지정해 주세요."
    );
  }, [isOpen, hasName]);
};

/**
 * 사용자에게 중요한 정보를 전달하거나 상호작용을 유도할 때 사용하는 모달 컴포넌트예요.
 *
 * 열려 있는 동안 아래 접근성 동작을 기본으로 지켜요.
 * - 포커스를 모달 안으로 옮기고, Tab이 모달 밖으로 나가지 않게 가둬요.
 * - 닫히면 모달을 열기 전 요소로 포커스를 돌려줘요.
 * - 배경 콘텐츠를 `inert`로 만들고 스크롤을 잠가요.
 * - Escape와 바깥 클릭으로 닫혀요. 모달이 겹치면 가장 위의 모달만 닫혀요.
 *
 * 스크롤 잠금·Escape 닫기·바깥 클릭 닫기는 모달의 기본 동작이라 끌 수 없어요.
 *
 * 모달 이름은 `aria-labelledby`나 `aria-label`로 직접 지정해요.
 * 지정하지 않으면 개발 모드에서 콘솔 경고를 보여줘요.
 *
 * @example
 * ```tsx
 * const { isOpen, onOpen, onClose } = useDisclosure();
 * const titleId = useId();
 *
 * <Button onClick={onOpen}>모달 열기</Button>
 * <Modal isOpen={isOpen} onClose={onClose} aria-labelledby={titleId}>
 *   <Modal.Header>
 *     <Heading id={titleId} as="h2" size="lg">안내</Heading>
 *   </Modal.Header>
 *   <Modal.Body>
 *     <Paragraph>내용이 들어가요.</Paragraph>
 *   </Modal.Body>
 *   <Modal.Footer>
 *     <Button onClick={onClose}>확인</Button>
 *   </Modal.Footer>
 * </Modal>
 * ```
 */
const _ModalRoot = React.forwardRef<HTMLDivElement, ModalProps>(
  ({ isOpen, onClose, size = "md", children, className, ...props }, ref) => {
    const isActive = useIsClient() && isOpen;

    const overlayRef = React.useRef<HTMLDivElement>(null);
    const dialogRef = React.useRef<HTMLDivElement>(null);
    const mergedDialogRef = useMergedRef(ref, dialogRef);

    const overlayDismissProps = useOverlayDismiss(onClose);

    useMissingNameWarning(isActive, props);
    useScrollLock(isActive);
    useOverlayLayer({
      isOpen: isActive,
      layerRef: overlayRef,
      contentRef: dialogRef,
      onEscape: onClose,
    });

    if (!isActive) return null;

    return createPortal(
      <div ref={overlayRef} className={overlayStyle} {...overlayDismissProps}>
        <div
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          {...props}
          ref={mergedDialogRef}
          className={cx(modalContentStyle({ size }), className)}
        >
          {children}
        </div>
      </div>,
      document.body
    );
  }
);

_ModalRoot.displayName = "Modal";

/**
 * 모달의 상단 영역이에요. 여백과 글자색만 정하고, 넣은 요소를 그대로 렌더링해요.
 *
 * 제목 의미·dialog 이름·닫기 버튼과 그 배치는 사용처 요구사항에 맞게 직접 조합해요.
 *
 * @example
 * ```tsx
 * <Modal.Header>
 *   <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
 *     <Heading id={titleId} as="h2" size="lg">결제 정보</Heading>
 *     <Button color="grey" variant="weak" size="sm" onClick={onClose}>닫기</Button>
 *   </div>
 * </Modal.Header>
 * ```
 */
const _ModalHeader = React.forwardRef<HTMLDivElement, ModalHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cx(modalHeaderStyle, className)} {...props}>
      {children}
    </div>
  )
);

_ModalHeader.displayName = "Modal.Header";

/**
 * 모달의 본문 영역이에요. 내용이 길면 이 영역만 스크롤되고 Header·Footer는 제자리에 남아요.
 *
 * 여백과 글자색만 정해요. 글꼴은 정하지 않으니 `Paragraph` 등으로 내용을 구성해요.
 *
 * @example
 * ```tsx
 * <Modal.Body>
 *   <Paragraph>알림 설정을 변경할까요?</Paragraph>
 * </Modal.Body>
 * ```
 */
const _ModalBody = React.forwardRef<HTMLDivElement, ModalBodyProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cx(modalBodyStyle, className)} {...props}>
      {children}
    </div>
  )
);

_ModalBody.displayName = "Modal.Body";

/**
 * 모달의 하단 영역으로 주로 액션 버튼들을 배치해요.
 *
 * @example
 * ```tsx
 * <Modal.Footer>
 *   <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
 *     <Button color="grey" variant="weak" onClick={onClose}>취소</Button>
 *     <Button onClick={onConfirm}>확인</Button>
 *   </div>
 * </Modal.Footer>
 * ```
 */
const _ModalFooter = React.forwardRef<HTMLDivElement, ModalFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cx(modalFooterStyle, className)} {...props}>
      {children}
    </div>
  )
);

_ModalFooter.displayName = "Modal.Footer";

/**
 * Modal 컴포넌트예요. Header, Body, Footer를 조합하여 사용해요.
 */
export const Modal = Object.assign(_ModalRoot, {
  Header: _ModalHeader,
  Body: _ModalBody,
  Footer: _ModalFooter,
});
