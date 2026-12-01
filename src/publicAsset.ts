// '/' locally; '/UniParkingBuddy-Web/' when built for GitHub Pages.
export function publicAsset(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new Error('Expected a root-relative public asset path')
  }
  return `${import.meta.env.BASE_URL}${path.slice(1)}`
}
