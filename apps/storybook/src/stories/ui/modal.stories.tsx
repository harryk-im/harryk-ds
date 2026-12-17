import {
  Button,
  Heading,
  Modal,
  type ModalProps,
  Paragraph,
  useDisclosure,
} from "@harryk-ds/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { type CSSProperties, useId } from "react";

const meta = {
  title: "UI/Modal",
  component: Modal,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "사용자에게 중요한 정보를 전달하거나 확인을 요청할 때 쓰는 모달 컴포넌트예요. `useDisclosure` 훅과 함께 쓰면 열림·닫힘 상태를 쉽게 관리할 수 있어요.",
          "",
          "`Modal.Header`·`Modal.Body`·`Modal.Footer`는 **영역(여백·글자색)만** 정해요. 제목·닫기 버튼·버튼 정렬은 `Heading`·`Paragraph`·`Button`으로 직접 조합해요.",
          "",
          "모달 이름은 `aria-labelledby`나 `aria-label`로 직접 지정해요. 보이는 제목이 있으면 그 요소의 id를 `aria-labelledby`로 연결해주세요. 둘 다 없으면 개발 모드에서 콘솔 경고를 보여줘요.",
          "",
          "포커스 가두기·되돌리기, 배경 `inert`, 스크롤 잠금, Escape·바깥 클릭 닫기는 기본 동작이라 끌 수 없어요.",
        ].join("\n"),
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["sm", "md", "lg"],
      description:
        "모달의 너비를 선택해요. (`sm` 360px · `md` 540px · `lg` 720px)",
    },
    isOpen: {
      control: false,
      table: { disable: true },
      description:
        "모달의 열림 상태예요. 스토리에서는 useDisclosure로 관리해요.",
    },
    onClose: {
      control: false,
      table: { disable: true },
      description:
        "모달을 닫을 때 호출되는 함수예요. 스토리에서는 useDisclosure로 관리해요.",
    },
  },
  args: {
    isOpen: false,
    onClose: () => {},
    size: "md",
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

// Header·Footer는 배치를 정하지 않아서, 사용처에서 이렇게 직접 구성해요.
const headerLayout: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
};

const footerLayout: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 8,
};

/** 권장 사용법을 담은 기본 모달이에요. 크기별 스토리가 함께 써요. */
const BasicModal = ({ size }: Pick<ModalProps, "size">) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const titleId = useId();

  return (
    <>
      <Button onClick={onOpen}>모달 열기</Button>
      <Modal
        size={size}
        isOpen={isOpen}
        onClose={onClose}
        aria-labelledby={titleId}
      >
        <Modal.Header>
          <div style={headerLayout}>
            <Heading id={titleId} as="h2" size="lg">
              알림 설정 변경
            </Heading>
            <Button color="grey" variant="weak" size="sm" onClick={onClose}>
              닫기
            </Button>
          </div>
        </Modal.Header>
        <Modal.Body>
          <Paragraph color="dark">
            알림 설정을 변경할까요? 변경한 설정은 모든 기기에 바로 적용돼요.
          </Paragraph>
        </Modal.Body>
        <Modal.Footer>
          <div style={footerLayout}>
            <Button color="grey" variant="weak" onClick={onClose}>
              취소
            </Button>
            <Button onClick={onClose}>변경하기</Button>
          </div>
        </Modal.Footer>
      </Modal>
    </>
  );
};

// 기본 스토리
export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          "가장 권장하는 사용법이에요.",
          "",
          "- `useId`로 만든 id를 `Heading`에 주고, 같은 값을 `Modal`의 `aria-labelledby`로 연결해요. 보이는 제목이 곧 모달 이름이 돼요.",
          "- 닫기 버튼은 `Modal.Header` 안에 직접 넣어요. 버튼 이름은 모달 이름에 섞이지 않아요.",
          "- 열리면 첫 번째 버튼(닫기)으로 포커스가 옮겨지고, 닫히면 '모달 열기' 버튼으로 돌아와요.",
        ].join("\n"),
      },
    },
  },
  render: (args) => <BasicModal size={args.size} />,
};

