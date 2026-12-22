export type Incident = {
  name: string;
  title: string;
  briefing: string;
  trigger: string;
  symptom: string;
  logs: [string, string][];
  fixes: [string, string | null][];
  metric: string;
  readings: [string, string, string];
  result: string;
  lesson: string;
  project: string;
  fieldNote: string;
};

// These are invented practice runs. A null failure message marks the working repair.
export const incidents: Incident[] = [
  {
    name: "Hallucination",
    title: "The invented answer",
    briefing:
      "A research assistant answers questions about farm trials. Ask it about a location missing from its notes.",
    trigger: "Ask about Bali",
    symptom: "“Yes, 120 farmers tested the app in Bali.” Can the sources support that?",
    logs: [
      [
        "Question",
        "The user asked if the app was tested in Bali. The name of the island came from the question.",
      ],
      ["Sources", "Two passages retrieved. Both describe a trial in Garut. Neither mentions Bali."],
      ["Prompt", "The assistant must give a definite yes or no, even when the evidence is incomplete."],
    ],
    fixes: [
      [
        "Lower the temperature",
        "The answer is more consistent now, but still unsupported. The prompt forces a guess.",
      ],
      ["Require evidence or say “unknown”", null],
      [
        "Retrieve ten more passages",
        "More text, same gap. There’s no record of Bali in this collection.",
      ],
    ],
    metric: "Unsupported claims",
    readings: ["0", "1", "0"],
    result: "“I can confirm a trial in Garut. I don’t have evidence about Bali.”",
    lesson:
      "An honest gap beats an invented fact. Check that every claim follows from a passage and let the system abstain.",
    project: "socialabs",
    fieldNote: "SociaLabs",
  },
  {
    name: "Agent loop",
    title: "One more search",
    briefing:
      "A report writer needs a file before it can finish. Remove the file from its search index and watch the tool calls.",
    trigger: "Hide the file",
    symptom: "The agent keeps searching. The report is still blank.",
    logs: [
      [
        "Tool calls",
        "Calls 10, 11 and 12 all requested the same missing file with identical arguments.",
      ],
      ["Responses", "The search service responds in 80 ms. All twelve responses say “no match”."],
      ["Limits", "A step ends only when the file is found. There’s no limit on repeated calls."],
    ],
    fixes: [
      [
        "Give the run another minute",
        "The same query runs 30 more times. Waiting doesn’t change the index.",
      ],
      ["Run searches in parallel", "Now several workers are repeating the same failed lookup."],
      ["Stop repeats and request the file", null],
    ],
    metric: "Repeated calls",
    readings: ["0", "12", "0"],
    result: "The agent paused and asked for the missing file. The rest of the report is safe.",
    lesson:
      "Bound the number of tool calls and detect identical attempts. Give the user a way to supply missing information.",
    project: "agent-runtime-agentos",
    fieldNote: "Agent Runtime & AgentOS",
  },
  {
    name: "Cost spike",
    title: "The tenfold bill",
    briefing:
      "Your assistant usually spends 2,000 input tokens per turn. Attach the full conversation history to every request.",
    trigger: "Flood the context",
    symptom: "Traffic is flat. Input usage is suddenly ten times higher.",
    logs: [
      ["Traffic", "100 turns per hour, just like yesterday. The model and its price haven’t changed."],
      [
        "Input",
        "Each turn carries 18,000 tokens of old conversation plus 2,000 tokens relevant to the task.",
      ],
      ["Output", "Replies average 160 tokens. Their length is unchanged."],
    ],
    fixes: [
      ["Send only relevant context", null],
      [
        "Halve the reply length",
        "Shorter replies save some output, but the 20,000 input tokens are still there.",
      ],
      [
        "Add a bigger worker",
        "A faster worker can handle more requests. Each one still sends the entire history.",
      ],
    ],
    metric: "Input tokens / turn",
    readings: ["2k", "20k", "2k"],
    result:
      "The next request contains the current task and selected context. Older messages remain in storage.",
    lesson:
      "Measure input and output separately. Keep the history available, then retrieve only what the next step needs.",
    project: "whatsapp-multi-agent-service",
    fieldNote: "WhatsApp Multi-Agent Service",
  },
  {
    name: "Disconnect",
    title: "The missing preview",
    briefing: "An agent is building a website. Cut the connection just as it saves the last file.",
    trigger: "Pull the plug",
    symptom: "The preview is frozen at 80%. Has the build actually failed?",
    logs: [
      ["Browser", "The last received event was 40. The connection dropped before event 41."],
      ["Worker", "Run 17 finished successfully. Event 41 announced the final preview."],
      ["Storage", "The latest checkpoint has all five files. There’s no active build."],
    ],
    fixes: [
      [
        "Start the build again",
        "A duplicate run begins. The first build already finished, so cancel the duplicate and check its history.",
      ],
      ["Reconnect and replay missed events", null],
      [
        "Wait for the next message",
        "The worker has finished. No new message will arrive without a request for the missing event.",
      ],
    ],
    metric: "Preview synced",
    readings: ["100%", "80%", "100%"],
    result: "Event 41 restored the preview from the saved files. No second build needed.",
    lesson:
      "A dropped connection and a failed job are separate problems. Resume from a known event before retrying work.",
    project: "prompt-to-product-agent-platform",
    fieldNote: "Prompt-to-Product",
  },
];
