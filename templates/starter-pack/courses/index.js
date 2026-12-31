// Course registry for this pack. The engine imports this file (pack.json
// "courses") and reads COURSES, in teaching order. Add a course: write
// courses/<id>/index.js and add it to the list below.
import colors from './colors/index.js';

export const COURSES = [colors];

// Courses shown only with ?dev in the address (work in progress).
export const DEV_COURSES = [];
