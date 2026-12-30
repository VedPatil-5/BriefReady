# Backend setup

The workspace still starts at the existing input screen. Feasibility is checked first, then the user can continue to the brief. Client replies use the same session.

## Configuration

The project root contains `.env.local` with placeholder values. Replace the complete value after the equals sign on line 1 with the Gemini API key, line 2 with the Groq API key, and line 3 with the MongoDB connection URI. Line 4 names the database, initially `briefready`. Values marked `[DUMMY]` are placeholders. The provider endpoints are already defined in `src/lib/gemini.ts`; API keys are not endpoint URLs. Restart the development server after changing configuration.

The hosted providers have age and audience restrictions. Review their current terms before using them. Gemini's API terms require users to be 18 or older and exclude applications likely to be accessed by people under 18. Groq's cloud agreement requires users to be 18 or older.

## Request flow

Gemini starts first. If no usable response arrives within five seconds, Groq starts. A clear failure starts the backup immediately. The first valid response wins and the other request is cancelled. Each provider request has a 20 second timeout.

The feasibility route creates or updates a session in the `sessions` collection. The document contains the original messages, feasibility report, the number of messages used for that report, timestamps and the generated analysis when available. A follow-up uses the same session identifier. Edits to the displayed brief remain in browser storage.

If MongoDB is unavailable, the existing workspace can continue and displays a notice that the database save failed. With dummy provider keys, analysis cannot run until an eligible provider is configured.
