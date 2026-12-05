type ApiErrorResponse = {
  error: {
    code: string
    message: string
    details: unknown
  }
}

export class ApiError extends Error {
  readonly code: string
  readonly details: unknown
  readonly status: number

  constructor(
    message: string,
    code: string,
    details: unknown,
    status: number,
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
    this.status = status
  }
}

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
let devTokenPromise: Promise<string> | undefined

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false
  }

  const error = value.error
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string' &&
    'message' in error &&
    typeof error.message === 'string' &&
    'details' in error
  )
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    throw new ApiError(
      'The API returned an invalid JSON response.',
      'INVALID_RESPONSE',
      undefined,
      response.status,
    )
  }
}

async function requestDevToken(): Promise<string> {
  const response = await fetch(`${apiUrl}/v1/auth/dev-token`, { method: 'POST' })
  const body: unknown = await readJson(response)

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiError(
        body.error.message,
        body.error.code,
        body.error.details,
        response.status,
      )
    }

    throw new ApiError(
      response.statusText || 'The development token request failed.',
      'HTTP_ERROR',
      undefined,
      response.status,
    )
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('accessToken' in body) ||
    typeof body.accessToken !== 'string' ||
    !('tokenType' in body) ||
    body.tokenType !== 'bearer'
  ) {
    throw new ApiError(
      'The API returned an invalid development token response.',
      'INVALID_RESPONSE',
      undefined,
      response.status,
    )
  }

  return body.accessToken
}

async function getAccessToken(): Promise<string | undefined> {
  if (!import.meta.env.DEV) {
    return undefined
  }

  devTokenPromise ??= requestDevToken()
  return devTokenPromise
}

export async function apiGet<T>(path: string): Promise<T> {
  const headers = new Headers()
  const token = await getAccessToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${apiUrl}${path}`, { headers })
  const body: unknown = await readJson(response)

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiError(
        body.error.message,
        body.error.code,
        body.error.details,
        response.status,
      )
    }

    throw new ApiError(
      response.statusText || 'The API request failed.',
      'HTTP_ERROR',
      undefined,
      response.status,
    )
  }

  return body as T
}
