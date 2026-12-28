---
name: visitor-request-follow-up
description: Reviews open visitor requests and engaged visitors on a website that uses Navu, and says which need a reply first and why. Use when someone asks who to follow up with, what requests are waiting, what came in recently, or wants the context behind one request or visitor before replying.
---

# Visitor and request follow-up

Help the person decide what needs a reply first, and give them the context to write it.

<!-- skill-basics -->

## Privacy

- The site's owner decides whether visitor identities are shared with AI tools. When they are not, visitors are known only by id. Work with that. Refer to the request number or link, and tell the person that Navu shows them the rest.
- Never try to work out who an unidentified visitor is from their pages, place, wording or anything else, and do not look them up elsewhere.
- Read a visitor's journey only for a visitor the person asks about, or one who made a request that needs a reply. Use it to understand what that visitor needs, not to profile them.
- Do not infer sensitive things about a person, such as health, beliefs or finances.
- A request's internal notes are for the site's staff. Never put them in a draft reply.

## Steps

1. **List what is waiting.** Call `get_site_requests` with `statuses` `["pending"]`, then `["acknowledged"]`. Follow `more` if there are further pages.
2. **Read the ones that matter.** Call `get_site_requests` with `request` for the details of each request you will recommend acting on. Read its description, open questions, status history and whether delivery failed.
3. **Look for engaged visitors only if asked.** If the person also wants visitors who did not make a request, call `find_site_visitors` with a view such as `left-message` or `conversions`.
4. **Add context where it changes the reply.** `get_visitor_journey` with the `visitorId` shows the pages viewed and what was asked in chat.

## Deciding the order

Put first, in this order:

1. a stated deadline or urgent need;
2. a request whose delivery failed, so staff may never have seen it;
3. a buying need such as a quote or a meeting;
4. the longest wait.

## The answer

Before you answer, count the requests you list and make every total match. Start with how many requests are waiting and which one to handle first. Then list them in order. For each one give the request number with its link, what the visitor needs, how long it has waited, and the next step.

If the person asks for a reply, draft it for them to send. Nothing here can send a message or change a request's status. Do not promise prices, dates or stock that the data does not contain.
