---
name: site-performance-review
description: Reviews how a website that uses Navu performed over a period and what changed, covering visitors, high-value visitors, new contacts, chat use, channels, top pages and campaigns. Use when someone asks how their site is doing, wants a weekly or monthly review, asks why traffic or conversions moved, or wants to compare two periods.
---

# Site performance review

Tell the person how their site did, what changed, and what most likely explains it.

<!-- skill-basics -->

## Steps

1. **Set the periods.** Use the period asked for. Otherwise use the last 30 days. Compare with the period of the same length just before it.
2. **Read both periods.** Call `get_site_summary` once for each, with `startDate` and `endDate`. Compare `home.metrics`. Some figures in the result cover a fixed 30 days whatever dates are given (`siteSummary` and `home.basicData`), so do not compare those between periods.
3. **Look at the trend.** Call `get_site_chart` for the series that matter most, normally `visitors`, `hv` and `conversions`. Use `noDataBefore` to spot a period that began before Navu was collecting data. Do not treat the last point as a fall when its day or week is unfinished.
4. **Find what drove the change.** For each notable movement, look for where it came from:
   - channels: compare the channel counts in the two summaries;
   - campaigns: `get_site_top_campaigns` for both periods;
   - pages: `get_site_top_pages` for both periods;
   - one channel, campaign, page or audience over time: `get_site_metric` with the matching `scope`.
5. **Add the visitor mix only if it helps.** `get_site_visitor_breakdown` shows countries, devices and channels as shares of recent visitors. It has no date range, so it cannot explain a change between periods.

## Judging what you find

- Small counts move a lot by chance. Give the counts next to any percentage, and do not call a change meaningful when only a few visitors are behind it.
- Page and campaign rankings use the 25,000 most recent pageviews or landings in the period. On a busy site over a long period, say that they cover its later part.
- `convertedVisitors` counts visitors who are contacts, whenever they became one. It is not the number who converted in the period.
- Separate what the data shows from what you infer. "Organic search fell by 400 visitors, most of the total drop" is shown. "Rankings probably slipped" is a guess, and should be worded as one.

## The answer

Start with one or two sentences that say how the period went. Then give:

1. a short table of the main numbers: this period, the one before, and the change;
2. the two to four changes that matter, each with its likely cause and the evidence;
3. what to do or look at next, only where the data supports it.

Leave out metrics that did not move and do not matter.
