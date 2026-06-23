# Using gymtracker-plugin with OpenAI Codex CLI

Add to `~/.codex/config.toml` (note: Codex uses TOML, and `env` is a nested table):

```toml
[mcp_servers.gymtracker]
command = "npx"
args = ["-y", "@codin_es/gymtracker-plugin"]
startup_timeout_sec = 30   # npx may download the package on first run

[mcp_servers.gymtracker.env]
GYMTRACKER_URL = "https://gym.example.com"
GYMTRACKER_TOKEN = "paste-your-token-here"
# GYMTRACKER_ALLOW_DELETE = "1"   # opt in to delete tools
```

Verify it's picked up: `codex mcp list`.

Or via the CLI:

```bash
codex mcp add gymtracker \
  --env GYMTRACKER_URL=https://gym.example.com \
  --env GYMTRACKER_TOKEN=paste-your-token-here \
  -- npx -y @codin_es/gymtracker-plugin
```
