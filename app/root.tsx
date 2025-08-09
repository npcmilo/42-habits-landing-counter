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

export const meta: MetaFunction = () => ([
  { charSet: "utf-8" },
  { title: "Waitlist Counter" },
  { name: "viewport", content: "width=device-width,initial-scale=1" },
]);

export const links: LinksFunction = () => [];

export default function App() {
  return (
    <html lang="en">
      <head>
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
        <LiveReload />
      </body>
    </html>
  );
}
