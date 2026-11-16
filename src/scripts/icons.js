/**
 * Icon registry with two interchangeable sets:
 *   - "ds"     → Poolar Web DS icon library (ds.polari5.com › Icons & Logos)
 *   - "legacy" → Lucide icons used by the previous prototype
 *
 * Markup uses empty placeholders: <svg data-icon="search" width="16" height="16"></svg>
 * renderIcons() fills them for the active set (html[data-icons]).
 * Icons without a DS equivalent (`ds: null`) render the Lucide version in both
 * sets; they are listed as DS gaps in docs/design-system-notes.md.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

export const ICONS = {
  "menu": {  // DS: Hamburger
    lucide: "<line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\"/><line x1=\"4\" x2=\"20\" y1=\"6\" y2=\"6\"/><line x1=\"4\" x2=\"20\" y1=\"18\" y2=\"18\"/>",
    ds: { viewBox: "0 0 20 16", body: "<path d=\"M0 1C0 0.447715 0.447715 0 1 0H19C19.5523 0 20 0.447715 20 1C20 1.55228 19.5523 2 19 2H1C0.447716 2 0 1.55228 0 1Z\" fill=\"currentColor\"></path><path d=\"M0 15C0 14.4477 0.447715 14 1 14H19C19.5523 14 20 14.4477 20 15C20 15.5523 19.5523 16 19 16H1C0.447716 16 0 15.5523 0 15Z\" fill=\"currentColor\"></path><path d=\"M1 7C0.447715 7 0 7.44772 0 8C0 8.55228 0.447716 9 1 9H19C19.5523 9 20 8.55228 20 8C20 7.44772 19.5523 7 19 7H1Z\" fill=\"currentColor\"></path>" },
  },
  "model": {  // DS: package
    lucide: "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M12 22.2202L21.77 17.3402V6.59027L12 1.78027L2.22998 6.59027V17.3402L12 22.2202Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M2.22998 6.58984L12 11.3899V22.2199\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 22.2199V11.3899L21.77 6.58984\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M21.77 6.58984L12 11.3899L2.22998 6.58984\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "grid": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M3 15h18\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>",
    ds: null,
  },
  "chevron-down": {  // DS: chevron-down
    lucide: "<path d=\"m6 9 6 6 6-6\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M19.64 8.18018L12 15.8201L4.36005 8.18018\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "close": {  // DS: close
    lucide: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M4.57886 4.57666L19.4281 19.4259\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M19.4281 4.58398L4.57886 19.4332\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "panel-left-open": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>",
    ds: null,
  },
  "panel-left-close": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/>",
    ds: null,
  },
  "panel-right-open": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m10 15-3-3 3-3\"/>",
    ds: null,
  },
  "panel-right-close": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m8 9 3 3-3 3\"/>",
    ds: null,
  },
  "chevron-right": {  // DS: chevron-right
    lucide: "<path d=\"m9 18 6-6-6-6\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M8.18005 4.35986L15.8201 11.9999L8.18005 19.6399\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "chevron-left": {  // DS: chevron-left
    lucide: "<path d=\"m15 18-6-6 6-6\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M15.8201 4.35986L8.18005 11.9999L15.8201 19.6399\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "home": {  // DS: home
    lucide: "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M1 12.0001L12 2.83008L23 12.0001\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M19.33 9.25V21.17H14.75V13.83H9.25004V21.17H4.67004V9.25\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "pointer": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<path d=\"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z\"/>",
    ds: null,
  },
  "eye": {  // DS: eye
    lucide: "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M22.5 11.9998C21.3862 13.7734 19.836 15.2316 17.9976 16.2348C16.1592 17.2381 14.0942 17.7528 12 17.7298C9.90581 17.7528 7.84076 17.2381 6.00237 16.2348C4.16398 15.2316 2.61376 13.7734 1.5 11.9998C2.61376 10.2262 4.16398 8.76801 6.00237 7.76478C7.84076 6.76154 9.90581 6.2468 12 6.26978C14.0942 6.2468 16.1592 6.76154 17.9976 7.76478C19.836 8.76801 21.3862 10.2262 22.5 11.9998Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 17.73C15.1646 17.73 17.73 15.1646 17.73 12C17.73 8.83543 15.1646 6.27002 12 6.27002C8.83543 6.27002 6.27002 8.83543 6.27002 12C6.27002 15.1646 8.83543 17.73 12 17.73Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 13.9098C13.0548 13.9098 13.91 13.0546 13.91 11.9998C13.91 10.9449 13.0548 10.0898 12 10.0898C10.9451 10.0898 10.09 10.9449 10.09 11.9998C10.09 13.0546 10.9451 13.9098 12 13.9098Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "fly": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M10.4 21.9a10 10 0 0 0 9.941-15.416\"/><path d=\"M13.5 2.1a10 10 0 0 0-9.841 15.416\"/>",
    ds: null,
  },
  "ruler": {  // DS: ruler-combined
    lucide: "<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M7.23 5.31982H1.5V22.4998H7.23V5.31982Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M22.5 1.5V7.23H7.23V5.32H1.5V1.5H22.5Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M11.05 4.35986V7.22986\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M14.86 4.35986V7.22986\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M18.6801 4.35986V7.22986\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "section": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>",
    ds: null,
  },
  "view-cube": {  // DS: 3D-Viewer
    lucide: "<path d=\"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2\"/><path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"/><path d=\"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M22.5 2.44971H1.5V17.7197H22.5V2.44971Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M4.35999 21.5498H19.64\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 17.73V21.55\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M13.91 6.27002H15.82C16.3266 6.27002 16.8124 6.47125 17.1706 6.82945C17.5288 7.18764 17.73 7.67346 17.73 8.18002V12C17.73 12.5066 17.5288 12.9924 17.1706 13.3506C16.8124 13.7088 16.3266 13.91 15.82 13.91H13.91V6.27002Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M5.31995 6.27002H8.17995C8.68651 6.27002 9.17233 6.47125 9.53052 6.82945C9.88871 7.18764 10.0899 7.67346 10.0899 8.18002C10.0913 8.43122 10.0428 8.68018 9.94726 8.91251C9.85174 9.14484 9.7111 9.35592 9.53348 9.53355C9.35585 9.71117 9.14477 9.85181 8.91244 9.94733C8.68306 10.0416 8.43747 10.0901 8.18953 10.09M8.18953 10.09C8.18634 10.09 8.18314 10.09 8.17995 10.09C8.18314 10.09 8.18634 10.09 8.18953 10.09ZM8.18953 10.09C8.69263 10.0925 9.17459 10.2936 9.53052 10.6494C9.88871 11.0076 10.0899 11.4935 10.0899 12C10.0899 12.5066 9.88871 12.9924 9.53052 13.3506C9.17233 13.7088 8.68651 13.91 8.17995 13.91H5.31995\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "bookmark": {  // DS: Bookmark
    lucide: "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>",
    ds: { viewBox: "0 0 16 16", body: "<path d=\"M3.33333 14C2.96667 14 2.65278 13.8694 2.39167 13.6083C2.13056 13.3472 2 13.0333 2 12.6667V3.33333C2 2.96667 2.13056 2.65278 2.39167 2.39167C2.65278 2.13056 2.96667 2 3.33333 2H12.6667C13.0333 2 13.3472 2.13056 13.6083 2.39167C13.8694 2.65278 14 2.96667 14 3.33333V12.6667C14 13.0333 13.8694 13.3472 13.6083 13.6083C13.3472 13.8694 13.0333 14 12.6667 14H3.33333ZM3.33333 3.33333V12.6667H12.6667V3.33333H11.3333V7.41667C11.3333 7.55 11.2778 7.64722 11.1667 7.70833C11.0556 7.76944 10.9444 7.76667 10.8333 7.7L10.0167 7.2C9.90556 7.13333 9.78889 7.1 9.66667 7.1C9.54445 7.1 9.42778 7.13333 9.31667 7.2L8.5 7.7C8.38889 7.76667 8.27778 7.76944 8.16667 7.70833C8.05556 7.64722 8 7.55 8 7.41667V3.33333H3.33333Z\" fill=\"currentColor\"></path>" },
  },
  "camera-cube": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<polygon points=\"3,8 15,8 21,3 9,3\" fill=\"currentColor\" fill-opacity=\"0.25\"/><polygon points=\"15,8 21,3 21,15 15,20\" fill=\"currentColor\" fill-opacity=\"0.45\"/><polygon points=\"3,8 15,8 15,20 3,20\" fill=\"currentColor\" fill-opacity=\"0.12\"/>",
    ds: null,
  },
  "help": {  // DS: QuestionMark
    lucide: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>",
    ds: { viewBox: "0 0 20 20", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M10.0003 3.33317C6.31843 3.33317 3.33366 6.31794 3.33366 9.99984C3.33366 13.6817 6.31843 16.6665 10.0003 16.6665C13.6822 16.6665 16.667 13.6817 16.667 9.99984C16.667 6.31794 13.6822 3.33317 10.0003 3.33317ZM1.66699 9.99984C1.66699 5.39746 5.39795 1.6665 10.0003 1.6665C14.6027 1.6665 18.3337 5.39746 18.3337 9.99984C18.3337 14.6022 14.6027 18.3332 10.0003 18.3332C5.39795 18.3332 1.66699 14.6022 1.66699 9.99984Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M9.27747 7.91743C9.04701 8.31582 8.53724 8.45195 8.13886 8.2215C7.74047 7.99105 7.60434 7.48128 7.83479 7.08289C8.26579 6.33781 9.07342 5.8335 9.99982 5.8335C11.3805 5.8335 12.4998 6.95278 12.4998 8.3335C12.4998 9.24827 11.9387 9.99515 11.2498 10.4168C10.6965 10.7555 11.0415 11.6668 9.99764 11.6668C9.5374 11.6668 9.16431 11.2937 9.16431 10.8335C9.16431 10.8042 9.16581 10.7753 9.16876 10.7469C9.19187 10.3061 9.38839 9.94753 9.60236 9.68678C9.82833 9.41139 10.1254 9.18659 10.3526 9.05153C11.6165 8.30016 10.075 6.76299 9.27747 7.91743ZM9.99764 12.5002C9.5374 12.5002 9.16431 12.8733 9.16431 13.3335C9.16431 13.7937 9.5374 14.1668 9.99764 14.1668C10.4579 14.1668 10.831 13.7937 10.831 13.3335C10.831 12.8733 10.4579 12.5002 9.99764 12.5002Z\" fill=\"currentColor\"></path>" },
  },
  "hierarchy": {  // DS: LayersTree
    lucide: "<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>",
    ds: { viewBox: "0 0 20 21", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M2.58816 14.2938C2.79398 13.8822 3.29455 13.7153 3.70619 13.9212L10.0002 17.0682L16.2942 13.9212C16.7058 13.7153 17.2064 13.8822 17.4122 14.2938C17.618 14.7055 17.4512 15.2061 17.0395 15.4119L10.3729 18.7452C10.1383 18.8625 9.86211 18.8625 9.6275 18.7452L2.96084 15.4119C2.54919 15.2061 2.38234 14.7055 2.58816 14.2938Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M2.58816 10.1278C2.79398 9.71618 3.29455 9.54933 3.70619 9.75515L10.0002 12.9021L16.2942 9.75515C16.7058 9.54933 17.2064 9.71618 17.4122 10.1278C17.618 10.5395 17.4512 11.04 17.0395 11.2459L10.3729 14.5792C10.1383 14.6965 9.86211 14.6965 9.6275 14.5792L2.96084 11.2459C2.54919 11.04 2.38234 10.5395 2.58816 10.1278Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M9.62732 2.25497C9.86193 2.13767 10.1381 2.13767 10.3727 2.25497L17.0393 5.5883C17.3217 5.72946 17.5 6.01802 17.5 6.33366C17.5 6.6493 17.3217 6.93785 17.0393 7.07901L10.3727 10.4123C10.1381 10.5297 9.86193 10.5297 9.62732 10.4123L2.96066 7.07901C2.67834 6.93785 2.5 6.6493 2.5 6.33366C2.5 6.01802 2.67834 5.72946 2.96066 5.5883L9.62732 2.25497ZM5.19672 6.33366L10 8.7353L14.8033 6.33366L10 3.93202L5.19672 6.33366Z\" fill=\"currentColor\"></path>" },
  },
  "search": {  // DS: SearchBig
    lucide: "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>",
    ds: { viewBox: "0 0 18 18", body: "<mask id=\"mask0_2389_12622\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M0.666016 0.666626H16.8967V16.8975H0.666016V0.666626Z\" fill=\"white\"></path></mask><g mask=\"url(#mask0_2389_12622)\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M8.78185 1.91663C4.99602 1.91663 1.91602 4.99579 1.91602 8.78163C1.91602 12.5675 4.99602 15.6475 8.78185 15.6475C12.5668 15.6475 15.6468 12.5675 15.6468 8.78163C15.6468 4.99579 12.5668 1.91663 8.78185 1.91663ZM8.78185 16.8975C4.30685 16.8975 0.666016 13.2566 0.666016 8.78163C0.666016 4.30663 4.30685 0.666626 8.78185 0.666626C13.2568 0.666626 16.8968 4.30663 16.8968 8.78163C16.8968 13.2566 13.2568 16.8975 8.78185 16.8975Z\" fill=\"currentColor\"></path></g><mask id=\"mask1_2389_12622\" maskUnits=\"userSpaceOnUse\" x=\"13\" y=\"13\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M13.3652 13.7557H17.5519V17.9347H13.3652V13.7557Z\" fill=\"white\"></path></mask><g mask=\"url(#mask1_2389_12622)\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M16.9271 17.9347C16.7679 17.9347 16.6079 17.8739 16.4854 17.7522L13.5488 14.8239C13.3046 14.5797 13.3038 14.1839 13.5479 13.9397C13.7913 13.6939 14.1871 13.6955 14.4321 13.938L17.3688 16.8672C17.6129 17.1114 17.6138 17.5064 17.3696 17.7505C17.2479 17.8739 17.0871 17.9347 16.9271 17.9347Z\" fill=\"currentColor\"></path></g>" },
  },
  "expand-all": {  // DS: ArrowUpDown
    lucide: "<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>",
    ds: { viewBox: "0 0 16 16", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M10.6667 13.9999C10.2985 13.9999 10 13.7014 10 13.3333L10 7.99992C10 7.63173 10.2985 7.33325 10.6667 7.33325C11.0349 7.33325 11.3333 7.63173 11.3333 7.99992L11.3333 13.3333C11.3333 13.7014 11.0349 13.9999 10.6667 13.9999Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M11.1377 13.8047C10.8774 14.0651 10.4553 14.0651 10.1949 13.8047L7.52827 11.1381C7.26792 10.8777 7.26792 10.4556 7.52827 10.1953C7.78862 9.93491 8.21073 9.93491 8.47108 10.1953L10.6663 12.3905L12.8616 10.1953C13.122 9.93491 13.5441 9.93491 13.8044 10.1953C14.0648 10.4556 14.0648 10.8777 13.8044 11.1381L11.1377 13.8047Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M5.33366 8.66667C4.96547 8.66667 4.66699 8.36819 4.66699 8L4.66699 2.66667C4.66699 2.29848 4.96547 2 5.33366 2C5.70185 2 6.00033 2.29848 6.00033 2.66667L6.00033 8C6.00033 8.36819 5.70185 8.66667 5.33366 8.66667Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M4.86193 2.19526C5.12228 1.93491 5.54439 1.93491 5.80474 2.19526L8.4714 4.86193C8.73175 5.12228 8.73175 5.54439 8.4714 5.80474C8.21106 6.06509 7.78895 6.06509 7.5286 5.80474L5.33333 3.60948L3.13807 5.80474C2.87772 6.06509 2.45561 6.06509 2.19526 5.80474C1.93491 5.54439 1.93491 5.12228 2.19526 4.86193L4.86193 2.19526Z\" fill=\"currentColor\"></path>" },
  },
  "building": {  // DS: building-construction
    lucide: "<path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\"/><path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\"/><path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M19.65 22.4998H4.34998V7.19971H10.09L12 11.0198H19.65V22.4998Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M0.52002 22.5H23.48\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M7.21997 14.8501H9.12997\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M7.21997 11.02H9.12997\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M7.21997 18.6699H9.12997\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M11.04 18.6699H12.96\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M14.87 18.6699H16.78\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M11.04 14.8501H12.96\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M14.87 14.8501H16.78\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M6.26001 0.5V7.2\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M17.74 2.41016V10.0701\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 0.5V10.07\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M4.34998 3.37012H12\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 6.24023H19.65\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "focus": {  // DS: ArrowsExpand
    lucide: "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M3.29289 20.7071C2.90237 20.3166 2.90237 19.6834 3.29289 19.2929L9.29289 13.2929C9.68342 12.9024 10.3166 12.9024 10.7071 13.2929C11.0976 13.6834 11.0976 14.3166 10.7071 14.7071L4.70711 20.7071C4.31658 21.0976 3.68342 21.0976 3.29289 20.7071Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M13.2929 10.7071C12.9024 10.3166 12.9024 9.68342 13.2929 9.29289L19.2929 3.29289C19.6834 2.90237 20.3166 2.90237 20.7071 3.29289C21.0976 3.68342 21.0976 4.31658 20.7071 4.70711L14.7071 10.7071C14.3166 11.0976 13.6834 11.0976 13.2929 10.7071Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M3.29289 20.7071C3.10536 20.5196 3 20.2652 3 20L3 15C3 14.4477 3.44772 14 4 14C4.55228 14 5 14.4477 5 15V19H9C9.55228 19 10 19.4477 10 20C10 20.5523 9.55228 21 9 21L4 21C3.73478 21 3.48043 20.8946 3.29289 20.7071Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M20 3C20.5523 3 21 3.44772 21 4V9C21 9.55228 20.5523 10 20 10C19.4477 10 19 9.55228 19 9V5L15 5C14.4477 5 14 4.55228 14 4C14 3.44772 14.4477 3 15 3L20 3Z\" fill=\"currentColor\"></path>" },
  },
  "palette": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\"/>",
    ds: null,
  },
  "file": {  // DS: file
    lucide: "<path d=\"M14.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M20.59 6.27V22.5H3.41003V1.5H15.82L20.59 6.27Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M20.59 6.27V7.23H14.86V1.5H15.82L20.59 6.27Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "cloud-download": {  // DS: Download
    lucide: "<path d=\"M12 13v8l-4-4\"/><path d=\"m12 21 4-4\"/><path d=\"M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284\"/>",
    ds: { viewBox: "0 0 17 17", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M2.5 10.6608L2.5 8.49992C2.5 8.13173 2.79848 7.83325 3.16667 7.83325C3.53486 7.83325 3.83333 8.13173 3.83333 8.49992L3.83333 10.6333C3.83333 11.2043 3.83385 11.5925 3.85837 11.8926C3.88225 12.1848 3.92553 12.3343 3.97866 12.4386C4.10649 12.6895 4.31046 12.8934 4.56135 13.0213C4.66561 13.0744 4.81508 13.1177 5.10736 13.1416C5.40742 13.1661 5.79561 13.1666 6.36667 13.1666H10.6333C11.2044 13.1666 11.5926 13.1661 11.8926 13.1416C12.1849 13.1177 12.3344 13.0744 12.4387 13.0213C12.6895 12.8934 12.8935 12.6895 13.0213 12.4386C13.0745 12.3343 13.1178 12.1848 13.1416 11.8926C13.1662 11.5925 13.1667 11.2043 13.1667 10.6333L13.1667 8.49992C13.1667 8.13173 13.4651 7.83325 13.8333 7.83325C14.2015 7.83325 14.5 8.13173 14.5 8.49992V10.6607C14.5 11.1974 14.5 11.6403 14.4705 12.0011C14.4399 12.3759 14.3742 12.7203 14.2094 13.0439C13.9537 13.5457 13.5457 13.9536 13.044 14.2093C12.7204 14.3741 12.376 14.4398 12.0012 14.4705C11.6404 14.4999 11.1975 14.4999 10.6609 14.4999H6.33913C5.80249 14.4999 5.35958 14.4999 4.99878 14.4705C4.62405 14.4398 4.27958 14.3741 3.95603 14.2093C3.45426 13.9536 3.04631 13.5457 2.79065 13.0439C2.62579 12.7203 2.56008 12.3759 2.52946 12.0011C2.49998 11.6403 2.49999 11.1974 2.5 10.6608Z\" fill=\"currentColor\"></path><path d=\"M6.02876 8.9714C5.76841 8.71106 5.76841 8.28895 6.02876 8.0286C6.28911 7.76825 6.71122 7.76825 6.97157 8.0286L7.8335 8.89052V3.16667C7.8335 2.79848 8.13197 2.5 8.50016 2.5C8.86835 2.5 9.16683 2.79848 9.16683 3.16667V8.89052L10.0288 8.0286C10.2891 7.76825 10.7112 7.76825 10.9716 8.0286C11.2319 8.28895 11.2319 8.71106 10.9716 8.9714L8.97157 10.9714C8.71122 11.2318 8.28911 11.2318 8.02876 10.9714L6.02876 8.9714Z\" fill=\"currentColor\"></path>" },
  },
  "info": {  // DS: InfoNew
    lucide: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>",
    ds: { viewBox: "0 0 20 20", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M10.0001 3.33317C6.31818 3.33317 3.33341 6.31794 3.33341 9.99984C3.33341 13.6817 6.31818 16.6665 10.0001 16.6665C13.682 16.6665 16.6667 13.6817 16.6667 9.99984C16.6667 6.31794 13.682 3.33317 10.0001 3.33317ZM1.66675 9.99984C1.66675 5.39746 5.39771 1.6665 10.0001 1.6665C14.6025 1.6665 18.3334 5.39746 18.3334 9.99984C18.3334 14.6022 14.6025 18.3332 10.0001 18.3332C5.39771 18.3332 1.66675 14.6022 1.66675 9.99984Z\" fill=\"currentColor\"></path><path d=\"M10.0001 5.8335C9.53984 5.8335 9.16675 6.20659 9.16675 6.66683C9.16675 7.12707 9.53984 7.50016 10.0001 7.50016C10.4603 7.50016 10.8334 7.12707 10.8334 6.66683C10.8334 6.20659 10.4603 5.8335 10.0001 5.8335Z\" fill=\"currentColor\"></path><path d=\"M10.8334 10.0002C10.8334 9.53993 10.4603 9.16683 10.0001 9.16683C9.53984 9.16683 9.16675 9.53993 9.16675 10.0002V13.3335C9.16675 13.7937 9.53984 14.1668 10.0001 14.1668C10.4603 14.1668 10.8334 13.7937 10.8334 13.3335V10.0002Z\" fill=\"currentColor\"></path>" },
  },
  "filter": {  // DS: Filters
    lucide: "<path d=\"M3 6h18\"/><path d=\"M7 12h10\"/><path d=\"M10 18h4\"/>",
    ds: { viewBox: "0 0 16 15", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M5.66667 0C4.59588 0 3.69979 0.748006 3.47243 1.75H0V2.75L3.47243 2.75C3.69979 3.75199 4.59588 4.5 5.66667 4.5C6.73746 4.5 7.63355 3.75199 7.86092 2.75L16 2.75V1.75H7.86092C7.63355 0.748006 6.73747 0 5.66667 0ZM4.41667 2.25C4.41667 1.55964 4.97632 1 5.66667 1C6.35703 1 6.91667 1.55964 6.91667 2.25C6.91667 2.94036 6.35703 3.5 5.66667 3.5C4.97632 3.5 4.41667 2.94036 4.41667 2.25Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M10.3333 5.25C9.26253 5.25 8.36645 5.99801 8.13908 7L0 7V8L8.13908 8C8.36645 9.002 9.26254 9.75 10.3333 9.75C11.4041 9.75 12.3002 9.002 12.5276 8H16V7H12.5276C12.3002 5.99801 11.4041 5.25 10.3333 5.25ZM9.08333 7.5C9.08333 6.80964 9.64297 6.25 10.3333 6.25C11.0237 6.25 11.5833 6.80964 11.5833 7.5C11.5833 8.19036 11.0237 8.75 10.3333 8.75C9.64297 8.75 9.08333 8.19036 9.08333 7.5Z\" fill=\"currentColor\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M7.86092 13.25L16 13.25V12.25L7.86092 12.25C7.63355 11.248 6.73747 10.5 5.66667 10.5C4.59588 10.5 3.69979 11.248 3.47243 12.25H0V13.25H3.47243C3.69979 14.252 4.59588 15 5.66667 15C6.73747 15 7.63355 14.252 7.86092 13.25ZM4.41667 12.75C4.41667 12.0596 4.97632 11.5 5.66667 11.5C6.35703 11.5 6.91667 12.0596 6.91667 12.75C6.91667 13.4404 6.35703 14 5.66667 14C4.97632 14 4.41667 13.4404 4.41667 12.75Z\" fill=\"currentColor\"></path>" },
  },
  "message": {  // DS: Message
    lucide: "<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>",
    ds: { viewBox: "0 0 20 20", body: "<path d=\"M10.3301 2.5166C12.1218 2.62889 13.8116 3.39171 15.0811 4.66113C16.3503 5.93046 17.1123 7.61961 17.2246 9.41113C17.3369 11.2029 16.7914 12.9746 15.6904 14.3926C14.5894 15.8104 13.0087 16.7772 11.2451 17.1123C9.60166 17.4246 7.90492 17.1677 6.43164 16.3906L4.50098 16.9375L4.5 16.9365C4.26595 17.0036 4.01818 17.0086 3.78223 16.9482C3.54398 16.8872 3.32625 16.7628 3.15234 16.5889C2.9785 16.4149 2.85489 16.1972 2.79395 15.959C2.73302 15.7207 2.73668 15.4704 2.80566 15.2344L3.35059 13.3076C2.57451 11.835 2.31692 10.1395 2.62891 8.49707C2.96399 6.73349 3.93176 5.15275 5.34961 4.05176C6.76749 2.95083 8.53849 2.40441 10.3301 2.5166Z\" stroke=\"currentColor\" stroke-width=\"1.66667\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7.69531 8.50195H12.0575\" stroke=\"currentColor\" stroke-width=\"1.66667\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7.69531 11.2297H12.0575\" stroke=\"currentColor\" stroke-width=\"1.66667\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>" },
  },
  "save": {  // DS gap: no equivalent yet, Lucide used in both sets
    lucide: "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>",
    ds: null,
  },
  "plus": {  // DS: plus
    lucide: "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M1.5 12H22.5\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12.005 1.50488V22.5049\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
  "check": {  // DS: Check
    lucide: "<path d=\"M20 6 9 17l-5-5\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M17.7071 8.29289C18.0976 8.68342 18.0976 9.31658 17.7071 9.70711L10 17.4142L6.29289 13.7071C5.90237 13.3166 5.90237 12.6834 6.29289 12.2929C6.68342 11.9024 7.31658 11.9024 7.70711 12.2929L10 14.5858L16.2929 8.29289C16.6834 7.90237 17.3166 7.90237 17.7071 8.29289Z\" fill=\"currentColor\"></path>" },
  },
  "xray": {  // DS: vision
    lucide: "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
    ds: { viewBox: "0 0 24 24", body: "<mask id=\"mask0_60_3603\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\"><path d=\"M24 0H0V24H24V0Z\" fill=\"white\"></path></mask><g mask=\"url(#mask0_60_3603)\"><path d=\"M1 7V1H7\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M17 1H23V7\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M1 17V23H7\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M17 23H23V17\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M22 11.9998C20.988 13.757 19.5308 15.2164 17.7753 16.2312C16.0197 17.246 14.0278 17.7803 12 17.7803C9.97225 17.7803 7.98029 17.246 6.22474 16.2312C4.46919 15.2164 3.01203 13.757 2 11.9998C3.01203 10.2427 4.46919 8.78315 6.22474 7.76835C7.98029 6.75355 9.97225 6.21924 12 6.21924C14.0278 6.21924 16.0197 6.75355 17.7753 7.76835C19.5308 8.78315 20.988 10.2427 22 11.9998Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M22 11.9998C20.988 13.757 19.5308 15.2164 17.7753 16.2312C16.0197 17.246 14.0278 17.7803 12 17.7803C9.97225 17.7803 7.98029 17.246 6.22474 16.2312C4.46919 15.2164 3.01203 13.757 2 11.9998C3.01203 10.2427 4.46919 8.78315 6.22474 7.76835C7.98029 6.75355 9.97225 6.21924 12 6.21924C14.0278 6.21924 16.0197 6.75355 17.7753 7.76835C19.5308 8.78315 20.988 10.2427 22 11.9998Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path></g>" },
  },
  "sliders": {  // DS: horizontal-sliders-lines
    lucide: "<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"/><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"/><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"/><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"/><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"/>",
    ds: { viewBox: "0 0 24 24", body: "<path d=\"M7.20996 3.38012L23.5 3.37012\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M0.5 3.37988H4.33\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M19.67 12H23.5\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M0.5 12H16.79\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M13.92 20.6301L23.5 20.6201\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M0.5 20.6299H11.04\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M4.32996 0.5V6.25\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M16.79 9.12012V14.8701\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path><path d=\"M11.04 17.75V23.5\" stroke-width=\"1.5\" strokeMiterlimit=\"10\" stroke=\"currentColor\"></path>" },
  },
};

/** Active icon set ('ds' | 'legacy'), read from <html data-icons>. */
export function getIconSet() {
  return document.documentElement.dataset.icons === 'legacy' ? 'legacy' : 'ds';
}