// Size 스토리들
export const Small: Story = {
  args: {
    size: "sm",
  },
  parameters: {
    docs: {
      description: {
        story:
          "작은 크기(`sm`, 360px)예요. 간단한 확인 문구를 보여줄 때 알맞아요.",
      },
    },
  },
  render: (args) => <BasicModal size={args.size} />,
};

export const Medium: Story = {
  args: {
    size: "md",
  },
  parameters: {
    docs: {
      description: {
        story: "기본 크기(`md`, 540px)예요. 가장 범용적으로 쓰는 크기예요.",
      },
    },
  },
  render: (args) => <BasicModal size={args.size} />,
};

export const Large: Story = {
  args: {
    size: "lg",
  },
  parameters: {
    docs: {
      description: {
        story:
          "큰 크기(`lg`, 720px)예요. 많은 양의 정보나 복잡한 폼을 보여줄 때 써요.",
      },
    },
  },
  render: (args) => <BasicModal size={args.size} />,
};

// 이름 지정 방법 스토리
export const WithAriaLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "보이는 제목이 없는 모달은 `aria-label`로 이름을 지정해요. 보이는 제목이 있는데 `aria-label`만 쓰면, 제목을 고쳤을 때 모달 이름이 따라 바뀌지 않으니 `aria-labelledby`를 써주세요.",
      },
    },
  },
  render: (args) => {
    const { isOpen, onOpen, onClose } = useDisclosure();

    return (
      <>
        <Button onClick={onOpen}>저장 완료 모달 열기</Button>
        <Modal
          size={args.size}
          isOpen={isOpen}
          onClose={onClose}
          aria-label="저장 완료 안내"
        >
          <Modal.Body>
            <Paragraph color="dark">변경한 내용을 저장했어요.</Paragraph>
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button onClick={onClose}>확인</Button>
            </div>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};

// 즉각 응답이 필요한 대화상자 스토리
export const AlertDialog: Story = {
  args: {
    size: "sm",
  },
  parameters: {
    docs: {
      description: {
        story:
          '되돌릴 수 없는 작업을 확인할 때는 `role="alertdialog"`를 써요. 본문 문구의 id를 `aria-describedby`로 연결하면 스크린 리더가 제목과 함께 경고 내용까지 읽어줘요.',
      },
    },
  },
  render: (args) => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const titleId = useId();
    const descriptionId = useId();

    return (
      <>
        <Button color="red" onClick={onOpen}>
          게시글 삭제
        </Button>
        <Modal
          size={args.size}
          isOpen={isOpen}
          onClose={onClose}
          role="alertdialog"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
        >
          <Modal.Header>
            <Heading id={titleId} as="h2" size="lg">
              게시글을 삭제할까요?
            </Heading>
          </Modal.Header>
          <Modal.Body>
            <Paragraph id={descriptionId} color="dark">
              삭제한 게시글은 다시 되돌릴 수 없어요.
            </Paragraph>
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button color="grey" variant="weak" onClick={onClose}>
                취소
              </Button>
              <Button color="red" onClick={onClose}>
                삭제하기
              </Button>
            </div>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};

// 긴 내용 스크롤 스토리
export const LongContent: Story = {
  args: {
    size: "lg",
  },
  parameters: {
    docs: {
      description: {
        story:
          "내용이 화면보다 길면 `Modal.Body`만 스크롤되고, Header와 Footer는 제자리에 남아요. 모달의 높이는 화면 높이의 90%를 넘지 않아요.",
      },
    },
  },
  render: (args) => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const titleId = useId();

    return (
      <>
        <Button onClick={onOpen}>이용 약관 보기</Button>
        <Modal
          size={args.size}
          isOpen={isOpen}
          onClose={onClose}
          aria-labelledby={titleId}
        >
          <Modal.Header>
            <Heading id={titleId} as="h2" size="lg">
              이용 약관
            </Heading>
          </Modal.Header>
          <Modal.Body>
            {Array.from({ length: 12 }, (_, index) => (
              <div key={`article-${index + 1}`} style={{ marginBottom: 16 }}>
                <Heading as="h3" size="md">
                  제 {index + 1} 조
                </Heading>
                <Paragraph color="dark">
                  이 약관은 harryk-ds가 제공하는 서비스의 이용 조건과 절차,
                  이용자와 서비스 운영자의 권리·의무·책임 사항을 정해요.
                </Paragraph>
              </div>
            ))}
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button onClick={onClose}>동의하기</Button>
            </div>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};

// 첫 포커스 지정 스토리
export const InitialFocus: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`autoFocus`를 준 요소가 있으면 모달이 열릴 때 그 요소에 첫 포커스를 둬요. 입력이 주 목적인 모달에서 써요. 없으면 첫 번째로 포커스할 수 있는 요소로, 그것도 없으면 모달 자체로 포커스가 옮겨져요.",
      },
    },
  },
  render: (args) => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const titleId = useId();
    const inputId = useId();

    return (
      <>
        <Button onClick={onOpen}>닉네임 변경</Button>
        <Modal
          size={args.size}
          isOpen={isOpen}
          onClose={onClose}
          aria-labelledby={titleId}
        >
          <Modal.Header>
            <Heading id={titleId} as="h2" size="lg">
              닉네임 변경
            </Heading>
          </Modal.Header>
          <Modal.Body>
            <label htmlFor={inputId}>
              <Paragraph.Text size="sm" color="grey">
                새 닉네임
              </Paragraph.Text>
            </label>
            {/* biome-ignore lint/a11y/noAutofocus: 모달의 첫 포커스 지정 방법을 보여주는 예시예요 */}
            <input id={inputId} autoFocus style={{ width: "100%" }} />
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button color="grey" variant="weak" onClick={onClose}>
                취소
              </Button>
              <Button onClick={onClose}>저장하기</Button>
            </div>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};

