"use client";

import { useEffect, useRef, useState } from "react";
import { queryRag } from "@/lib/api";
import { ChatMessage } from "@/components/chat/ChatMessage";

const welcomeMessage = {
  role: "assistant",
  content:
    "Ask a question about an indexed SOP. I will render text and image blocks from the backend response in order.",
  answerBlocks: [],
  sources: [],
  traceId: "",
};

export function ChatPanel({ userEmail }) {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isSending) return;

    setQuestion("");
    setError("");
    setIsSending(true);
    setMessages((current) => [
      ...current,
      { role: "user", content: trimmedQuestion },
    ]);

    try {
      const result = await queryRag(trimmedQuestion, userEmail);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.answer || "",
          answerBlocks: result.answer_blocks || [],
          sources: result.sources_used || [],
          traceId: result.trace_id || "",
        },
      ]);
    } catch (requestError) {
      setError(requestError.message);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "I could not get an answer from the RAG backend. Check the backend health indicator and try again.",
          answerBlocks: [],
          sources: [],
          traceId: "",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
          {messages.map((message, index) => (
            <ChatMessage key={`${message.role}-${index}`} message={message} />
          ))}
          {isSending && (
            <div className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#14a17d] text-xs font-bold text-white">
                AI
              </div>
              <div className="rounded-lg border border-[#dedbd2] bg-white px-4 py-3 text-sm text-[#706b61] shadow-sm">
                Searching SOP chunks and composing the answer...
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </div>

      <div className="border-t border-[#dedbd2] bg-white px-4 py-4">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-4xl items-end gap-3 rounded-lg border border-[#cfcabd] bg-white p-3 shadow-sm"
        >
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSubmit(event);
              }
            }}
            rows={1}
            placeholder="Ask about Item Manager, receiving, packing, QC, or any indexed SOP"
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-[#8d877a]"
          />
          <button
            type="submit"
            disabled={isSending || !question.trim()}
            className="h-9 rounded-md bg-[#24231f] px-4 text-sm font-medium text-white hover:bg-black disabled:bg-[#c9c4b8]"
          >
            Send
          </button>
        </form>
        {error && (
          <div className="mx-auto mt-2 max-w-4xl text-xs text-red-700">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
