/** English copy for the `practice` namespace. See ../../README.md. */
export const practice = {
  /** Interview difficulty (the API value stays "entry" / "mid" / "senior"). */
  levels: {
    entry: "Entry",
    mid: "Mid",
    senior: "Senior",
  },
  /** "10 turns" */
  turnsCount: (n: number) => (n === 1 ? "1 turn" : `${n} turns`),
  numberOfTurns: "Number of turns",
  increaseTurns: "Increase number of turns",
  decreaseTurns: "Decrease number of turns",
  /** The optional target job on the practice setup. */
  jobDescriptionField: {
    label: "Target job (optional)",
    helper:
      "Paste the job description and the questions will follow its requirements.",
    placeholder:
      "E.g. Mid-level Backend Developer · Node.js, PostgreSQL, queues…\n\nPaste the whole posting: responsibilities, requirements, nice-to-haves.",
    emptyHint: "No job? Questions follow your résumé.",
    applied: "Questions will follow this job.",
    clear: "Clear",
    clearLabel: "Clear the job description",
    paste: "Paste",
    pasteLabel: "Paste the job description from the clipboard",
    pasteFailed: "Couldn't read the clipboard. Paste into the field instead.",
    /** Screen readers only, once, when the text gets close to the limit. */
    nearLimit: (max: string) => `Close to the ${max} character limit.`,
    limitReached: "Character limit reached.",
  },
  jobDescriptionTooLong: (max: number) =>
    `Job description must be at most ${max} characters.`,
  notAuthenticated: "Not authenticated",
  /** The interview-language selector (the language the AI interviews in). */
  interviewLanguage: {
    label: "Interview language",
    updateFailed: "Failed to update interview language",
  },
  /** /practice: setup panel, history and the chat pane. */
  panel: {
    title: "Practice panel",
    toggleLabel: "practice settings and history",
    backToChat: "Back to chat",
    /** Desktop: fold the panel into a slim rail so the chat gets the room. */
    collapse: "Collapse panel",
    expand: "Expand panel",
    railLabel: "Practice panel shortcuts",
    activeResume: "Active CV",
    loadingResumes: "Loading CVs…",
    resumesLoadFailed: "Failed to load CVs",
    noResumeBefore: "No ready CV found.",
    noResumeLink: "Upload one",
    noResumeAfter: "first to practice.",
    difficulty: "Difficulty Level",
    startNew: "Start New Practice",
    selectResumeFirst: "Please upload and select a CV first.",
    sessionCreated: "New interview session created!",
    createFailed: "Failed to create interview session",
    loadMoreFailed: "Failed to load more sessions",
    loading: "Loading Practice…",
  },
  history: {
    title: "Previous Conversations",
    loading: "Loading sessions…",
    loadFailed: "Failed to load previous sessions",
    emptyTitle: "No previous sessions",
    emptyDescription: "Start a new practice above to build your history.",
    finished: "Finished",
    active: "Active",
    /** "Mid level · 3/10 turns" */
    sessionMeta: (level: string, turn: number, total: number) =>
      `${level} level · ${turn}/${total} turns`,
    deleteLabel: "Delete conversation",
    deleted: "Session deleted",
    deleteFailed: "Failed to delete session",
    loadMore: "Load more",
    deleteTitle: "Delete this conversation?",
    deleteDescription:
      "This will permanently delete the interview session and its messages. This cannot be undone.",
  },
  pane: {
    sessionsUnavailable:
      "Session data could not be loaded. Interview chat is unavailable.",
    resumesUnavailable:
      "Resume data could not be loaded. Starting a new interview is unavailable.",
    emptyTitle: "AI mock interview",
    emptyDescription:
      "Improve your system design and coding communication skills with a real-time AI interviewer.",
    uploadFirst: "Upload your resume PDF first to start practicing.",
    selectOrStart:
      "Select a previous conversation from history or start a new practice in the sidebar panel to begin.",
    goToResumes: "Go to Resumes",
  },
  /** /practice/new */
  newSession: {
    title: "Choose interview level",
    resumeLabel: (name: string) => `Resume: ${name}`,
    resumeStatus: {
      processing: "processing",
      ready: "ready",
      failed: "failed",
    },
    noResumeTitle: "No resume selected",
    noResumeDescription:
      "Choose or upload a resume before starting an interview.",
    chooseResume: "Choose a resume",
    resumeLoadFailedTitle: "Your resume didn't load",
    resumeLoadFailedMessage: "Failed to load the selected resume",
    difficulty: "Difficulty",
    missingResume: "Missing resume. Upload a PDF first.",
    resumeNotReady: "Resume is not ready yet.",
    createFailed: "Failed to create session",
    starting: "Starting…",
    start: "Start interview",
  },
  /** Asked before starting an interview while another is unfinished. */
  openInterview: {
    title: "You have an interview in progress",
    /** "It started 2 days ago." (`when` is a relative time) */
    startedAt: (when: string) => `It started ${when}.`,
    /** Other unfinished interviews besides the one shown. */
    moreOpen: (n: number) =>
      n === 1
        ? "You also have 1 other interview open."
        : `You also have ${n} other interviews open.`,
    finishNote:
      "Ending it now gives you feedback on what you answered so far.",
    continue: "Continue that interview",
    finishAndStart: "End it and start a new one",
    finishing: "Ending…",
    startAnyway: "Start a new one anyway",
    finishFailed: "We couldn't end that interview. Please try again.",
  },
};

export type PracticeMessages = typeof practice;
