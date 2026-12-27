import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }
  const sp = await searchParams;
  const params = new URLSearchParams({ login: "1" });
  for (const key of ["next", "error", "code"] as const) {
    const val = sp[key];
    if (typeof val === "string" && val) {
      params.set(key, val);
    }
  }
  redirect(`/?${params.toString()}`);
}
