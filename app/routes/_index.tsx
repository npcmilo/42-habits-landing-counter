import Counter from "../components/Counter";

export default function Index() {
  const q = import.meta.env.VITE_CONVEX_COUNT_QUERY as string | undefined;
  return <Counter queryName={q ?? "waitlist:getCount"} />;
}
