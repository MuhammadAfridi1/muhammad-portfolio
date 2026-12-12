/* =====================================================================
   SOUNDTRACK — tracks for the header music player.
   Files live in /audio. Nothing plays until a visitor presses play.

   Aurora, Decoherence, Hiraeth: Scott Buckley, released under CC BY 4.0
   (free to use, including commercially, with credit).
   https://www.scottbuckley.com.au/library/
   Technology Ambient Background: Kornevmusic, Pixabay Content License.
   https://pixabay.com/music/
   To add a track: put the MP3 in /audio and add an entry below.
   ===================================================================== */
window.MUSIC = {
  credit: {
    text: 'Music by Scott Buckley (CC BY 4.0) and Kornevmusic (Pixabay)',
    url: 'https://www.scottbuckley.com.au/library/'
  },
  tracks: [
    {
      id: 'aurora',
      title: 'Aurora',
      artist: 'Scott Buckley',
      mood: 'Cinematic, elegant, inspirational',
      note: 'Warm synths and string orchestra that slowly build',
      src: 'audio/aurora.mp3',
      source: 'https://www.scottbuckley.com.au/library/aurora/'
    },
    {
      id: 'decoherence',
      title: 'Decoherence',
      artist: 'Scott Buckley',
      mood: 'Futuristic, mysterious, scientific',
      note: 'Morphing synths, ominous strings and solo viola',
      src: 'audio/decoherence.mp3',
      source: 'https://www.scottbuckley.com.au/library/decoherence/'
    },
    {
      id: 'hiraeth',
      title: 'Hiraeth',
      artist: 'Scott Buckley',
      mood: 'Emotional, peaceful, artistic',
      note: 'Calm synth pads, strings and a yearning solo cello',
      src: 'audio/hiraeth.mp3',
      source: 'https://www.scottbuckley.com.au/library/hiraeth/'
    },
    {
      id: 'technology-ambient',
      title: 'Technology Ambient',
      artist: 'Kornevmusic',
      mood: 'Modern, technological, innovative',
      note: 'Ambient electronic background with a technology feel',
      src: 'audio/technology-ambient.mp3',
      source: 'https://pixabay.com/music/'
    }
  ]
};
