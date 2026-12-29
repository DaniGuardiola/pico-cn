// What the utilities of Tailwind set, and which ones override others. This follows the default
// config of tailwind-merge (see LICENSE), in a format that compresses well.

/**
 * The sides that each side covers: `px` overrides `ps`, `pe`, `pr` and `pl`. No side means all of
 * them, and the kinds of gradient count as sides of a mask. Borders have a shorter list, because
 * `border-tl` and `border-linear` can only be colors from a theme.
 */
export const sides: Record<string, string> = {
  "": " x y t r b l s e bs be tl tr br bl ss se es ee linear radial conic",
  "border-*": " x y t r b l s e bs be",
  x: "x s e r l",
  y: "y bs be t b",
  s: "s ss es",
  e: "e se ee",
  t: "t tl tr",
  r: "r tr br",
  b: "b br bl",
  l: "l tl bl",
};

/** Capital letters in the patterns of `utilities` stand for these. They can use each other. */
export const patterns: Record<string, string> = {
  A: String.raw`(\[.+]|\(.+\))`, // arbitrary value or variable
  B: String.raw`[\d.]+|L`, // border width
  C: ".+", // color, or anything
  I: "solid|dashed|dotted|double", // line style
  J: "(start|end|center|between|around|evenly|stretch|baseline|normal)(-safe|-last)?", // alignment
  L: String.raw`[[(]length:.+|\[([-+]?[\d.]+[a-z%].*|0|M.+)]`, // arbitrary length
  M: String.raw`(calc|min|max|clamp|round|mod|rem|abs|hypot|--spacing)\(`, // functions that return a length
  N: String.raw`[\d.]+|A`, // number
  P: "(center|top|bottom|left|right)(-(top|bottom|left|right))?", // position
  S: "px|full|auto|N", // spacing
  T: String.raw`[\d.]*(xs|sm|md|lg|xl)`, // t-shirt size
  W: String.raw`T|none|\[(shadow:|(inset_)?-?[\d.]+[a-z]*_).+|\((shadow:|--).+`, // shadow
  Z: "none|screen|min|max|fit|lh|prose|[dls]v[wh]|T|S", // width or height
};

/**
 * Each line is `names=pattern>group,pattern>group`: a class that starts with one of the names, and
 * whose value matches a pattern, belongs to that group. Classes of the same group override each
 * other.
 *
 * - Nothing before `>` means that the name is the whole class.
 * - Without `>group`, the group is the name.
 * - `*` in a name stands for every side, and in a group for the side found in the name.
 * - `*` at the start of a group stands for the name.
 */
