// Course registry for the math pack. The engine imports this file
// (pack.json "courses") and reads COURSES, in teaching order. Add a course:
// write courses/<id>/index.js and add it to the list below.
import vaSolElementary from './va-sol-elementary/index.js';
import vaSolMiddle from './va-sol-middle/index.js';
import vaSolHigh from './va-sol-high/index.js';
import testOutLadder from './test-out-ladder/index.js';
import gedMathReasoning from './ged-math-reasoning/index.js';

export const COURSES = [vaSolElementary, vaSolMiddle, vaSolHigh, testOutLadder, gedMathReasoning];

// Courses shown only with ?dev in the address (work in progress).
export const DEV_COURSES = [];
