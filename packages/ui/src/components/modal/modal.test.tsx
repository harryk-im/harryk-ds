import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { axe } from "vitest-axe";
import { useDisclosure } from "../../hooks";
import { Heading } from "../heading";
import { Modal } from "./modal";
import {
  modalBodyStyle,
  modalContentStyle,
  modalFooterStyle,
  modalHeaderStyle,
} from "./modal.css";

/**
 * overlay는 역할(role)이 없는 장식 레이어라 접근성 트리로 찾을 수 없어요.
 * "dialog를 감싸는 바깥 영역"이라는 계약만 기대고, 그 이상의 DOM 구조에는 기대지 않아요.
 */
const getBackdrop = (dialog: HTMLElement = screen.getByRole("dialog")) =>
  dialog.parentElement as HTMLElement;

/**
 * 권장 사용법이에요. 보이는 제목의 id를 aria-labelledby로 dialog 이름에 연결하고,
 * 닫기 버튼은 사용자가 Header 안에 직접 조합해요.
 */
const TitledModal = ({
  title,
  isOpen = true,
  onClose = vi.fn(),
  children,
}: {
  title: string;
  isOpen?: boolean;
  onClose?: () => void;
  children?: React.ReactNode;
}) => {
  const titleId = React.useId();

  return (
    <Modal isOpen={isOpen} onClose={onClose} aria-labelledby={titleId}>
      <Modal.Header>
        <Heading id={titleId} as="h2">
          {title}
        </Heading>
        <button type="button" onClick={onClose}>
          닫기
        </button>
      </Modal.Header>
      {children}
    </Modal>
  );
};

const BodyAndFooter = () => (
  <>
    <Modal.Body>내용이에요.</Modal.Body>
    <Modal.Footer>
      <button type="button">취소</button>
      <button type="button">확인</button>
    </Modal.Footer>
  </>
);

/** 트리거 버튼으로 여닫는 실제 사용 흐름을 재현해요. */
const ModalWithTrigger = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <button type="button" onClick={onOpen}>
        모달 열기
      </button>
      <TitledModal title="안내" isOpen={isOpen} onClose={onClose}>
        <BodyAndFooter />
      </TitledModal>
    </>
  );
};

/** 정적으로 열린 모달이에요. 바깥에 포커스 가능한 요소를 두어 포커스 이탈을 관측해요. */
const OpenModal = ({ onClose = vi.fn() }: { onClose?: () => void }) => (
  <>
    <button type="button">바깥 버튼</button>
    <TitledModal title="안내" onClose={onClose}>
      <BodyAndFooter />
    </TitledModal>
  </>
);

/** Modal이 미리 알 수 없는 사용자 정의 제목 컴포넌트예요. */
const MyTitle = ({ children }: { children: React.ReactNode }) => (
  <h5>{children}</h5>
);

/** 바깥 모달 안에서 두 번째 모달을 여는 흐름이에요. */
const NestedModals = () => {
  const outer = useDisclosure(true);
  const inner = useDisclosure();

  return (
    <TitledModal
      title="바깥 모달"
      isOpen={outer.isOpen}
      onClose={outer.onClose}
    >
      <Modal.Body>
        <button type="button" onClick={inner.onOpen}>
          다음 단계
        </button>
        <TitledModal
          title="안쪽 모달"
          isOpen={inner.isOpen}
          onClose={inner.onClose}
        />
      </Modal.Body>
    </TitledModal>
  );
};

/** 모달 밖의 요소로 이름을 지정하는 흐름이에요. */
const ModalLabelledByOwnTitle = () => {
  const titleId = React.useId();

  return (
    <>
      <span id={titleId}>직접 지정한 이름</span>
      <Modal isOpen onClose={vi.fn()} aria-labelledby={titleId}>
        <Modal.Body>내용</Modal.Body>
      </Modal>
    </>
  );
};

/** 두 모달을 순서대로 여닫기 위한 형제 배치예요. */
const TwoModals = ({
  first,
  second,
  onCloseFirst = vi.fn(),
  onCloseSecond = vi.fn(),
}: {
  first: boolean;
  second: boolean;
  onCloseFirst?: () => void;
  onCloseSecond?: () => void;
}) => (
  <>
    <Modal isOpen={first} onClose={onCloseFirst} aria-label="첫 번째 모달">
      <Modal.Body>첫 번째</Modal.Body>
    </Modal>
    <Modal isOpen={second} onClose={onCloseSecond} aria-label="두 번째 모달">
      <Modal.Body>두 번째</Modal.Body>
    </Modal>
  </>
);

