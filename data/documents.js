/* =====================================================================
   WORKSPACE — no database needed.

   HOW TO ADD A DOCUMENT
   1. Put the PDF in the /pdfs folder (or a sub-folder such as
      /pdfs/Data Structures/ — the folder name becomes its category).
   2. Commit & push (or "Add file → Upload files" on GitHub).
   That's it. The Workspace page lists the /pdfs folder of the GitHub
   repo automatically, makes a title from the file name and renders
   a live thumbnail.

   OPTIONAL: give a file a nicer title, category or description by
   adding an entry to `documents` below. Entries whose file is not in
   the repo listing are still shown (useful when testing locally).
   ===================================================================== */

window.WORKSPACE_CONFIG = {
  github: {
    owner: 'MuhammadAfridi1',
    repo: 'muhammad-portfolio',
    branch: 'main',
    folder: 'pdfs'
  },

  // Files in /pdfs that should never be listed
  ignore: ['README.md', '.gitkeep'],

  documents: [
    /* Example:
    {
      file: 'pdfs/programming.pdf',
      title: 'Introduction to Programming',
      category: 'Programming',
      description: 'Lecture notes, week 1–4'
    },
    */
  ]
};
