# MCP server

[Documentation](README.md) · [Project home](../README.md)

The MCP server lets an MCP client (Claude Code, Claude Desktop or any other) create, review, approve and run
episodes without the Studio. It reads and writes the same `.data` folder, cost ledger and `.env` as the Studio
and the CLI, so an episode started in one shows up in the others.

The server itself is light: it never loads Remotion or the agent runtime. `run_episode` starts the same
background process as `pnpm ys episode run <id>` (as the Studio does) and returns at once; the client follows
the run with `show_episode` and `get_activity`. Episodes created through MCP stop at every approval gate.

## Tools

| Tool | What it does | Cost |
| --- | --- | --- |
| `list_episodes` | Episodes, newest first, with their status; search and status filter | free |
| `show_episode` | Settings, finished stages, the gate it waits for, scenes below the 8/10 bar, last error, output files | free |
| `get_script` | Story title, logline, hook and every scene's narration and visual intent | free |
| `get_activity` | The last lines of the production log | free |
| `estimate_episode` | Estimated cost and time per stage, done and remaining, with warnings | free |
| `create_episode` | A new episode from a topic: language, length, visual mode (vector by default), style pack, budget, switches | free |
| `edit_narration` | Replace a scene's narration before approving the script | free |
| `approve_episode` | Approve the `script`, `concept` or `preview` gate | free |
| `replan_shots` | Re-create the scenes of chosen shots with a note (vector episodes) | Claude calls on the next run |
| `run_episode` | Start production in the background up to the next gate (`until`, `only`, `from` optional) | Claude and paid media APIs within the budget |
| `stop_run` | Stop the running production on this machine; finished steps are kept | free |

A typical session: `create_episode` → `run_episode` (writes the script) → `get_script` → `approve_episode script`
→ `run_episode` (cast and concept) → `approve_episode concept` → `run_episode` (voice, shots, draft review) →
`show_episode` (scenes below the bar) → `approve_episode preview` → `run_episode` (render). Each run writes its
process output to `.data/episodes/<id>/mcp-run.log`.

Writing tools take the episode lock, so they are refused while a run is in progress. Concept drawings, footage
Shorts, YouTube analyses and motion-graphics films are still created in the Studio or with the CLI; the MCP
server can follow and approve them.

## Setup

Install the project first ([Getting started](GETTING_STARTED.md)). The server is started directly with Node
and `tsx`, not through `pnpm`, because the MCP protocol runs on stdout. Replace `/path/to/AI-Video-Factory`
with the absolute path of your clone.

**Claude Code**

```sh
claude mcp add ai-video-factory -e YS_LOCALE=en -- node /path/to/AI-Video-Factory/node_modules/tsx/dist/cli.mjs /path/to/AI-Video-Factory/apps/mcp/src/index.ts
```

**Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "ai-video-factory": {
      "command": "node",
      "args": [
        "/path/to/AI-Video-Factory/node_modules/tsx/dist/cli.mjs",
        "/path/to/AI-Video-Factory/apps/mcp/src/index.ts"
      ],
      "env": { "YS_LOCALE": "en" }
    }
  }
}
```

On Windows use forward slashes or doubled backslashes in the paths.

## Settings

- `YS_LOCALE` (`tr`, `en`, `it`; default `tr`): the language of log lines, errors and estimate notes in tool
  results. It also sets the default narration language of `create_episode` (`it` for Italian, otherwise `tr`;
  pass `lang` to choose).
- `YS_ROOT`: the project folder, when the server file is not inside it.
- The rest comes from the project's `.env`: provider keys, `STORE`, `LEDGER` and so on, as for the CLI.
