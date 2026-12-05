import json
from collections.abc import AsyncIterator
from typing import Literal

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.mocks import chat_answer
from app.schemas import (
    APIModel,
    ChatDoneEvent,
    ChatRequest,
    ChatSourcesEvent,
    ChatStepEvent,
    ChatTokenEvent,
)

router = APIRouter(prefix="/v1/ai", tags=["ai"])


ChatEventName = Literal["step", "token", "sources", "done"]


def encode_event(event: ChatEventName, payload: APIModel) -> str:
    data = json.dumps(payload.model_dump(by_alias=True, exclude_none=True), ensure_ascii=False)
    return f"event: {event}\ndata: {data}\n\n"


@router.post(
    "/chat",
    response_model=None,
    summary="Stream an AI chat response",
)
async def chat(payload: ChatRequest) -> StreamingResponse:
    async def stream() -> AsyncIterator[str]:
        for step in chat_answer.steps or []:
            yield encode_event("step", ChatStepEvent(step=step))
        words = chat_answer.text.split(" ")
        for index, word in enumerate(words):
            token = word if index == 0 else f" {word}"
            yield encode_event("token", ChatTokenEvent(token=token))
        yield encode_event("sources", ChatSourcesEvent(sources=chat_answer.sources or []))
        yield encode_event("done", ChatDoneEvent(session_id=payload.session_id))

    return StreamingResponse(stream(), media_type="text/event-stream")
