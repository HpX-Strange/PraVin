import type { ChatMessage } from '../api/types'

export const initialChatQuestion = 'Is my portfolio too concentrated in tech?'

export const mockChatAnswer: ChatMessage = {
  role: 'assistant',
  text: 'Somewhat, yes. Technology is 34% of your equity, above the 25% cap you set. TCS and INFY also move together (correlation 0.81), so holding both adds little diversification.\n\nTrimming about ₹66,200 across the two would bring you close to your cap. The Optimizer has a trade list ready.',
  sources: ['sector weights', 'correlation matrix', 'optimizer rebalance'],
  steps: [
    'Read your holdings',
    'Computed sector weights',
    'Computed the correlation matrix',
    'The language model wrote the summary from those results',
  ],
}

export const suggestedQuestions = [
  'Explain my risk score',
  'Why did I trail Nifty?',
  'Summarize TCS results',
]
