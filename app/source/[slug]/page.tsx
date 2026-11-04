import { idsOfType, loadVaultJSON } from "@/lib/vault-json";
import { readFileSync } from "fs";
import path from "path";
import { notFound } from "next/navigation";
import type { VaultNode, GraphData } from "@/lib/types";
import NodeReader from "@/components/NodeReader";
import { wikilinkSlugs } from "@/lib/wikilinks";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return idsOfType("source").map((slug) => ({ slug }));
}

function loadJSON<T>(file: string): T {
  return loadVaultJSON<T>(file);
}


export default async function SourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { nodes } = loadJSON<GraphData>("graph.json");
  const slimNode = nodes.find((n) => n.id === slug && n.type === "source");
  if (!slimNode) notFound();

  // graph.json is content-free — read the source body from sources.json.
  const sources = loadJSON<VaultNode[]>("sources.json");
  const content = sources.find((n) => n.id === slug)?.content ?? "";
  const node: VaultNode = { ...slimNode, content };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  // Only the targets this note links to; the full table is ~16k entries and
  // was being serialized into every page.
  const nodeTypes = new Map<string, string>();
  for (const id of wikilinkSlugs(content)) {
    const t = nodeMap.get(id)?.type;
    if (t) nodeTypes.set(id, t);
  }
  const backlinkedNodes = node.backlinks.flatMap((id) => nodeMap.has(id) ? [nodeMap.get(id)!] : []);

  return <NodeReader node={node} backlinkedNodes={backlinkedNodes} nodeTypes={nodeTypes} />;
}
