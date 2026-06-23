# Using gymtracker-plugin with Cursor / Claude Desktop / other JSON clients

These clients use the standard `mcpServers` JSON shape. Put it in:
- Cursor: `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global)
- Claude Desktop: `claude_desktop_config.json`

```json
{
  "mcpServers": {
    "gymtracker": {
      "command": "npx",
      "args": ["-y", "@codin_es/gymtracker-plugin"],
      "env": {
        "GYMTRACKER_URL": "https://gym.example.com",
        "GYMTRACKER_TOKEN": "${env:GYMTRACKER_TOKEN}"
      }
    }
  }
}
```

Cursor supports `${env:VAR}` substitution (shown for the token); Claude Desktop needs the
literal value.
