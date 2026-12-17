---
"@harryk-ds/ui": minor
---

Redesign `Modal` so that `Modal.Header`, `Modal.Body` and `Modal.Footer` only define areas. The modal now has 24px padding around its content, a 16px corner radius (`RADII.xl`) and a 1px `lightGrey[600]` border that also keeps its edge visible in Windows high contrast mode. Each area sets only its spacing and text color: black for the header and footer, `grey[900]` for the body. The body still scrolls on its own when the content is taller than the screen.

The areas no longer set font size, weight or layout. `Modal.Header` used to make its content bold 18px text in a row, and `Modal.Footer` used to right-align its children with an 8px gap; now both render their children as-is. Use `Heading` for the title and `Paragraph` for body text, and wrap buttons in your own layout, e.g. `<div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>`.
