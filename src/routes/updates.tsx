import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/updates")({
  component: UpdatesLayout,
});

function UpdatesLayout() {
  return <Outlet />;
}