# AGENT.md — Mastodon CLI for AI Agents

This document explains how to use the Mastodon CLI as an AI agent.

## Overview

The `mastodon` CLI provides a complete interface to the Mastodon API. Use it to view timelines, post statuses, interact with posts, and manage accounts from the command line.

## Prerequisites

Configure instance and access token (get from Settings > Development > New Application):

```bash
mastodon config set --instance https://mastodon.social --token <access-token>
```

## All Commands

### Config

```bash
mastodon config set --instance <url> --token <token>
mastodon config show
```

### Timeline

```bash
mastodon timeline home                    # Home timeline
mastodon timeline home --limit 50         # More results
mastodon timeline home --json             # JSON output

mastodon timeline public                  # Public timeline
mastodon timeline public --local          # Local instance only
mastodon timeline public --limit 30
```

### Statuses

```bash
mastodon statuses post "Your message"
mastodon statuses post "Private toot" --visibility private
mastodon statuses post "Unlisted" --visibility unlisted

mastodon statuses get <status-id>         # View details
mastodon statuses boost <status-id>       # Boost/reblog
mastodon statuses favorite <status-id>    # Favorite/like
```

Visibility options: `public`, `unlisted`, `private`, `direct`

### Accounts

```bash
mastodon accounts get <account-id>        # View profile
mastodon accounts follow <account-id>     # Follow account
```

## Tips for Agents

1. Always use `--json` when parsing results programmatically
2. Extract status IDs from timeline output to interact with posts
3. The timeline commands return arrays of status objects
4. Account and status IDs are strings (not numbers)
5. Check `config show` to verify you're connected to the right instance
6. Use `--limit` to control how many statuses are fetched (default: 20)
7. Status content may contain HTML tags - strip them for plain text

## JSON Response Structure

Timeline/status object:
```json
{
  "id": "123456",
  "content": "<p>HTML content</p>",
  "account": {
    "username": "user",
    "display_name": "Display Name"
  },
  "favourites_count": 5,
  "reblogs_count": 2,
  "replies_count": 1,
  "created_at": "2024-01-01T12:00:00.000Z",
  "url": "https://..."
}
```

Account object:
```json
{
  "id": "789",
  "username": "user",
  "display_name": "Display Name",
  "followers_count": 100,
  "following_count": 50,
  "statuses_count": 200
}
```
