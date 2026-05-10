import { getAssetUrl } from "@/lib/api";

export function AnswerBlocks({ blocks, fallbackAnswer }) {
  const normalizedBlocks =
    Array.isArray(blocks) && blocks.length > 0
      ? blocks
      : fallbackAnswer
        ? [{ type: "text", content: fallbackAnswer }]
        : [];

  if (normalizedBlocks.length === 0) {
    return <p className="text-sm text-[#706b61]">The backend returned no answer.</p>;
  }

  return (
    <div className="space-y-3">
      {normalizedBlocks.map((block, index) => {
        if (block.type === "image") {
          const imageUrl = getAssetUrl(block.url || block.asset_id);
          return (
            <figure key={`${block.type}-${index}`} className="overflow-hidden rounded-md border border-[#dedbd2] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={block.caption || "SOP reference image"}
                className="max-h-[420px] w-full object-contain"
              />
              {block.caption && (
                <figcaption className="border-t border-[#edeae2] px-3 py-2 text-xs text-[#6f6a60]">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        return (
          <p key={`${block.type}-${index}`} className="whitespace-pre-wrap leading-7">
            {block.content}
          </p>
        );
      })}
    </div>
  );
}