/** Fill one placeholder <svg data-icon="…"> for the active set. */
export function renderIcon(svg) {
  const def = ICONS[svg.dataset.icon];
  if (!def) return;
  const useDs = getIconSet() === 'ds' && def.ds;
  if (useDs) {
    svg.setAttribute('viewBox', def.ds.viewBox);
    svg.setAttribute('fill', 'none');
    ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach((a) => svg.removeAttribute(a));
    svg.innerHTML = def.ds.body;
  } else {
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', svg.dataset.strokeWidth || '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.innerHTML = def.lucide;
  }
  svg.dataset.iconSet = useDs ? 'ds' : 'legacy';
}

/** Fill every placeholder inside `root` (defaults to the whole document). */
export function renderIcons(root = document) {
  root.querySelectorAll('svg[data-icon]').forEach(renderIcon);
}

/**
 * Markup string for an icon, for use inside template literals.
 * The placeholder is filled by renderIcons() / the MutationObserver in main.js.
 */
export function iconMarkup(name, { size = 16, className = '' } = {}) {
  return `<svg data-icon="${name}" class="icon ${className}" width="${size}" height="${size}" aria-hidden="true"></svg>`;
}

/** Create an icon element (already rendered). */
export function createIcon(name, opts = {}) {
  const tpl = document.createElementNS(SVG_NS, 'svg');
  tpl.dataset.icon = name;
  tpl.setAttribute('class', `icon ${opts.className || ''}`.trim());
  tpl.setAttribute('width', opts.size || 16);
  tpl.setAttribute('height', opts.size || 16);
  tpl.setAttribute('aria-hidden', 'true');
  renderIcon(tpl);
  return tpl;
}
