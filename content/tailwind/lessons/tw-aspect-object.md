---
title: Aspect Ratio & Object Fit
kind: theory_practice
xp: 10
---
=== theory
Prevent squished thumbnails or layout shifts with `aspect-*` and `object-*`:
- `aspect-video` locks a `16 / 9` ratio
- `aspect-square` locks `1 / 1`
- `object-cover` fills the frame cleanly without distortion (`object-contain` preserves the full image)
=== task
Style the video thumbnail and square avatar icon:
1. Give `.thumb` `w-full`, `aspect-video`, and `object-cover`.
2. Give `.thumb-square` `w-20`, `aspect-square`, and `object-cover`.
=== hint
Notice `aspect-video` sets `aspect-ratio: 16 / 9` and `object-cover` sets `object-fit: cover`.
=== starter
<img class="thumb" src="https://example.com/poster.jpg" alt="Course preview" />
<img class="thumb-square rounded-full" src="https://example.com/avatar.jpg" alt="Author" />
=== solution
<img class="thumb w-full aspect-video object-cover" src="https://example.com/poster.jpg" alt="Course preview" />
<img class="thumb-square w-20 aspect-square object-cover rounded-full" src="https://example.com/avatar.jpg" alt="Author" />
=== tests
expr | Video thumbnail uses aspect-video and object-cover | twProp(".thumb", "width") === "100%" && twProp(".thumb", "aspect-ratio") === "16 / 9" && twProp(".thumb", "object-fit") === "cover"
expr | Square image uses aspect-square and object-cover | twProp(".thumb-square", "aspect-ratio") === "1 / 1" && twProp(".thumb-square", "object-fit") === "cover"
