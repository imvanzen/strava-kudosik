export const STRAVA_ORANGE = '#FC5200';

/** Official Strava filled kudos (thumbs-up) path. Extra viewBox inset keeps the outline stroke from clipping. */
export const KUDOS_ICON_PATH =
  'M14.625 10.96V9.5l.275-.338A1.94 1.94 0 0013.394 6H8.6l.496-4.055A1.735 1.735 0 007.374 0a.578.578 0 00-.527.34l-2.5 5.556a.667.667 0 01-.184.24L1.243 8.55A.667.667 0 001 9.064v3.603C1 13.403 1.597 14 2.333 14h1.468l1.163.776c.219.146.477.224.74.224h6.171A2.125 2.125 0 0014 12.875v-.395l.112-.13c.331-.387.513-.88.513-1.39z';

export const KUDOS_ICON_VIEWBOX = '-1.5 -1.5 19 19';

export type KudosIconPathProps = {
  d: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeLinejoin: 'round';
};

export const getKudosIconPathProps = (filled: boolean): KudosIconPathProps => ({
  d: KUDOS_ICON_PATH,
  fill: filled ? STRAVA_ORANGE : 'none',
  stroke: STRAVA_ORANGE,
  strokeWidth: filled ? 0 : 1.15,
  strokeLinejoin: 'round',
});
