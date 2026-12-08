// Chiziqli ikonkalar (dizayndagi bilan bir xil uslub: 24×24, 1.8 qalinlik).
import type { JSX } from 'preact';

type P = { size?: number } & JSX.SVGAttributes<SVGSVGElement>;

function Svg({ size = 22, children, ...rest }: P & { children: JSX.Element | JSX.Element[] }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  );
}

export const IHome = (p: P) => <Svg {...p}><path d="M3.5 10.6 12 3.8l8.5 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.6H9.2v5.6H5A1.5 1.5 0 0 1 3.5 19z" /></Svg>;
export const IBook = (p: P) => <Svg {...p}><path d="M3 5.6c3-1.2 6-1 9 1 3-2 6-2.2 9-1v13c-3-1.2-6-1-9 1-3-2-6-2.2-9-1z" /><path d="M12 6.6v13" /></Svg>;
export const IRepeat = (p: P) => <Svg {...p}><path d="M4.5 11.5a7.5 7.5 0 0 1 13-4.6l1.9 1.8" /><path d="M19.6 4.6v4.3h-4.3" /><path d="M19.5 12.5a7.5 7.5 0 0 1-13 4.6l-1.9-1.8" /><path d="M4.4 19.4v-4.3h4.3" /></Svg>;
export const INote = (p: P) => <Svg {...p}><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M12 8v5" /><path d="M12 16.2v.3" /></Svg>;
export const IUser = (p: P) => <Svg {...p}><circle cx="12" cy="8.2" r="3.8" /><path d="M4.6 20.2c1.4-3.6 4.1-5.4 7.4-5.4s6 1.8 7.4 5.4" /></Svg>;
export const IFlame = (p: P) => <Svg {...p}><path d="M12.2 3c.9 3.3 4.8 5.3 4.8 9.8a5 5 0 0 1-10 0c0-2.6 1.4-4 2.4-5.6.3 1.8 1 2.9 2 3.4-.4-2.8-.2-5.3.8-7.6z" /></Svg>;
export const IClock = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.6V12l2.8 1.8" /></Svg>;
export const IPlay = (p: P) => <Svg {...p}><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" /></Svg>;
export const IStop = (p: P) => <Svg {...p}><rect x="6.5" y="6.5" width="11" height="11" rx="2" /></Svg>;
export const IMic = (p: P) => <Svg {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0" /><path d="M12 17.5V21" /></Svg>;
export const IMute = (p: P) => <Svg {...p}><path d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z" /><path d="M16 9.6l4.8 4.8" /><path d="M20.8 9.6 16 14.4" /></Svg>;
export const ISpeaker = (p: P) => <Svg {...p}><path d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z" /><path d="M15.6 9.2a4 4 0 0 1 0 5.6" /><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" /></Svg>;
export const ISlow = (p: P) => <Svg {...p}><path d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z" /><path d="M15.6 9.2a4 4 0 0 1 0 5.6" /></Svg>;
export const IWarn = (p: P) => <Svg {...p}><path d="M12 4.2 2.8 19.5h18.4z" /><path d="M12 10v4.4" /><path d="M12 17v.3" /></Svg>;
export const IPlus = (p: P) => <Svg {...p}><path d="M12 5.5v13" /><path d="M5.5 12h13" /></Svg>;
export const IClose = (p: P) => <Svg {...p}><path d="M6.5 6.5l11 11" /><path d="M17.5 6.5l-11 11" /></Svg>;
export const ICheck = (p: P) => <Svg {...p}><path d="M5 12.5l4.4 4.4L19 7.4" /></Svg>;
export const IBack = (p: P) => <Svg {...p}><path d="M14.5 5.5 8 12l6.5 6.5" /></Svg>;
export const INext = (p: P) => <Svg {...p}><path d="M9.5 5.5 16 12l-6.5 6.5" /></Svg>;
export const IGear = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2.8v2.4M12 18.8v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7" /></Svg>;
export const ICamera = (p: P) => <Svg {...p}><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2.2h5.6L16.3 7h2.2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="12.8" r="3.4" /></Svg>;
export const IPaste = (p: P) => <Svg {...p}><rect x="5.5" y="4.5" width="13" height="16" rx="2" /><path d="M9 4.5V3.5h6v1" /><path d="M8.8 10h6.4M8.8 13.5h6.4M8.8 17h3.8" /></Svg>;
export const ISpark = (p: P) => <Svg {...p}><path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" /><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></Svg>;
export const ITranslate = (p: P) => <Svg {...p}><path d="M3.5 6h9M8 4v2c0 4-2.2 7-4.5 8.5M5.5 9.5c1.3 2.4 3.4 4 6 4.8" /><path d="M13 20l3.8-9 3.7 9M14.3 17h5" /></Svg>;
export const IChart = (p: P) => <Svg {...p}><path d="M4 20V10M10 20V4M16 20v-7M21 20H3" /></Svg>;
export const ILetters = (p: P) => <Svg {...p}><path d="M3.5 18 8 6l4.5 12M5.2 13.5h5.6" /><path d="M15 11.5a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6zM17.8 8v9.6" /></Svg>;
export const IList = (p: P) => <Svg {...p}><path d="M9 6.5h11M9 12h11M9 17.5h11" /><path d="M4.5 6.5h.2M4.5 12h.2M4.5 17.5h.2" /></Svg>;
export const ILock = (p: P) => <Svg {...p}><rect x="5.5" y="10.5" width="13" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></Svg>;
export const IKey = (p: P) => <Svg {...p}><circle cx="8" cy="14" r="4" /><path d="M11 11l8.5-8.5M16 6l2.5 2.5M14 8l2 2" /></Svg>;
export const IEye = (p: P) => <Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></Svg>;
export const IUp = (p: P) => <Svg {...p}><path d="M6 14.5 12 8.5l6 6" /></Svg>;
export const IDown = (p: P) => <Svg {...p}><path d="M6 9.5l6 6 6-6" /></Svg>;
export const IPen = (p: P) => <Svg {...p}><path d="M4 20l1-4.2L16 4.8a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19z" /><path d="M14 6.8l3.2 3.2" /></Svg>;
export const ITrophy = (p: P) => <Svg {...p}><path d="M8 4.5h8v4.5a4 4 0 0 1-8 0z" /><path d="M8 6.5H4.8c0 3 1.4 4.6 3.6 4.8M16 6.5h3.2c0 3-1.4 4.6-3.6 4.8" /><path d="M12 13v3.5M8.5 20h7M9.5 20l.6-3.5h3.8l.6 3.5" /></Svg>;
export const IDownload = (p: P) => <Svg {...p}><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19.5h14" /></Svg>;
export const IUpload = (p: P) => <Svg {...p}><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M5 19.5h14" /></Svg>;
export const ITrash = (p: P) => <Svg {...p}><path d="M5 7h14M10 7V5h4v2M7 7l.8 12.5h8.4L17 7" /></Svg>;
