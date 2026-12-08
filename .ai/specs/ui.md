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

## 접근성 구현 요구사항

컴포넌트는 처음부터 아래 요구사항을 지키도록 구현해요. 각 항목은 [컴포넌트 테스트 스펙](./testing-component.md)의 검증 범위(주로 ⑤ 접근성)와 짝을 이뤄요. 구현은 이 절을, 검증은 테스트 스펙을 따라요.

| 대상 | 요구사항 | 대응하는 검증 |
|---|---|---|
| 시맨틱 요소 | `<button>`, `<a>`, `<h1>`~`<h6>` 같은 네이티브 요소를 먼저 써요. `role`로 흉내 내는 건 네이티브 요소로 표현할 수 없을 때만 해요. | ① 렌더링 & 시맨틱 |
| 아이콘만 있는 버튼 | `aria-label`로 접근 가능한 이름을 붙이고, 안의 SVG에는 `aria-hidden="true"`를 붙여요. | ⑤ 접근 가능한 이름 |
| 링크 | `href`가 있을 때만 `<a>`로 렌더해요. 이동 없이 동작만 한다면 `<button>`을 써요. | ⑤ 키보드 조작 |
| 오버레이형 (모달 등) | `role="dialog"`와 `aria-modal="true"`를 붙이고, 제목을 `aria-labelledby`로 연결해요. 열리면 포커스를 안으로 옮기고, Tab이 배경으로 나가지 않게 가둬요. Escape로 닫히고, 닫히면 연 요소로 포커스를 돌려줘요. | ⑤ 포커스 관리 |
| 포커스 표시 | 키보드 포커스는 `:focus-visible`로 눈에 보이게 해요. 대체 스타일 없이 `outline: none`만 두지 않아요. | ⑤ 키보드 조작 |
| 상태 표현 | `aria-busy`·`aria-expanded`·`aria-pressed` 같은 상태는 실제 props와 함께 바뀌어요. 장식용 요소에는 `aria-hidden="true"`를 붙여요. | ⑤ ARIA 상태의 진실성 |
| 아이콘 색 | SVG의 `fill`·`stroke` 기본값은 `currentColor`로 둬서 부모의 `color`를 따르게 해요. | 외형이라 Storybook에서 확인해요 |
| props·ref 전달 | `ref`, `className`, 나머지 `...props`는 같은 루트 요소로 전달해요. 소비자가 넘긴 `role`이나 `aria-*`가 엉뚱한 요소에 붙지 않게 해요. | ④ 계약 유지 |

---

## 스타일링 (Vanilla Extract)

### 1. oklch 색상 토큰
색상은 하드코딩하지 않고 `oklch` 기반의 `COLORS` 토큰을 사용해요.
- 위치: `packages/ui/src/styles/tokens/colors.ts`
- 텍스트·보더·솔리드 배경은 `blue` · `red` · `grey`(core 램프), 페이지·카드·hover 배경은 `lightGrey`(surface 램프)를 써요.

> **토큰을 추가·수정하거나 어떤 단계를 쓸지 고민된다면** [ui-tokens.md](./ui-tokens.md)를 열어주세요.
> 램프 체계, 새 색상 추가 방법, 생성 파이프라인(`pnpm build:colors`)이 정리돼 있어요.
> 이미 있는 토큰을 가져다 쓰기만 한다면 이 절만으로 충분해요.

### 2. 크기·간격·타이포 토큰
여백·모서리·글자 크기·굵기도 색상처럼 토큰을 사용해요. 아래 용도에는 px 값을 직접 쓰지 않아요.

| 용도 | 토큰 | 위치 |
|---|---|---|
| 여백·간격 (`padding`, `gap`, `margin`) | `SPACING` | `packages/ui/src/styles/tokens/spacing.ts` |
| 모서리 (`borderRadius`) | `RADII` | `packages/ui/src/styles/tokens/radii.ts` |
| 글자 크기 + 줄 높이 | `getTypography(size)` | `packages/ui/src/styles/foundation/font.ts` |
| 글자 굵기 | `FONT_WEIGHTS` | `packages/ui/src/styles/tokens/typography.ts` |

- `getTypography`는 `fontSize`와 `lineHeight`를 쌍으로 돌려줘요. 글자 크기만 따로 지정하지 말고 스프레드로 함께 적용해요.
- 필요한 값이 토큰에 없다면 하드코딩하지 말고 토큰 추가부터 검토해요. 토큰 체계는 [개발 지침](../personas/developer.md)을 따라요.

### 3. recipe 패턴
컴포넌트의 변형(Variants)은 `recipe` 함수를 이용해 선언적으로 관리해요. 이때, 타입 추론 최적화와 가독성을 위해 스타일 객체를 `as const`로 먼저 선언하는 패턴을 권장해요.

```typescript
// {name}.css.ts
import { recipe } from "@vanilla-extract/recipes";
import { COLORS, FONT_WEIGHTS, getTypography, RADII, SPACING } from "../../styles";

// 1. 스타일 객체를 as const로 별도 선언
export const buttonBase = {
  transition: '0.2s',
  borderRadius: RADII.md,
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
      sm: { padding: `${SPACING['3xs']} ${SPACING['2xs']}`, ...getTypography('xs') },
      md: { padding: `${SPACING['2xs']} ${SPACING.sm}`, ...getTypography('md') },
    }
  },
  // 3. 복합 변형(Compound Variants) 처리
  compoundVariants: [
    {
      variants: { color: 'primary', size: 'sm' },
      style: { fontWeight: FONT_WEIGHTS.bold }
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
