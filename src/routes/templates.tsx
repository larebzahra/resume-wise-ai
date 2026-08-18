import { createFileRoute, redirect } from "@tanstack/react-router";

/** Legacy path — templates now live at /resume-templates. */
export const Route = createFileRoute("/templates")({
  beforeLoad: () => {
    throw redirect({ to: "/resume-templates", replace: true });
  },
});
