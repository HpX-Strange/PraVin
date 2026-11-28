import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from './types'
import { mockChatAnswer } from '../mocks/chat'
import { isMockFailureEnabled } from './mockDelay'

const wordDelay = 40
const stepDelay = 240

export default function useChat(initialQuestion?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(false)
  const [failedQuestion, setFailedQuestion] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestRef = useRef(0)
  const activeRef = useRef(false)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const sendMessage = useCallback(
    (question: string) => {
      const trimmedQuestion = question.trim()
      if (!trimmedQuestion || activeRef.current) {
        return
      }

      activeRef.current = true
      const requestId = ++requestRef.current
      setError(false)
      setFailedQuestion(trimmedQuestion)
      setIsStreaming(true)
      setMessages((current) => [
        ...current,
        { role: 'user', text: trimmedQuestion },
        { role: 'assistant', text: '' },
      ])

      if (isMockFailureEnabled()) {
        activeRef.current = false
        setIsStreaming(false)
        setError(true)
        return
      }

      const paragraphBreak = '\u0000'
      const words = mockChatAnswer.text
        .replace(/\n\n/g, `${paragraphBreak} `)
        .split(/\s+/)
      let wordIndex = 0

      const appendToLatestAssistant = (update: (message: ChatMessage) => ChatMessage) => {
        setMessages((current) =>
          current.map((message, index) =>
            index === current.length - 1 && message.role === 'assistant'
              ? update(message)
              : message,
          ),
        )
      }

      const streamNextWord = () => {
        if (requestId !== requestRef.current) {
          return
        }

        if (wordIndex < words.length) {
          const text = `${words.slice(0, wordIndex + 1).join(' ').replaceAll(
            `${paragraphBreak} `,
            '\n\n',
          )}${
            wordIndex < words.length - 1 ? ' ' : ''
          }`
          appendToLatestAssistant((message) => ({ ...message, text }))
          wordIndex += 1
          timerRef.current = setTimeout(streamNextWord, wordDelay)
          return
        }

        appendToLatestAssistant((message) => ({
          ...message,
          sources: mockChatAnswer.sources,
        }))

        let stepIndex = 0
        const appendNextStep = () => {
          if (requestId !== requestRef.current) {
            return
          }

          if (stepIndex < (mockChatAnswer.steps?.length ?? 0)) {
            const steps = mockChatAnswer.steps ?? []
            appendToLatestAssistant((message) => ({
              ...message,
              steps: steps.slice(0, stepIndex + 1),
            }))
            stepIndex += 1
            timerRef.current = setTimeout(appendNextStep, stepDelay)
            return
          }

          activeRef.current = false
          setIsStreaming(false)
          timerRef.current = null
        }

        timerRef.current = setTimeout(appendNextStep, stepDelay)
      }

      timerRef.current = setTimeout(streamNextWord, wordDelay)
    },
    [],
  )

  const clearChat = useCallback(() => {
    requestRef.current += 1
    activeRef.current = false
    clearTimer()
    setIsStreaming(false)
    setError(false)
    setFailedQuestion('')
    setMessages([])
  }, [clearTimer])

  useEffect(() => {
    const kickoff = setTimeout(
      () => sendMessage(initialQuestion?.trim() || 'Is my portfolio too concentrated in tech?'),
      0,
    )
    return () => clearTimeout(kickoff)
  }, [initialQuestion, sendMessage])

  useEffect(
    () => () => {
      requestRef.current += 1
      activeRef.current = false
      clearTimer()
    },
    [clearTimer],
  )

  return { messages, isStreaming, error, failedQuestion, sendMessage, clearChat }
}
