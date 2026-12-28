/**
 * Catch-all so Next serves every path; UI is rendered by TanStack Router in `layout`.
 */
export function generateStaticParams() {
  return [{ slug: [] }];
}

export default function TanStackCatchAllPage() {
  return null;
}
