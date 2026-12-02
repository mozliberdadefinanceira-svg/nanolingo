// Lovable CDN assets are served under /__l5e/assets-v1/ only on Lovable hosts.
// Resolve them against the published Lovable origin so custom domains (e.g. behind Cloudflare) load them too.
export const ASSET_ORIGIN = "https://nanolingo.lovable.app";
export function assetUrl(url: string): string {
  return url.startsWith("/__l5e/") ? `${ASSET_ORIGIN}${url}` : url;
}
