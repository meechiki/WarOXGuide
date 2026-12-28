'use client';

import { bannerLength } from '../lib/themeAssets';

/** Use identical count formatting in the editor and the customer banner. */
export default function BannerTextContent({ text, count }: { text: string; count?: number | string }) {
  if (count === undefined || !text.includes('{count}')) return <>{text}</>;
  const parts = text.split('{count}');
  return <>{parts.map((part, i) => <span key={i}>{i > 0 && <strong style={{
    display: 'inline-block', background: 'linear-gradient(#ffeba8,#f7cf60)',
    border: `${bannerLength(1)} solid #d9a443`, color: '#43240f',
    padding: `0 ${bannerLength(5)}`, borderRadius: bannerLength(5),
    fontWeight: 900, margin: `0 ${bannerLength(2)}`,
  }}>{count}</strong>}{part}</span>)}</>;
}
