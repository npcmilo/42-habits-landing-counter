import type { LinksFunction, MetaFunction } from "@remix-run/node";
import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "@remix-run/react";
import "./tailwind.css";
import "@fontsource-variable/inter";
import { useMemo } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

export const meta: MetaFunction = () => ([
  { charSet: "utf-8" },
  { title: "Waitlist Counter" },
  { name: "viewport", content: "width=device-width,initial-scale=1" },
]);

export const links: LinksFunction = () => [];

export default function App() {
  const convexUrl = (import.meta.env.VITE_CONVEX_URL as string | undefined) ?? "";
  const isBrowser = typeof document !== "undefined";
  const convex = useMemo(() => {
    if (!isBrowser) return null;
    if (!/^https?:\/\//.test(convexUrl)) return null;
    try {
      return new ConvexReactClient(convexUrl);
    } catch {
      return null;
    }
  }, [isBrowser, convexUrl]);
  return (
    <html lang="en">
      <head>
        <Meta />
        <Links />
      </head>
      <body>
        {convex ? (
          <ConvexProvider client={convex}>
            <Outlet />
          </ConvexProvider>
        ) : (
          <Outlet />
        )}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
