# Sandbox security

[Español](Seguridad-del-taller.md) · **English**

The server (*taller*) runs arbitrary code. It is meant for each person to use **on their own machine**, not to be published on the internet.

## Protections

| Risk | Protection |
|---|---|
| Someone on the network uses it | It listens only on `127.0.0.1` |
| Another page open in the browser calls it | It rejects requests whose origin is not the app |
| The code reaches the internet | Java container with `--network none` |
| It exhausts the machine | 256 MB of memory, 2 CPUs, 128 processes and 5 s of run time |
| It writes to disk | Read-only file system and 32 MB of temporary space |
| It gains privileges | Unprivileged user, `--cap-drop ALL` and `no-new-privileges` |
| A SQL challenge damages other databases | Role without superuser, 3 s query limit and in-memory data |

Each Java challenge uses a new container that is deleted at the end. MongoDB shares one container without network, with a new database per challenge.

## What is missing to open it to the internet

A container shares the system kernel with the host, and a kernel bug could let code escape. Unknown users would need stronger isolation (gVisor or lightweight virtual machines), per-person quotas and sign-in.
