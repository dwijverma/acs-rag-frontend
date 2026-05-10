import { AnswerBlocks } from "@/components/chat/AnswerBlocks";

export function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <article className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#14a17d] text-xs font-bold text-white">
          AI
        </div>
      )}
      <div className={`max-w-3xl ${isUser ? "ml-10" : "mr-10"}`}>
        <div
          className={`rounded-lg px-4 py-3 text-sm shadow-sm ${
            isUser
              ? "bg-[#24231f] text-white"
              : "border border-[#dedbd2] bg-white text-[#171717]"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-7">{message.content}</p>
          ) : (
            <AnswerBlocks
              blocks={message.answerBlocks}
              fallbackAnswer={message.content}
            />
          )}
        </div>
        {!isUser && (message.sources?.length > 0 || message.traceId) && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#706b61]">
            {message.traceId && (
              <span className="rounded-md border border-[#d6d2c8] bg-[#fbfaf7] px-2 py-1">
                trace {message.traceId}
              </span>
            )}
            {message.sources?.map((source) => (
              <span
                key={source}
                className="rounded-md border border-[#d6d2c8] bg-[#fbfaf7] px-2 py-1"
              >
                source {source}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