export const utilities: string = String.raw`block inline-block inline flex inline-flex table inline-table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row-group table-row flow-root grid inline-grid contents list-item hidden=>display
static fixed absolute relative sticky=>position
visible invisible collapse=>visibility
mask-no-clip=>mask-clip
isolate isolation-auto=>isolation
italic not-italic=>font-style
antialiased subpixel-antialiased=>font-smoothing
underline overline line-through no-underline=>text-decoration
uppercase lowercase capitalize normal-case=>text-transform
lining-nums oldstyle-nums=>figure
proportional-nums tabular-nums=>spacing
diagonal-fractions stacked-fractions=>fraction
sr-only not-sr-only container truncate normal-nums ordinal slashed-zero space-x-reverse space-y-reverse divide-x-reverse divide-y-reverse ring-inset scale-3d translate-none translate-3d touch-pinch-zoom=
top=S>inset:t
right=S>inset:r
bottom=S>inset:b
left=S>inset:l
start=S>inset:s
end=S>inset:e
inset-*=S>inset*
p* m* scroll-m* scroll-p*=S
gap-*=S>gap*
size=Z>size*
w=Z>size:x
h=Z>size:y
min-w max-w min-h max-h inline min-inline max-inline block min-block max-block=screen-T|Z
overflow-*=auto|hidden|clip|visible|scroll>overflow*
overscroll-*=C>overscroll*
rounded-*=|T|none|full|A>rounded*
border=I|hidden|none>border-style,collapse|separate>border-collapse
border-*=|B>border-width*,C>border-color*
z order col-start col-end row-start row-end space-x space-y indent translate-x translate-y translate-z translate tab zoom opacity skew skew-x skew-y rotate rotate-x rotate-y rotate-z scale scale-x scale-y scale-z brightness contrast hue-rotate saturate delay duration underline-offset backdrop-brightness backdrop-contrast backdrop-hue-rotate backdrop-opacity backdrop-saturate line-clamp=first|last|none|initial|S
border-spacing border-spacing-x border-spacing-y outline-offset=px|N
grow shrink grayscale invert sepia backdrop-grayscale backdrop-invert backdrop-sepia=|N
aspect break-after break-before break-inside float clear grid-cols grid-rows grid-flow auto-cols auto-rows font-stretch font-features tracking leading list-image placeholder align whitespace break wrap hyphens bg-blend mix-blend accent caret scrollbar-thumb scrollbar-track scrollbar-gutter appearance pointer-events scheme cursor field-sizing will-change fill perspective ease backface caption box-decoration forced-color-adjust mask-clip mask-origin mask-type mask-radial-at=C
bg-clip bg-origin=border|padding|content|text
columns basis=T|S
flex=(row|col)(-reverse)?>flex-direction,(no)?wrap(-reverse)?>flex-wrap,initial|none|S
col row=auto|span-.+|N
content=none|A,J>align-content
justify items justify-items justify-self self place-content place-items place-self=auto|J
object=P|A>object-position,contain|cover|fill|none|scale-down
box=border|content
select=none|text|all|auto
contain=none|content|strict|A,(inline-)?size>contain-size
contain-layout contain-paint contain-style=
@container=|normal|size|A
text=base|T|L>font-size,left|center|right|justify|start|end>text-align,ellipsis|clip>text-overflow,wrap|nowrap|balance|pretty>text-wrap,C>text-color
font=thin|(extra)?light|normal|medium|(semi|extra)?bold|black|\[(number:|weight:|[^:]+]).*|\((?!family-name:).+>font-weight,C>font-family
list=inside|outside>list-position,disc|decimal|none|A
decoration=I|wavy>decoration-style,auto|from-font|B>decoration-width,C
bg mask=P|[[(](position|percentage):.+|position-A>*-position,(no-)?repeat(-x|-y|-round|-space)?>*-repeat,auto|cover|contain|[[(](length|size|bg-size):.+|size-A>*-size
bg=fixed|local|scroll>bg-attachment,none|radial|conic|(linear|conic)-(to-[tblr]+|N)|radial-A|[[(](image|url)[(:].+|\[([\w-]+-gradient|image-set|cross-fade|element)\(.+>bg-image,C
mask=add|subtract|intersect|exclude>mask-composite,circle|ellipse>mask-shape,alpha|luminance|match>mask-mode,none|A
mask-linear mask-conic mask-radial=N,C>*-size
mask-*-from mask-*-to=[\d.]+%?|\((?!color:).+|\[((?!color:)[\w-]+:|M|var|[-+]?[\d.]|inherit|initial|unset|revert).+>*-position,C
from via to=[\d.]+%|L>*-position,C
divide-x divide-y=|B
divide=I|hidden|none>divide-style,C
outline=I|hidden|none>outline-style,|B>outline-width,C
shadow=inner
shadow drop-shadow=|W,C>*-color
inset-shadow text-shadow=W,C>*-color
ring inset-ring=|B,C>*-color
ring-offset=B,C>*-color
stroke=[\d.]+|L|\[(number:.+|[\d.]+])>stroke-width,C
filter backdrop-filter blur backdrop-blur=|none|T|A
table=auto|fixed>table-layout
transition=|all|colors|opacity|shadow|transform|none|A,C>transition-behavior
animate=none|spin|ping|pulse|bounce|A
perspective-origin origin=P|A
transform=|none|gpu|cpu|A,3d|flat>transform-style,C>transform-box
resize=|none|x|y
scroll=auto|smooth
scrollbar=auto|thin|none
snap=start|end|center|align-none>snap-align,normal|always>snap-stop,none|x|y|both,C>snap-strictness
touch=C
touch-pan=x|left|right>touch-x,C>touch-y`;

/**
 * Each line is `groups=other groups`: the classes of these groups also override the others. A colon
 * at the end stands for every side.
 */
export const overrides: string = `flex=basis grow shrink
place-content=align-content justify
place-items=items justify-items
place-self=self justify-self
font-size=leading
normal-nums=ordinal slashed-zero figure spacing fraction
ordinal slashed-zero figure spacing fraction=normal-nums
line-clamp=display overflow:
truncate=text-overflow overflow: whitespace
sr-only=not-sr-only position size: p: m: overflow: whitespace
not-sr-only=sr-only
border-spacing=border-spacing-x border-spacing-y
translate=translate-x translate-y translate-none
translate-none=translate translate-x translate-y translate-z translate-3d
translate-x translate-y translate-z translate-3d=translate-none
touch=touch-x touch-y touch-pinch-zoom
contain=contain-size contain-layout contain-paint contain-style
contain-size contain-layout contain-paint contain-style=contain
touch-x touch-y touch-pinch-zoom=touch`;
