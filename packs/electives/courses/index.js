// Course registry for the electives pack. The engine imports this file
// (pack.json "courses") and reads COURSES, in teaching order. Add a course:
// write courses/<id>/index.js and add it to the list below.
import typingBasics from './typing-basics/index.js';
import publicSpeakingBasics from './public-speaking-basics/index.js';
import economicsPersonalFinance from './economics-personal-finance/index.js';
import cybersecurityBasics from './cybersecurity-basics/index.js';

export const COURSES = [typingBasics, publicSpeakingBasics, economicsPersonalFinance, cybersecurityBasics];

// Courses shown only with ?dev in the address (work in progress).
export const DEV_COURSES = [];
