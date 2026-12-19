# TOURISM ONE Design System

## Direction

Editorial travel photography, deep forest green, warm off-white, charcoal text, muted earth tones and a restrained clay accent. The interface should feel trustworthy and place-led, not like a generic AI dashboard.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `forest-900` | `#0c281b` | Footer, dark sections |
| `forest-800` | `#123524` | Primary brand and buttons |
| `forest-700` | `#174a32` | Hover and secondary emphasis |
| `cream` | `#fbf8f1` | Page background |
| `sand` | `#efe6d4` | Warm panels and badges |
| `clay` | `#c46a3d` | Accent actions and highlights |
| `gold` | `#c99a3c` | Small dark-background highlights |
| `ink` | `#20241f` | Body text |

Typography uses a Georgia editorial display stack for headings and Inter/system sans for interface text. Cards use `rounded-xl2` (1.25rem), soft green-tinted shadows and consistent borders. Buttons are pill-shaped with primary, accent, outline, ghost and light variants. Inputs share height, radius, focus ring and error treatment.

## Component standards

- `Button`, `Input`, `Textarea`, `Label`, `Card` and `Badge` live in `src/components/ui`.
- Destination cards always show category, district/province, summary and verification status.
- Dashboard modules always show whether they are a preview or integration-pending.
- Empty, loading, error and not-found states provide a next action.
- Interactive controls require visible labels or `aria-label`, keyboard focus and adequate tap size.
- Layouts are mobile-first; navigation collapses below the large breakpoint and dashboards stack their sidebar above content.
