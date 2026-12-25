# Working with AI agents

[Español](Colaborar-con-agentes.md) · **English**

This project has been developed with the help of AI agents and accepts contributions made with them. The underlying rule: **the agent proposes and a person answers for it**. Whoever opens the pull request understands the change and can explain it.

## How the work flows

```mermaid
flowchart LR
  tarea["A person<br/>defines the task"] --> rama["The agent works<br/>on its branch"]
  rama --> controles["Checks pass"]
  controles --> pr["Pull request"]
  pr --> actions["GitHub Actions"]
  actions --> revision["A person reviews<br/>and merges"]
```

1. **Ask for one thing**, and say what it must meet to be finished.
2. **One branch per agent and per task.** If two work at once, they must not touch the same files; `git worktree` gives each one its own folder.
3. **Ask for the test before the code.** A test written afterwards tends to confirm what is already there.
4. **Read the whole change** before opening the pull request.

## Who decides what

| Action | Agent alone | With permission | Only a person |
|---|:-:|:-:|:-:|
| Read, test and propose changes on its branch | ✓ | | |
| Add dependencies or change ids | | ✓ | |
| Touch the sandbox isolation or the Actions | | ✓ | |
| Merge to `main` and publish | | | ✓ |
| Handle keys and accounts | | | ✓ |

## What to look for in a review

- **Weakened tests:** a lower limit, a deleted test or an excluded file.
- **Extra code:** layers, options or dependencies nobody asked for.
- **Unchecked claims:** the code in a lesson must have been run.
- **Security:** unvalidated input, new permissions or keys.

Automated checks catch a lot, but not whether the change was the one needed.

## Where the rules live

[AGENTS.md](https://github.com/Antomaker/integral/blob/main/AGENTS.md) (in Spanish) is what the agent reads. It holds instructions, not a barrier: what really protects `main` is the checks and the review.
