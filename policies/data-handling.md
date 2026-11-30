# Data handling

- **Synthetic data only.** Agents use synthetic or anonymized data in tests, evals, examples and experiments. Real personal data never enters prompts, fixtures, logs, Project Brain or eval sets.
- **No production data.** Agents receive exports only when a human prepares them without personal data and secrets, for a specific task.
- **Personal data in features** follows the [`privacy` skill](../.agents/skills/privacy/SKILL.md): minimization, masking, access by role and scope, retention, deletion.
- **Model providers.** Data sent to an external model provider must be allowed by the [model usage policy](model-usage.md) and, for any personal data, by the privacy owner.
- **Agent artefacts.** Handoff reports, council records and Project Brain entries are project documents; they follow the same rules as code (review, no secrets, no personal data). Conversation transcripts are not stored in the repository.
- **Retention.** Brain entries are superseded or archived, not deleted, unless they contain data that must be removed — then a human removes them and rewrites history if required.
