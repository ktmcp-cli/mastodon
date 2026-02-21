![Banner](https://raw.githubusercontent.com/ktmcp-cli/mastodon/main/banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Mastodon CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with Mastodon.

A production-ready command-line interface for [Mastodon](https://joinmastodon.org/) — the decentralized social network. Post statuses, view timelines, boost and favorite posts, follow accounts, and more directly from your terminal.

## Features

- **Timelines** — View home and public timelines
- **Post Statuses** — Create new toots with custom visibility
- **Status Actions** — Boost, favorite, and view status details
- **Account Management** — View profiles and follow accounts
- **Multi-Instance** — Connect to any Mastodon instance
- **JSON output** — All commands support `--json` for scripting
- **Colorized output** — Clean terminal output with chalk

## Installation

```bash
npm install -g @ktmcp-cli/mastodon
```

## Quick Start

```bash
# Configure your instance and access token
# Get a token from: Settings > Development > New Application
mastodon config set --instance https://mastodon.social --token YOUR_ACCESS_TOKEN

# View your home timeline
mastodon timeline home

# Post a status
mastodon statuses post "Hello from the terminal!"

# View public timeline
mastodon timeline public
```

## Commands

### Config

```bash
mastodon config set --instance <url> --token <token>
mastodon config show
```

Get your access token from your Mastodon instance:
1. Go to Settings > Development
2. Create "New Application"
3. Copy the access token

### Timeline

```bash
mastodon timeline home                    # Your home timeline
mastodon timeline home --limit 50         # Get more statuses
mastodon timeline home --json             # JSON output

mastodon timeline public                  # Public timeline
mastodon timeline public --local          # Local instance only
mastodon timeline public --limit 30
```

### Statuses

```bash
mastodon statuses post "Your message here"
mastodon statuses post "Private toot" --visibility private
mastodon statuses post "Unlisted" --visibility unlisted

mastodon statuses get <status-id>         # View status details
mastodon statuses boost <status-id>       # Boost a status
mastodon statuses favorite <status-id>    # Favorite a status
```

Visibility options: `public` (default), `unlisted`, `private`, `direct`

### Accounts

```bash
mastodon accounts get <account-id>        # View account profile
mastodon accounts follow <account-id>     # Follow an account
```

## JSON Output

All commands support `--json` for structured output:

```bash
mastodon timeline home --json | jq '.[0].content'
mastodon statuses get 123456 --json | jq '.favourites_count'
mastodon accounts get 789 --json | jq '{username, followers: .followers_count}'
```

## Multiple Instances

Switch between instances by reconfiguring:

```bash
mastodon config set --instance https://mastodon.social --token TOKEN1
mastodon timeline home

mastodon config set --instance https://fosstodon.org --token TOKEN2
mastodon timeline home
```

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts
- **Portable** — Works on any machine with Node.js

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
