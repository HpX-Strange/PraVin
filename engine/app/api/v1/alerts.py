from uuid import uuid4

from fastapi import APIRouter, HTTPException, status

from app.mocks import alert_triggers, alerts
from app.schemas import AlertEnabledUpdate, AlertPageData, AlertRule, NewAlertInput

router = APIRouter(prefix="/v1/alerts", tags=["alerts"])


@router.get("", response_model=AlertPageData, summary="List alerts and recent triggers")
async def get_alerts() -> AlertPageData:
    return AlertPageData(alerts=alerts, recent_triggers=alert_triggers)


@router.post(
    "",
    response_model=AlertRule,
    status_code=status.HTTP_201_CREATED,
    summary="Create an alert",
)
async def create_alert(payload: NewAlertInput) -> AlertRule:
    channels = [
        channel
        for enabled, channel in (
            (payload.notify_in_app, "in-app"),
            (payload.notify_email, "email"),
        )
        if enabled
    ]
    description = payload.trigger_when.strip()
    if channels:
        description += f", {' and '.join(channels)}"
    alert = AlertRule(
        id=f"alert-{uuid4().hex}",
        title=f"{payload.alert_type} alert for {payload.applies_to}",
        description=description,
        status="Watching",
        enabled=True,
    )
    alerts.insert(0, alert)
    return alert


@router.patch(
    "/{alert_id}",
    response_model=AlertRule,
    summary="Update an alert's enabled state",
)
async def update_alert(alert_id: str, payload: AlertEnabledUpdate) -> AlertRule:
    for index, alert in enumerate(alerts):
        if alert.id == alert_id:
            updated = alert.model_copy(update={"enabled": payload.enabled})
            alerts[index] = updated
            return updated
    raise HTTPException(status_code=404, detail="Alert was not found")


@router.delete(
    "/{alert_id}",
    response_model=AlertRule,
    summary="Delete an alert",
)
async def delete_alert(alert_id: str) -> AlertRule:
    match = next(
        (index for index, alert in enumerate(alerts) if alert.id == alert_id),
        None,
    )
    if match is None:
        raise HTTPException(status_code=404, detail="Alert was not found")
    return alerts.pop(match)
