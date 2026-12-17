# UI 컴포넌트 구현 스펙

이 문서는 `packages/ui` 패키지에 새로운 컴포넌트를 추가하거나 수정할 때 준수해야 할 기술적 표준을 정의해요.

---

## 파일 구조 및 네이밍

컴포넌트 폴더(`packages/ui/src/components/{name}/`)는 아래 구조를 엄격히 따라야 해요.

- `{name}.tsx`: React 컴포넌트 본체.
- `{name}.css.ts`: Vanilla Extract 스타일 정의.
- `{name}.types.ts`: TypeScript 인터페이스/타입 정의.
- `{name}.context.ts`: (선택) 하위 컴포넌트와 상태를 공유할 경우.
- `{name}.test.tsx`: 컴포넌트와 코로케이션하는 행동·계약·접근성 테스트. 작성 규약은 [../specs/testing.md](../specs/testing.md)를 따라요.
- `index.ts`: 깔끔한 외부 노출을 위한 엔트리.

---

## 공개 범위 (Public · Internal)

공개 API는 사용자와의 약속이에요. 한 번 공개하면 되돌리는 일이 곧 breaking change가 되니, **애매하면 비공개로 시작해요.**

### 1. 폴더가 공개 여부를 정해요

| 폴더 (`packages/ui/src/`) | 공개 여부 | 규칙 |
|---|---|---|
| `components/` · `hooks/` · `styles/` | 공개 | `src/index.ts`에서 export해요 |
| `_internals/` | 비공개 | `src/index.ts`와 `package.json`의 `exports`에 **절대 추가하지 않아요**. `_` 접두사가 내부 전용임을 알려요 |
| `assets/` | 비공개 | 컴포넌트 내부에서만 써요 |

### 2. 공개 기준

- **동작은 컴포넌트 prop으로 공개해요.** 스크롤 잠금·포커스 가두기 같은 구현 유틸 자체는 공개하지 않아요.
- **훅은 사용자가 컴포넌트를 쓰려면 직접 호출해야 할 때만 공개해요.** (예: Modal을 제어하는 `useDisclosure`)
- 비공개 유틸을 공개로 옮길 때는 JSDoc·테스트·사용 예시를 갖추고 changeset(minor)을 남겨요.
- 메이저(1.0) 배포 전에는 쓰이지 않는 공개 유틸을 deprecate 단계 없이 삭제할 수 있어요. 삭제는 changeset에 명시해요.

### 3. `_internals/`의 구성

```
_internals/
├── hooks/   # React 훅 (use*)
└── utils/   # React와 무관한 함수·모듈
```

- **파일명은 export 이름과 같은 camelCase예요.** (예: `useOverlayLayer.ts`, `overlayStack.ts`)
- 테스트는 대상 파일 옆에 둬요. (예: `useScrollLock.test.ts`)
- **hooks와 utils는 React 의존 여부로 나눠요.**
  - `hooks/`: React 훅을 호출하거나 컴포넌트 생명주기에 묶이는 로직이에요. 훅으로 자연스러운 로직을 억지로 함수로 풀어 쓰지 않아요.
  - `utils/`: React를 import하지 않고도 의미가 완결되는 DOM·상태 로직이에요. 모든 컴포넌트 인스턴스가 하나를 공유해야 하는 모듈 전역 상태(모달 쌓임 순서, 스크롤 잠금 카운트)는 훅 하나가 가질 수 없어서 여기에 둬요.
  - 한 훅에서만 쓰는 작은 헬퍼는 따로 파일을 만들지 않고 그 훅 파일 안에 둬요.

### 4. 개발 모드 경고

타입으로 막을 수 없는 잘못된 사용(예: 이름 없는 Modal)은 개발 모드 콘솔 경고로 알려요.

- 조건은 `process.env.NODE_ENV === "production"` 형태를 그대로 써요. 소비자 번들러가 이 문자열을 치환해서 운영 빌드에서는 경고 코드가 빠져요. `typeof process` 검사로 감싸면 `process`가 없는 브라우저 번들에서 경고가 아예 사라지니 감싸지 않아요.
- 문구는 `[harryk-ds] 컴포넌트명`으로 시작하고, 고치는 방법을 함께 적어요.
- 같은 인스턴스에서는 한 번만 경고해요.
- 쓰는 곳이 하나면 그 컴포넌트 파일 안에 두고, 두 번째 사용처가 생기면 `_internals/`로 옮겨요.

---

## React 구현 패턴

### 1. forwardRef (Ref 전달)
모든 컴포넌트는 외부에서 DOM 요소에 직접 접근할 수 있도록 `React.forwardRef`를 사용해 구현해요.

```tsx
export const MyComponent = React.forwardRef<HTMLDivElement, Props>(
  ({ children, ...props }, ref) => {
    return <div ref={ref} {...props}>{children}</div>;
  }
);
MyComponent.displayName = "MyComponent";
```

### 2. Props 확장
사용자 정의 Props 외에도, 해당 컴포넌트가 렌더링하는 기본 HTML 요소의 속성을 확장해서 제공해요.

```typescript
export interface Props extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "primary" | "secondary";
}
```

---

## 스타일링 (Vanilla Extract)

### 1. oklch 색상 토큰
색상은 하드코딩하지 않고 `oklch` 기반의 `COLORS` 토큰을 사용해요.
- 위치: `packages/ui/src/styles/tokens/colors.ts`
- 텍스트·보더·솔리드 배경은 `blue` · `red` · `grey`(core 램프), 페이지·카드·hover 배경은 `lightGrey`(surface 램프)를 써요.

> **토큰을 추가·수정하거나 어떤 단계를 쓸지 고민된다면** [ui-tokens.md](./ui-tokens.md)를 열어주세요.
> 램프 체계, 새 색상 추가 방법, 생성 파이프라인(`pnpm build:colors`)이 정리돼 있어요.
> 이미 있는 토큰을 가져다 쓰기만 한다면 이 절만으로 충분해요.

### 2. recipe 패턴
컴포넌트의 변형(Variants)은 `recipe` 함수를 이용해 선언적으로 관리해요. 이때, 타입 추론 최적화와 가독성을 위해 스타일 객체를 `as const`로 먼저 선언하는 패턴을 권장해요.

```typescript
// {name}.css.ts
import { recipe } from "@vanilla-extract/recipes";
import { COLORS } from "../../styles";

// 1. 스타일 객체를 as const로 별도 선언
export const buttonBase = {
  transition: '0.2s',
  borderRadius: '8px',
  cursor: 'pointer',
} as const;

export const buttonColor = {
  primary: { color: COLORS.blue[500] },
  secondary: { color: COLORS.grey[500] },
} as const;

// 2. recipe 함수에서 조합
export const myStyle = recipe({
  base: buttonBase,
  variants: {
    color: buttonColor,
    size: {
      sm: { fontSize: '12px' },
      md: { fontSize: '16px' },
    }
  },
  // 3. 복합 변형(Compound Variants) 처리
  compoundVariants: [
    {
      variants: { color: 'primary', size: 'sm' },
      style: { fontWeight: 'bold' }
    }
  ],
  defaultVariants: {
    color: 'primary',
    size: 'md',
  }
});
```

---

## 스타일 상속 (Context)

복합 컴포넌트(Compound Components)에서는 상위 컴포넌트의 스타일 설정을 하위 요소가 자동으로 물려받을 수 있도록 **Context 패턴**을 권장해요.

- `useResolvedParagraphStyle` 훅을 참고하여 `props > defaults > context > fallback` 순서의 우선순위 로직을 구현해주세요.
- 위치: `packages/ui/src/components/paragraph/paragraph.context.ts`
