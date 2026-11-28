import { useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import useChat from '../../api/useChat'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ChatBubble from '../../components/ui/ChatBubble'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import { initialChatQuestion, suggestedQuestions } from '../../mocks/chat'

function getInitialQuestion(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null || !('question' in state)) {
    return undefined
  }

  const question = state.question
  return typeof question === 'string' && question.trim() ? question : undefined
}

export default function AssistantPage() {
  const location = useLocation()
  const initialQuestion = getInitialQuestion(location.state) ?? initialChatQuestion
  const { messages, isStreaming, error, failedQuestion, sendMessage, clearChat } =
    useChat(initialQuestion)
  const [question, setQuestion] = useState('')
  const steps = messages.at(-1)?.role === 'assistant' ? messages.at(-1)?.steps ?? [] : []

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isStreaming || !question.trim()) {
      return
    }

    sendMessage(question)
    setQuestion('')
  }

  function submitSuggestedQuestion(prompt: string) {
    if (isStreaming) {
      return
    }

    sendMessage(prompt)
    setQuestion('')
  }

  return (
    <div className="flex min-h-[calc(100vh-70px)] flex-col gap-4">
      <header className="flex min-h-[47px] items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink">AI assistant</h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            Ask questions in plain language. Every number comes from the analytics engine.
          </p>
        </div>
        <Button className="shrink-0" onClick={clearChat} variant="secondary">
          New chat
        </Button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2.4fr)_minmax(250px,1fr)]">
        <Card className="flex min-h-[420px] min-w-0 flex-col">
          <div
            aria-label="Chat messages"
            aria-live="polite"
            aria-relevant="additions text"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto"
            role="log"
          >
            {messages.length > 0 ? (
              messages.map((message, index) => (
                <ChatBubble key={`${message.role}-${index}`} message={message} />
              ))
            ) : (
              <EmptyState
                actionLabel="Ask a suggested question"
                message="Start a conversation about your portfolio."
                onAction={() => submitSuggestedQuestion(suggestedQuestions[0])}
              />
            )}
            {error && (
              <ErrorState
                message="The assistant could not generate a response."
                onRetry={() => sendMessage(failedQuestion)}
              />
            )}
          </div>

          <div aria-label="Suggested questions" className="mt-3 flex flex-wrap gap-2" role="group">
            {suggestedQuestions.map((prompt) => (
              <button
                className="min-h-11 rounded-full bg-divider px-3.5 text-sm text-ink-2 hover:bg-[#E3E6EB] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isStreaming}
                key={prompt}
                onClick={() => submitSuggestedQuestion(prompt)}
                type="button"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="mt-auto flex items-center gap-2 pt-3" onSubmit={submitQuestion}>
            <label className="min-w-0 flex-1">
              <span className="sr-only">Ask a question</span>
              <input
                aria-label="Ask a question"
                className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
                disabled={isStreaming}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about your portfolio"
                type="text"
                value={question}
              />
            </label>
            <Button
              className="shrink-0"
              disabled={isStreaming || !question.trim()}
              type="submit"
            >
              Send
            </Button>
          </form>
        </Card>

        <Card className="min-h-[210px]">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">
            How this answer was made
          </h2>
          {steps.length > 0 && (
            <ol className="mt-2 mb-0 list-decimal space-y-2 pl-[18px] text-sm leading-5 text-ink-2">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          {steps.length === 0 && isStreaming && (
            <Skeleton className="mt-2 h-16 w-full rounded" />
          )}
          {steps.length === 0 && !isStreaming && messages.length === 0 && (
            <EmptyState
              actionLabel="Ask a suggested question"
              className="mt-2"
              message="Answer steps appear here as Folio responds."
              onAction={() => submitSuggestedQuestion(suggestedQuestions[0])}
            />
          )}
          <p className="mt-3 mb-0 text-xs leading-[18px] text-muted">
            The model never calculates numbers itself. It only explains results from the analytics
            engine. This is not investment advice.
          </p>
        </Card>
      </div>
    </div>
  )
}
