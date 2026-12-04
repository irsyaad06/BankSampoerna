import { blocksToText } from "@/lib/cms/content-format";
import type { CmsPayload } from "@/lib/cms/types";

export function RevisionContent({ payload }: { payload: CmsPayload }) {
  return <><h3>{payload.title}</h3><p>{payload.summary}</p>{payload.presentation && Object.keys(payload.presentation).length > 0 && <dl className="cms-revision-fields">{Object.entries(payload.presentation).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}{payload.entries && <><p>{payload.entries.length} entri dalam versi ini</p><pre>{JSON.stringify(payload.entries, null, 2).slice(0, 50000)}</pre></>}<pre>{blocksToText(payload.blocks).slice(0, 180000)}</pre></>;
}
