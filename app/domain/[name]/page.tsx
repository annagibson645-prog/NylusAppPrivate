import { redirect } from "next/navigation";
import { domainNames } from "@/lib/vault-json";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return domainNames().map((name) => ({ name }));
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  redirect(`/hubs?domain=${name}`);
}
