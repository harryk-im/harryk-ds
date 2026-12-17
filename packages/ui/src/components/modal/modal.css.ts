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

export const modalHeaderStyle = style({
  flexShrink: 0,
  marginBottom: SPACING["2xs"],
  color: COLORS.black,
});

export const modalBodyStyle = style({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  marginBlock: SPACING["2xs"],
  color: COLORS.grey[900],
});

export const modalFooterStyle = style({
  flexShrink: 0,
  marginTop: SPACING["lg"],
  color: COLORS.black,
});
