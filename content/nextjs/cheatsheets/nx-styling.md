## Global CSS
```css
/* app/globals.css */
body {
  margin: 0;
  background-color: #fdf6ec;
}
```
```jsx
// app/layout.jsx
import "./globals.css";
```
Import once in the root layout; the rules apply to every page. Use `className`, not `class`.

## CSS Modules
```css
/* components/Badge.module.css */
.badge {
  border-radius: 999px;
}
```
```jsx
// components/Badge.jsx
import styles from "./Badge.module.css";

export default function Badge({ text }) {
  return <span className={styles.badge}>{text}</span>;
}
```
| File | Scope |
|---|---|
| `globals.css` | Whole site |
| `Name.module.css` | Only where imported (class names made unique) |

## Fonts
```jsx
// app/layout.jsx
import { Inter, Roboto_Mono } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
const mono = Roboto_Mono({ subsets: ["latin"] });

<body className={inter.className}>...</body>
<code className={mono.className}>npm run dev</code>
```
| Returned key | Use |
|---|---|
| `className` | Put on an element |
| `style` | Inline style alternative |
| `variable` | CSS variable name (pass `variable` option) |

Call font functions at the top level of a file. Spaces in names become `_`.

## Images
```jsx
import Image from "next/image";

<Image src="/images/kayak.jpg" alt="A red kayak on a lake" width={600} height={400} />
```
| Prop | Note |
|---|---|
| `src` | `/...` = file in `public/` |
| `alt` | Required, describes the image |
| `width` / `height` | Required for string `src` (or use `fill`) |
| `preload` | Load the main hero image early (`priority` is deprecated) |

## Folder layout
```text
public/
  images/kayak.jpg      → /images/kayak.jpg
app/
  globals.css
  layout.jsx
components/
  Badge.jsx
  Badge.module.css
```
