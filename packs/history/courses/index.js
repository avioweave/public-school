// Course registry for the history pack. The engine imports this file
// (pack.json "courses") and reads COURSES, in teaching order. Add a course:
// write courses/<id>/index.js and add it to the list below.
import vaSolElementary from './va-sol-elementary/index.js';
import vaSolMiddle from './va-sol-middle/index.js';
import vaSolHigh from './va-sol-high/index.js';
import testOutLadder from './test-out-ladder/index.js';
import gedSocialStudies from './ged-social-studies/index.js';

export const COURSES = [vaSolElementary, vaSolMiddle, vaSolHigh, testOutLadder, gedSocialStudies];

// Courses shown only with ?dev in the address (work in progress).
export const DEV_COURSES = [];
