import { createFileRoute, redirect } from '@tanstack/react-router';

// Keep existing bookmarks working; the authenticated parent still protects this URL.
export const Route = createFileRoute('/_authenticated/owner')({
  beforeLoad: () => { throw redirect({ to: '/admin', replace: true }); },
});