import { getAssetUrl } from "@/lib/api";

function JsonBlock({ value }) {
  return (
    <pre className="max-h-80 overflow-auto rounded-md bg-[#24231f] p-3 text-xs leading-5 text-white">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function DocumentDetail({ document, chunks, assets, isLoading, error }) {
  if (!document) {
    return (
      <section className="flex min-h-0 flex-1 items-center justify-center border-l border-[#dedbd2] bg-[#fbfaf7] p-6 text-sm text-[#706b61]">
        Select a document to inspect chunks and assets.
      </section>
    );
  }

  return (
    <section className="min-h-0 flex-1 overflow-y-auto border-l border-[#dedbd2] bg-[#fbfaf7] p-4">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#171717]">
          {document.name || document.filename || document.document_id || document.id}
        </h2>
        <p className="mt-1 text-xs text-[#706b61]">
          {document.document_id || document.id || "No document id"}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {isLoading && (
        <div className="mb-4 rounded-md border border-[#dedbd2] bg-white px-3 py-2 text-sm text-[#706b61]">
          Loading document detail...
        </div>
      )}

      <div className="space-y-4">
        <div className="rounded-md border border-[#dedbd2] bg-white p-3">
          <h3 className="mb-2 text-sm font-semibold">Metadata</h3>
          <JsonBlock value={document} />
        </div>

        <div className="rounded-md border border-[#dedbd2] bg-white p-3">
          <h3 className="mb-2 text-sm font-semibold">Chunks</h3>
          {Array.isArray(chunks) && chunks.length > 0 ? (
            <div className="space-y-2">
              {chunks.map((chunk, index) => (
                <div key={chunk.id || chunk.chunk_id || index} className="rounded-md border border-[#edeae2] p-3">
                  <div className="mb-2 text-xs font-medium text-[#706b61]">
                    {chunk.id || chunk.chunk_id || `chunk-${index + 1}`}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {chunk.text || chunk.content || chunk.page_content || JSON.stringify(chunk)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#706b61]">No chunks returned.</p>
          )}
        </div>

        <div className="rounded-md border border-[#dedbd2] bg-white p-3">
          <h3 className="mb-2 text-sm font-semibold">Assets</h3>
          {Array.isArray(assets) && assets.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {assets.map((asset, index) => {
                const assetId = asset.asset_id || asset.id || asset;
                const imageUrl = getAssetUrl(asset.url || assetId);
                return (
                  <figure key={assetId || index} className="overflow-hidden rounded-md border border-[#edeae2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt={asset.caption || assetId || "Document asset"}
                      className="h-40 w-full object-contain"
                    />
                    <figcaption className="border-t border-[#edeae2] px-2 py-1 text-xs text-[#706b61]">
                      {asset.caption || assetId}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#706b61]">No assets returned.</p>
          )}
        </div>
      </div>
    </section>
  );
}
