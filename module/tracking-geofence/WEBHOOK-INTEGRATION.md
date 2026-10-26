# Geofence Webhook Integration

This document describes how Navirec can send geofence notifications to our API.
The API stores each accepted request as a received event for later processing;
it does not currently update tracking records or process the geofence event.

## Endpoint

```text
POST https://ng_supporting_api.dcctz.com/v1/api/geofence/events
```

The application route is `/api/geofence/events`. Confirm that the production
gateway maps the public `/v1/api/geofence/events` URL above to this application
route before sending this document to Navirec. The `/v1` prefix is not defined
by the application route itself.

The endpoint accepts JSON over HTTPS.

## Authentication and tenant

Every request must include these headers:

| Header | Required | Description |
| --- | --- | --- |
| `X-Webhook-Key` | Yes | Shared secret provided securely by our team. |
| `X-Domain` | Yes | Tenant domain used to resolve the customer's database. Our team must confirm the exact value. |
| `Content-Type` | Yes | Set to `application/json`. |

The webhook key must be sent as a header, not in the URL or request body. Do not
include it in logs or share it over email or chat. Requests without a valid key
are rejected.

## Request body

Send one notification per request as a JSON object. The API stores the complete
request body without interpreting or validating the event's properties. The
event format and properties may vary; there is no fixed schema for the event
data.

If present, top-level `id` and `topic` values must be strings of at most 100
characters or `null`. These values are copied to the log record's `event_id`
and `topic` columns. All other properties and values are provider-defined and
are stored as part of the complete JSON body.

Example (illustrative only; actual event properties and values are
provider-defined):

```json
{
  "id": "notification-uuid",
  "topic": "notification",
  "payload": {
    "provider-defined-property": "provider-defined-value"
  }
}
```

The example does not define or limit the event schema. Send the actual
notification body as JSON.

## Example request

```bash
curl --request POST \
  --url "https://ng_supporting_api.dcctz.com/v1/api/geofence/events" \
  --header "X-Webhook-Key: <key-provided-securely-by-our-team>" \
  --header "X-Domain: <tenant-domain-confirmed-by-our-team>" \
  --header "Content-Type: application/json" \
  --data '{
    "id": "notification-uuid",
    "topic": "notification",
    "payload": {
      "provider-defined-property": "provider-defined-value"
    }
  }'
```

Replace the example body with the actual JSON object sent by Navirec; the
provider-defined property shown here is only a placeholder.

The URL above is the currently documented public URL and must be verified with
our API/infrastructure team before production use.

## Responses

### Stored successfully

HTTP `200`

```json
{
  "success": true,
  "message": "Geofence event received",
  "id": 123
}
```

`id` is the database log row ID. A successful response means the request was
stored; it does not mean that the event has been processed.

### Errors

| HTTP status | Meaning | Suggested action |
| --- | --- | --- |
| `400` | Invalid request body or tenant database could not be resolved. | Correct the request or confirm the `X-Domain` value with our team. |
| `401` | Missing/invalid webhook key or missing `X-Domain` header. | Check the required headers and ask our team to confirm the key/domain. |
| `500` | Tenant configuration or database insert failed. | Retry later with bounded backoff for transient failures; contact our team if failures persist. |

Do not repeatedly retry `400` or `401` responses without correcting the
request. For a `500` or network timeout, retry with a bounded backoff and
contact our team if failures persist.

## Go-live details to confirm

Before production integration, our team and Navirec must confirm:

- Production and test public URLs, including whether the gateway routes the
  `/v1` prefix to the application's `/api/geofence/events` route.
- The exact `X-Domain` value for each tenant.
- The webhook key, exchanged through a secure channel.
- That the `dbo.third_party_geofence_tracking_logs` table and its required
  constraints exist in each tenant database.

The current implementation records notifications with source `NAVIREC` and
status `RECEIVED`. Internal processing will be implemented separately.
