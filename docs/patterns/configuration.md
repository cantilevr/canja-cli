# Configuration

What the tool needs before it calls the API, and where it comes from.

| Setting | From | When it's missing |
|---|---|---|
| `CANJA_API_KEY` | The environment, always; never a flag, so it stays out of shell history and process lists | Exits 2 before calling anything: "Set CANJA_API_KEY to the admin key." |
| The API's address | Built into the tool: production, `https://api.lumeserve.com` | Nothing to set |
| `CANJA_API_URL` | The environment, optional: a local API, or tests | The built-in production address |

- There's no config file and no `canja login`.
- How the key reaches the environment is the machine's own business.
- When the address isn't production, every command first writes `Using <address>` to stderr.
- Once staging exists, `--env` picks between built-in addresses; `CANJA_API_URL` stays the override.
