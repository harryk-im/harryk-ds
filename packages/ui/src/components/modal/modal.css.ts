import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { COLORS, RADII, SPACING, withOpacity } from "../../styles";

export const overlayStyle = style({
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: withOpacity(COLORS.black, 0.5),
  zIndex: 1000,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

export const modalSize = {
  sm: { maxWidth: "360px" },
  md: { maxWidth: "540px" },
  lg: { maxWidth: "720px" },
} as const;

export const modalContentBase = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  width: "calc(100% - 32px)",
  maxHeight: "90dvh",
  boxSizing: "border-box",
  padding: SPACING["lg"],
  backgroundColor: COLORS.white,
  border: `1px solid ${COLORS.lightGrey[600]}`,
  borderRadius: RADII.xl,
  overflow: "hidden",
} as const;

export const modalContentStyle = recipe({
  base: modalContentBase,
  variants: {
    size: modalSize,
  },
  defaultVariants: {
    size: "md",
  },
});

/**
 * 영역(여백)과 글자색만 정해요. 글꼴·제목·닫기 버튼 배치는 사용처에서 children으로 직접 구성해요.
 */
export const modalHeaderStyle = style({
  flexShrink: 0,
  marginBottom: SPACING["2xs"],
  color: COLORS.black,
});

/** 영역(여백·스크롤)과 글자색만 정해요. 글꼴은 사용처에서 children으로 직접 구성해요. */
export const modalBodyStyle = style({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  marginBlock: SPACING["2xs"],
  color: COLORS.grey[900],
});

/** 영역(여백)과 글자색만 정해요. 글꼴·버튼 정렬·간격은 사용처에서 children으로 직접 구성해요. */
export const modalFooterStyle = style({
  flexShrink: 0,
  marginTop: SPACING["lg"],
  color: COLORS.black,
});
