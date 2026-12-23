# CKA Flight Kit AI Tutor

Run `./start.command` from the kit folder. It opens the study UI and a dedicated lab shell, and prepares a local Ollama server used only by this kit. Normal runs do not download models. The first question loads `Qwen3.5 9B Q4_K_M` into memory.

## Chatting From the Study UI

1. Open L07 and click **AI Tutor** in the top-right corner. The current lab and step are selected automatically. From Home or Docs, you can pick any lab manually.
2. Choose Hint, Explain, or Debug. Type your question and click Send or press Cmd+Enter. Pressing Enter alone inserts a newline.
3. For example, ask "Why didn't the Pod restart after a readiness HTTP 404?", then follow up with "What about HTTP 500?". Verify that readiness failures alone do not trigger restarts in either case.
4. Expand the official doc excerpt under the reply to open the source document. Verification commands are read-only examples supplied by the kit. Labs L30 to L33 are Linux VM planning topics, so no command is provided.
5. Switching labs isolates conversations per lab. Returning to the same lab restores its conversation. Chat is locked during the mock exam.

Questions are limited to 1,200 characters. Each turn uses the current lab task, concept, step title, an excerpt from the linked official doc, and up to 3 recent turns from the same lab. Older messages may be trimmed to fit the context limit. Up to 30 turns per lab are shown in the tab. Conversations are not saved to browser storage. Reloading or closing the tab clears chat history, while progress and notes persist in the same browser and file path.

Do not enter tokens, passwords, or real kubeconfig files. The tutor never executes commands against your shell or cluster. Answers can be wrong, so verify them against official docs and live output. This tool is for personal practice only.

## Shutdown and Cleanup

| Action | State afterward |
| --- | --- |
| Close icon (x) or Esc | Hides the drawer while keeping the conversation in this tab. |
| Close browser tab | Requests model memory unload. Even if the request fails, idle models unload about 2 minutes after the last reply. The dedicated server and lab shell stay running. |
| Stop Tutor button | Stops only the AI server and model launched by this kit. To restart, exit the lab shell and run `./start.command` again. |
| `exit` or Ctrl+D in the first shell | Stops the chat server and Ollama process group launched by this run and removes temporary session files. Check Terminal for the shutdown confirmation. |
| Close the Terminal window | Detects termination and runs cleanup. Using `exit` is recommended for a clean shutdown. |

Starting a second shell shares the existing tutor, tied to the lifetime of the first shell. Other Ollama servers, Docker Desktop, the `cka-flight` cluster, practice resources, model files, and your dedicated kubeconfig are preserved. Docker memory may therefore remain in use after exit. Hard power loss or force-killing all processes can skip cleanup.

## Setup and Troubleshooting

- On a new Mac while online, run `./try-9b.command --setup`. Homebrew and Python 3 are required. The model is about 6.6 GB and is not included in the repository or archive.
- For an offline rehearsal, turn off Wi-Fi, Ethernet, and tethering, then run `./start.command` and send the two sample questions above.
- If the tutor cannot connect, confirm the first lab shell is still open and click Reconnect. If your browser blocks local requests, use the standalone screen (`./tutor-9b.command`) after stopping the integrated tutor. The standalone screen handles single questions and stops with Ctrl+C in its Terminal.
- Run `./try-9b.command` to test only the model, or `./start.command --no-ai` to start labs without the tutor.
- If you unzipped the kit into a new folder, run `./connect.command` to reconnect to your existing cluster. Do not share the `runtime/` folder because it holds credentials.

Runtime limits: loopback only, 1 concurrent request, 4,096 context tokens, 768 max output tokens, reasoning mode disabled. If memory pressure remains high, click Stop Tutor.