// 겹친 모달 스토리
export const Nested: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "모달 안에서 다른 모달을 열 수 있어요. Escape나 바깥 클릭은 가장 위의 모달만 닫고, 위 모달이 닫히면 그 모달을 연 버튼으로 포커스가 돌아와요.",
      },
    },
  },
  render: (args) => {
    const outer = useDisclosure();
    const inner = useDisclosure();
    const outerTitleId = useId();
    const innerTitleId = useId();

    return (
      <>
        <Button onClick={outer.onOpen}>결제 정보 열기</Button>
        <Modal
          size={args.size}
          isOpen={outer.isOpen}
          onClose={outer.onClose}
          aria-labelledby={outerTitleId}
        >
          <Modal.Header>
            <Heading id={outerTitleId} as="h2" size="lg">
              결제 정보
            </Heading>
          </Modal.Header>
          <Modal.Body>
            <Paragraph color="dark">등록된 카드로 결제해요.</Paragraph>
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button color="grey" variant="weak" onClick={inner.onOpen}>
                카드 변경
              </Button>
              <Button onClick={outer.onClose}>결제하기</Button>
            </div>
          </Modal.Footer>
        </Modal>
        <Modal
          size="sm"
          isOpen={inner.isOpen}
          onClose={inner.onClose}
          aria-labelledby={innerTitleId}
        >
          <Modal.Header>
            <Heading id={innerTitleId} as="h2" size="lg">
              카드 변경
            </Heading>
          </Modal.Header>
          <Modal.Body>
            <Paragraph color="dark">다른 카드를 선택할까요?</Paragraph>
          </Modal.Body>
          <Modal.Footer>
            <div style={footerLayout}>
              <Button onClick={inner.onClose}>확인</Button>
            </div>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};