// 실패한 테스트가 남긴 잠금이 다음 테스트로 새지 않도록, 매 테스트 시작 전에 초기화해요.
beforeEach(() => {
  document.body.style.overflow = "";
});

// 경고 테스트의 console.warn spy가 다른 테스트의 경고를 삼키지 않도록 매번 되돌려요.
afterEach(() => {
  vi.restoreAllMocks();
});

describe("Modal", () => {
  // ① 렌더링 & 시맨틱
  describe("렌더링 & 시맨틱", () => {
    it("열리면 지정한 제목을 이름으로 가진 dialog로 보여줘요", () => {
      render(<OpenModal />);

      expect(screen.getByRole("dialog", { name: "안내" })).toBeInTheDocument();
    });

    it("화면 뒤 콘텐츠를 가리는 모달임을 보조기기에 알려요", () => {
      render(<OpenModal />);

      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    });

    it("닫혀 있으면 dialog도 children도 보여주지 않아요", () => {
      render(
        <Modal isOpen={false} onClose={vi.fn()}>
          <Modal.Body>숨은 내용</Modal.Body>
        </Modal>
      );

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.queryByText("숨은 내용")).not.toBeInTheDocument();
    });

    it("부모의 overflow·쌓임 맥락에 갇히지 않도록 body 아래에 렌더링해요", () => {
      const { container } = render(<OpenModal />);

      const dialog = screen.getByRole("dialog");
      expect(container).not.toContainElement(dialog);
      expect(document.body).toContainElement(dialog);
    });
  });

  // ② Props → 속성 변화
  describe("Props와 상태", () => {
    it("aria-label로 dialog 이름을 정할 수 있어요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="알림 설정">
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(
        screen.getByRole("dialog", { name: "알림 설정" })
      ).toBeInTheDocument();
    });

    it("aria-labelledby로 다른 요소를 dialog 이름으로 정할 수 있어요", () => {
      render(<ModalLabelledByOwnTitle />);

      expect(
        screen.getByRole("dialog", { name: "직접 지정한 이름" })
      ).toBeInTheDocument();
    });

    it("확인이 꼭 필요한 대화상자는 role을 alertdialog로 바꿀 수 있어요", () => {
      render(
        <Modal
          isOpen
          onClose={vi.fn()}
          role="alertdialog"
          aria-label="삭제 확인"
        >
          <Modal.Body>삭제할까요?</Modal.Body>
        </Modal>
      );

      expect(
        screen.getByRole("alertdialog", { name: "삭제 확인" })
      ).toBeInTheDocument();
    });
  });

  // ② Header — 배치 영역만 제공하고, 제목 의미·이름·닫기 버튼은 사용자가 조합해요
  describe("Header 영역", () => {
    it("닫기 버튼을 따로 만들지 않아요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="안내">
          <Modal.Header>안내</Modal.Header>
        </Modal>
      );

      // 이름으로 찾으면 "이름 없는 버튼"이 렌더링돼도 통과해 버려요.
      // 화면에 버튼이 하나도 없어야 한다는 사실로 검증해요.
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("넣은 요소를 다른 요소로 감싸지 않고 바로 렌더링해요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="안내">
          <Modal.Header data-testid="header">
            <h2>결제 정보</h2>
          </Modal.Header>
        </Modal>
      );

      expect(screen.getByRole("heading").parentElement).toBe(
        screen.getByTestId("header")
      );
    });

    it("Header 내용을 dialog 이름으로 자동 연결하지 않아요", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen onClose={vi.fn()}>
          <Modal.Header>안내</Modal.Header>
        </Modal>
      );

      // 이름은 Modal의 aria-label·aria-labelledby로만 정해요.
      // 존재하지 않는 id를 가리키는 aria-labelledby도 남기지 않아요.
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAccessibleName("");
      expect(dialog).not.toHaveAttribute("aria-labelledby");
    });

    it("글자만 넣으면 제목(heading) 의미를 강제로 더하지 않아요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="안내">
          <Modal.Header>안내</Modal.Header>
        </Modal>
      );

      expect(screen.queryAllByRole("heading")).toHaveLength(0);
    });

    it("Heading 컴포넌트를 넣으면 사용자가 고른 계층을 그대로 써요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="결제 정보">
          <Modal.Header>
            <Heading as="h3">결제 정보</Heading>
          </Modal.Header>
        </Modal>
      );

      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(
        screen.getByRole("heading", { level: 3, name: "결제 정보" })
      ).toBeInTheDocument();
    });

    it("role로 제목 의미를 갖는 Heading(span)도 그대로 써요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="결제 정보">
          <Modal.Header>
            <Heading as="span" level={4}>
              결제 정보
            </Heading>
          </Modal.Header>
        </Modal>
      );

      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(
        screen.getByRole("heading", { level: 4, name: "결제 정보" })
      ).toBeInTheDocument();
    });

    it("h 태그나 Modal이 미리 알 수 없는 제목 컴포넌트도 그대로 써요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="배송지 선택">
          <Modal.Header>
            <h4>배송지 선택</h4>
            <MyTitle>커스텀 제목</MyTitle>
          </Modal.Header>
        </Modal>
      );

      expect(
        screen.getByRole("heading", { level: 4, name: "배송지 선택" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 5, name: "커스텀 제목" })
      ).toBeInTheDocument();
    });

    it("Header 안에 직접 넣은 닫기 버튼은 dialog 이름에 섞이지 않아요", () => {
      render(<OpenModal />);

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAccessibleName("안내");

      // jsdom의 이름 계산은 이름의 출처가 닫기 버튼을 품고 있어도 맞게 계산할 수 있어요.
      // 그래서 aria-labelledby가 가리키는 요소에 닫기 버튼이 없는지 직접 확인해요.
      const labelledBy = dialog.getAttribute("aria-labelledby") ?? "";
      const nameSource = document.getElementById(labelledBy);
      expect(nameSource).not.toContainElement(
        screen.getByRole("button", { name: "닫기" })
      );
    });
  });

  // ② 개발 모드 경고 — 이름이 없는 dialog를 개발 중에 알려줘요
  describe("이름 누락 경고", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("aria-label·aria-labelledby 없이 열면 개발 모드에서 한 번 경고해요", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen onClose={vi.fn()}>
          <Modal.Header>안내</Modal.Header>
        </Modal>
      );

      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("aria-labelledby")
      );
    });

    it.each([
      ["aria-label", { "aria-label": "안내" }],
      ["aria-labelledby", { "aria-labelledby": "outside-title" }],
    ] as const)("%s를 넘기면 경고하지 않아요", (_, nameProps) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen onClose={vi.fn()} {...nameProps}>
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(warn).not.toHaveBeenCalled();
    });

    it("공백뿐인 aria-label은 이름이 없는 것으로 보고 경고해요", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="  ">
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(warn).toHaveBeenCalledTimes(1);
    });

    it("닫혀 있는 동안에는 경고하지 않아요", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen={false} onClose={vi.fn()}>
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(warn).not.toHaveBeenCalled();
    });

    it("다시 렌더링되거나 다시 열려도 같은 모달은 한 번만 경고해요", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const NamelessModal = ({ isOpen }: { isOpen: boolean }) => (
        <Modal isOpen={isOpen} onClose={vi.fn()}>
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );
      const { rerender } = render(<NamelessModal isOpen />);

      rerender(<NamelessModal isOpen />);
      rerender(<NamelessModal isOpen={false} />);
      rerender(<NamelessModal isOpen />);

      expect(warn).toHaveBeenCalledTimes(1);
    });

    it("운영 모드에서는 경고하지 않아요", () => {
      vi.stubEnv("NODE_ENV", "production");
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Modal isOpen onClose={vi.fn()}>
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(warn).not.toHaveBeenCalled();
    });
  });

  // ③ 상호작용
  describe("상호작용", () => {
    it("Escape를 누르면 onClose가 한 번 호출돼요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(<OpenModal onClose={onClose} />);

      await user.keyboard("{Escape}");

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("바깥 영역을 누르면 onClose가 호출돼요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(<OpenModal onClose={onClose} />);

      await user.click(getBackdrop());

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("모달 안을 누르면 닫히지 않아요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(<OpenModal onClose={onClose} />);

      await user.click(screen.getByText("내용이에요."));

      expect(onClose).not.toHaveBeenCalled();
    });

    it("모달 안에서 누른 채 바깥으로 끌어서 놓아도 닫히지 않아요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(<OpenModal onClose={onClose} />);

      await user.pointer([
        { keys: "[MouseLeft>]", target: screen.getByText("내용이에요.") },
        { target: getBackdrop() },
        { keys: "[/MouseLeft]" },
      ]);

      expect(onClose).not.toHaveBeenCalled();
    });

    it("닫혀 있을 때는 Escape를 눌러도 onClose가 호출되지 않아요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(
        <Modal isOpen={false} onClose={onClose}>
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      await user.keyboard("{Escape}");

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  // ④ 계약 유지
  describe("API 계약", () => {
    it("ref가 dialog 요소를 가리켜요", () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Modal ref={ref} isOpen onClose={vi.fn()} aria-label="안내">
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(ref.current).toBe(screen.getByRole("dialog"));
    });

    it("사용자 className을 dialog의 내부 스타일과 병합해요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="안내" className="my-modal">
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      expect(screen.getByRole("dialog")).toHaveClass(
        modalContentStyle({ size: "md" }),
        "my-modal"
      );
    });

    it("나머지 props를 ref·className과 같은 dialog 요소로 전달해요", () => {
      render(
        <Modal
          isOpen
          onClose={vi.fn()}
          aria-label="안내"
          aria-describedby="settings-description"
          data-testid="settings"
        >
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute(
        "aria-describedby",
        "settings-description"
      );
      expect(dialog).toHaveAttribute("data-testid", "settings");
    });

    it("사용자가 onMouseDown을 넘겨도 바깥 영역을 누르면 닫혀요", async () => {
      const onClose = vi.fn();
      const onMouseDown = vi.fn();
      const user = userEvent.setup();
      render(
        <Modal
          isOpen
          onClose={onClose}
          aria-label="안내"
          onMouseDown={onMouseDown}
        >
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      await user.click(getBackdrop());

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("사용자 onMouseDown은 모달 안을 누를 때 호출되고, 이때 모달은 닫히지 않아요", async () => {
      const onClose = vi.fn();
      const onMouseDown = vi.fn();
      const user = userEvent.setup();
      render(
        <Modal
          isOpen
          onClose={onClose}
          aria-label="안내"
          onMouseDown={onMouseDown}
        >
          <Modal.Body>내용</Modal.Body>
        </Modal>
      );

      await user.click(screen.getByText("내용"));

      expect(onMouseDown).toHaveBeenCalledTimes(1);
      expect(onClose).not.toHaveBeenCalled();
    });

    it.each([
      ["Header", Modal.Header, modalHeaderStyle],
      ["Body", Modal.Body, modalBodyStyle],
      ["Footer", Modal.Footer, modalFooterStyle],
    ] as const)(
      "%s는 ref·className 병합·나머지 props 계약을 지켜요",
      (_, Part, partStyle) => {
        const ref = React.createRef<HTMLDivElement>();
        render(
          <Modal isOpen onClose={vi.fn()} aria-label="안내">
            <Part ref={ref} className="my-part" data-testid="part">
              영역
            </Part>
          </Modal>
        );

        const part = screen.getByTestId("part");
        expect(ref.current).toBe(part);
        expect(part).toHaveClass(partStyle, "my-part");
      }
    );
  });

  // ⑤ 접근성
  describe("접근성", () => {
    it("열린 모달에 자동 검출 가능한 접근성 위반이 없어요", async () => {
      render(<OpenModal />);

      // 모달은 포털로 body에 붙어 어떤 랜드마크에도 속하지 않아요.
      // region은 "페이지 콘텐츠가 랜드마크 안에 있는가"를 보는 페이지 단위 best-practice라
      // 컴포넌트 계약이 아니어서 끄고, 나머지 규칙은 모두 검사해요.
      expect(
        await axe(document.body, { rules: { region: { enabled: false } } })
      ).toHaveNoViolations();
    });

    it("포커스가 모달로 들어오는 순간에 이미 dialog 이름이 붙어 있어요", async () => {
      // 스크린 리더는 포커스가 들어올 때 dialog 이름을 읽어요.
      // 렌더가 끝난 뒤에 이름이 붙으면 처음 안내에서 제목이 빠질 수 있어요.
      const namesAtFocus: Array<string | null> = [];
      const recordName = (event: FocusEvent) => {
        const dialog = (event.target as Element).closest('[role="dialog"]');
        if (!dialog) return;

        const labelledBy = dialog.getAttribute("aria-labelledby");
        namesAtFocus.push(
          labelledBy
            ? (document.getElementById(labelledBy)?.textContent ?? null)
            : null
        );
      };
      document.addEventListener("focusin", recordName);

      try {
        const user = userEvent.setup();
        render(<ModalWithTrigger />);
        await user.click(screen.getByRole("button", { name: "모달 열기" }));

        expect(namesAtFocus[0]).toBe("안내");
      } finally {
        document.removeEventListener("focusin", recordName);
      }
    });

    it("열리면 포커스가 모달 안으로 옮겨져요", async () => {
      const user = userEvent.setup();
      render(<ModalWithTrigger />);

      await user.click(screen.getByRole("button", { name: "모달 열기" }));

      expect(screen.getByRole("dialog")).toContainElement(
        document.activeElement as HTMLElement
      );
    });

    it("마지막 요소에서 Tab을 누르면 모달 안의 첫 요소로 돌아와요", async () => {
      const user = userEvent.setup();
      render(<OpenModal />);

      screen.getByRole("button", { name: "확인" }).focus();
      await user.tab();

      expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();
    });

    it("첫 요소에서 Shift+Tab을 누르면 모달 안의 마지막 요소로 가요", async () => {
      const user = userEvent.setup();
      render(<OpenModal />);

      screen.getByRole("button", { name: "닫기" }).focus();
      await user.tab({ shift: true });

      expect(screen.getByRole("button", { name: "확인" })).toHaveFocus();
    });

    it("닫히면 모달을 연 트리거로 포커스가 돌아와요", async () => {
      const user = userEvent.setup();
      render(<ModalWithTrigger />);

      await user.click(screen.getByRole("button", { name: "모달 열기" }));
      await user.click(screen.getByRole("button", { name: "닫기" }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "모달 열기" })).toHaveFocus();
    });

    it("autoFocus를 준 요소가 있으면 그 요소에 첫 포커스를 둬요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="검색">
          <Modal.Body>
            {/* biome-ignore lint/a11y/noAutofocus: autoFocus를 존중하는지 검증하는 테스트예요 */}
            <input aria-label="검색어" autoFocus />
          </Modal.Body>
        </Modal>
      );

      expect(screen.getByRole("textbox", { name: "검색어" })).toHaveFocus();
    });

    it("포커스할 요소가 없으면 dialog 자체에 포커스를 둬요", () => {
      render(
        <Modal isOpen onClose={vi.fn()} aria-label="안내">
          <Modal.Body>읽기만 하는 내용이에요.</Modal.Body>
        </Modal>
      );

      expect(screen.getByRole("dialog")).toHaveFocus();
    });

    it("겹친 모달을 닫으면 그 모달을 연 바깥 모달의 버튼으로 포커스가 돌아와요", async () => {
      const user = userEvent.setup();
      render(<NestedModals />);

      await user.click(screen.getByRole("button", { name: "다음 단계" }));
      const inner = screen.getByRole("dialog", { name: "안쪽 모달" });
      await user.click(within(inner).getByRole("button", { name: "닫기" }));

      expect(
        screen.queryByRole("dialog", { name: "안쪽 모달" })
      ).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "다음 단계" })).toHaveFocus();
    });

    it("열려 있는 동안 배경 콘텐츠를 inert로 만들고, 닫히면 되돌려요", () => {
      const { container, rerender } = render(
        <TwoModals first second={false} />
      );

      expect(container).toHaveAttribute("inert");

      rerender(<TwoModals first={false} second={false} />);

      expect(container).not.toHaveAttribute("inert");
    });
  });

  // ⑥ 위험 및 엣지 케이스
  describe("위험 및 엣지 케이스", () => {
    it("모달이 겹쳐 있으면 Escape는 가장 위의 모달만 닫아요", async () => {
      const onCloseFirst = vi.fn();
      const onCloseSecond = vi.fn();
      const user = userEvent.setup();
      const { rerender } = render(
        <TwoModals
          first
          second={false}
          onCloseFirst={onCloseFirst}
          onCloseSecond={onCloseSecond}
        />
      );
      rerender(
        <TwoModals
          first
          second
          onCloseFirst={onCloseFirst}
          onCloseSecond={onCloseSecond}
        />
      );

      await user.keyboard("{Escape}");

      expect(onCloseSecond).toHaveBeenCalledTimes(1);
      expect(onCloseFirst).not.toHaveBeenCalled();
    });

    it("모달 안 요소가 Escape를 먼저 처리(preventDefault)하면 모달은 닫히지 않아요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(
        <Modal isOpen onClose={onClose} aria-label="검색">
          <Modal.Body>
            <input
              aria-label="검색어"
              onKeyDown={(e) => {
                if (e.key === "Escape") e.preventDefault();
              }}
            />
          </Modal.Body>
        </Modal>
      );

      await user.click(screen.getByRole("textbox", { name: "검색어" }));
      await user.keyboard("{Escape}");

      expect(onClose).not.toHaveBeenCalled();
    });

    it("한글 조합 중에 누른 Escape로는 모달이 닫히지 않아요", () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen onClose={onClose} aria-label="메모">
          <Modal.Body>
            <input aria-label="메모 입력" />
          </Modal.Body>
        </Modal>
      );

      fireEvent.keyDown(screen.getByRole("textbox", { name: "메모 입력" }), {
        key: "Escape",
        isComposing: true,
      });

      expect(onClose).not.toHaveBeenCalled();
    });

    it("열려 있는 동안 배경 스크롤을 잠그고, 닫히면 원래 값으로 돌려놔요", () => {
      document.body.style.overflow = "scroll";
      const { rerender } = render(<TwoModals first second={false} />);

      expect(document.body.style.overflow).toBe("hidden");

      rerender(<TwoModals first={false} second={false} />);

      expect(document.body.style.overflow).toBe("scroll");
    });

    it("겹친 모달 중 아래 모달이 먼저 닫혀도 스크롤 잠금이 풀리지 않고, 모두 닫히면 원래 값으로 돌아와요", () => {
      const { rerender } = render(<TwoModals first second={false} />);
      rerender(<TwoModals first second />);

      rerender(<TwoModals first={false} second />);
      expect(document.body.style.overflow).toBe("hidden");

      rerender(<TwoModals first={false} second={false} />);
      expect(document.body.style.overflow).toBe("");
    });

    it("바깥을 누른 채 창 밖에서 놓은 뒤 모달 안 버튼을 Enter로 눌러도 닫히지 않아요", async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();
      render(<OpenModal onClose={onClose} />);

      // 창 밖에서 버튼을 떼면 mouseup·click이 오지 않아요. mousedown만 남은 상태예요.
      fireEvent.mouseDown(getBackdrop());
      screen.getByRole("button", { name: "취소" }).focus();
      await user.keyboard("{Enter}");

      expect(onClose).not.toHaveBeenCalled();
    });

    it("겹친 모달 중 아래 모달은 위 모달이 열려 있는 동안만 inert가 돼요", () => {
      const { rerender } = render(<TwoModals first second={false} />);
      const firstBackdrop = getBackdrop(
        screen.getByRole("dialog", { name: "첫 번째 모달" })
      );

      expect(firstBackdrop).not.toHaveAttribute("inert");

      rerender(<TwoModals first second />);
      expect(firstBackdrop).toHaveAttribute("inert");

      rerender(<TwoModals first second={false} />);
      expect(firstBackdrop).not.toHaveAttribute("inert");
    });

    it("모달이 열리기 전부터 inert였던 요소는 닫힌 뒤에도 inert로 남겨둬요", () => {
      const alreadyInert = document.createElement("div");
      alreadyInert.setAttribute("inert", "");
      document.body.appendChild(alreadyInert);

      const { rerender } = render(<TwoModals first second={false} />);
      rerender(<TwoModals first={false} second={false} />);

      expect(alreadyInert).toHaveAttribute("inert");
      alreadyInert.remove();
    });

    it("열린 채로 언마운트돼도 배경 inert를 풀어요", () => {
      const { container, unmount } = render(<OpenModal />);
      const background = container;

      unmount();

      expect(background).not.toHaveAttribute("inert");
    });

    it("열린 채로 언마운트돼도 배경 스크롤 잠금을 풀어요", () => {
      const { unmount } = render(<OpenModal />);

      unmount();

      expect(document.body.style.overflow).toBe("");
    });
  });
});
