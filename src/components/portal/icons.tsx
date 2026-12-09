import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

function createIcon(paths: string | string[]) {
  const list = Array.isArray(paths) ? paths : [paths];
  return function Icon({ size = 18, className, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
        {...props}
      >
        {list.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  };
}

export const IconHome = createIcon([
  "M3 10.5L12 3l9 7.5",
  "M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5",
]);

export const IconUsers = createIcon([
  "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
  "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  "M22 21v-2a4 4 0 0 0-3-3.87",
  "M16 3.13a4 4 0 0 1 0 7.75",
]);

export const IconUser = createIcon([
  "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
  "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
]);

export const IconGlobe = createIcon([
  "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
  "M2 12h20",
  "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z",
]);

export const IconSparkles = createIcon([
  "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z",
  "M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z",
]);

export const IconSearch = createIcon([
  "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
  "m21 21-4.35-4.35",
]);

export const IconFileText = createIcon([
  "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z",
  "M14 2v6h6",
  "M16 13H8",
  "M16 17H8",
  "M10 9H8",
]);

export const IconShield = createIcon([
  "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
  "m9 12 2 2 4-4",
]);

export const IconLock = createIcon([
  "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z",
  "M7 11V7a5 5 0 0 1 10 0v4",
]);

export const IconCalendar = createIcon([
  "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z",
  "M16 2v4",
  "M8 2v4",
  "M3 10h18",
]);

export const IconMessageCircle = createIcon([
  "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z",
]);

export const IconWallet = createIcon([
  "M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5",
  "M16 14h.01",
]);

export const IconBuilding = createIcon([
  "M3 21h18",
  "M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16",
  "M9 7h1",
  "M14 7h1",
  "M9 11h1",
  "M14 11h1",
  "M9 15h1",
  "M14 15h1",
  "M10 21v-3a2 2 0 0 1 4 0v3",
]);

export const IconClipboard = createIcon([
  "M9 3h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z",
  "M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2",
  "M9 12h6",
  "M9 16h4",
]);

export const IconKanban = createIcon([
  "M4 4h4v16H4V4Z",
  "M10 4h4v11h-4V4Z",
  "M16 4h4v7h-4V4Z",
]);

export const IconLayers = createIcon([
  "M12 2 2 7l10 5 10-5-10-5Z",
  "m2 17 10 5 10-5",
  "m2 12 10 5 10-5",
]);

export const IconLayout = createIcon([
  "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z",
  "M3 9h18",
  "M9 21V9",
]);

export const IconBookOpen = createIcon([
  "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z",
  "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z",
]);

export const IconTrendingUp = createIcon([
  "m22 7-8.5 8.5-5-5L2 17",
  "M16 7h6v6",
]);

export const IconEye = createIcon([
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z",
  "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
]);

export const IconEyeOff = createIcon([
  "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94",
  "M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19",
  "M1 1l22 22",
]);

export const IconExternalLink = createIcon([
  "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
  "M15 3h6v6",
  "M10 14 21 3",
]);

export const IconChevronDown = createIcon("m6 9 6 6 6-6");
export const IconChevronUp = createIcon("m18 15-6-6-6 6");
export const IconChevronRight = createIcon("m9 18 6-6-6-6");
export const IconArrowLeft = createIcon(["M19 12H5", "m12 19-7-7 7-7"]);
export const IconArrowRight = createIcon(["M5 12h14", "m12 5 7 7-7 7"]);
export const IconArrowUp = createIcon(["M12 19V5", "m5 12 7-7 7 7"]);
export const IconArrowDown = createIcon(["M12 5v14", "m19 12-7 7-7-7"]);
export const IconPlus = createIcon(["M12 5v14", "M5 12h14"]);
export const IconCheck = createIcon("M20 6 9 17l-5-5");
export const IconX = createIcon(["M18 6 6 18", "m6 6 12 12"]);
export const IconMenu = createIcon(["M4 6h16", "M4 12h16", "M4 18h16"]);
export const IconLogOut = createIcon([
  "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
  "m16 17 5-5-5-5",
  "M21 12H9",
]);

export const IconUpload = createIcon([
  "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
  "m17 8-5-5-5 5",
  "M12 3v12",
]);

export const IconImage = createIcon([
  "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  "M9 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  "m21 15-5-5L5 21",
]);

export const IconMonitor = createIcon([
  "M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  "M8 21h8",
  "M12 17v4",
]);

export const IconSmartphone = createIcon([
  "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z",
  "M12 18h.01",
]);

export const IconCommand = createIcon([
  "M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3Z",
]);

export const IconPresentation = createIcon([
  "M2 3h20",
  "M4 3v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3",
  "m12 16-4 5",
  "m12 16 4 5",
]);

export const IconClock = createIcon([
  "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
  "M12 6v6l4 2",
]);

export const IconRefresh = createIcon([
  "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
  "M21 3v5h-5",
  "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
  "M8 16H3v5",
]);

export const IconAlertCircle = createIcon([
  "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
  "M12 8v4",
  "M12 16h.01",
]);

export const IconCheckCircle = createIcon([
  "M22 11.08V12a10 10 0 1 1-5.93-9.14",
  "m9 11 3 3L22 4",
]);

export const IconLink = createIcon([
  "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
  "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
]);

export const IconTrash = createIcon([
  "M3 6h18",
  "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
]);

export const IconEdit = createIcon([
  "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",
  "M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5Z",
]);
