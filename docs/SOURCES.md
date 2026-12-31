# Course sources

**AvioWeave Public School is a working codename, not yet confirmed by Lewis Moten.**

Every course in this repo is a study aid for what Virginia expects on its math Standards of
Learning (SOL), or what the GED exam expects on Mathematical Reasoning. **This is not a substitute
for school, a diploma, the GED exam itself, or Virginia's required homeschool annual assessment**
(Code of Virginia \u00a7 22.1-254.1).

## Elementary math (K-5 Virginia SOL) \u2014 `packs/math/courses/va-sol-elementary/`

Sourced live (fetched Dec 2026, not from memory) from the Virginia Department of Education's own
published document: **"Mathematics Standards of Learning for Virginia Public Schools" (August
2023)**, adopted by the Virginia Board of Education on August 31, 2023 and fully implemented
2024-2025. Index page:
https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics
(the PDF itself sits behind that department's document host; a Wayback Machine snapshot taken
2024-11-13 was used to read it, since the live host's edge network returned a 403 to automated
fetches during this work \u2014 the text matches VDOE's own published August 2023 standards). Items
sample Kindergarten, Grade 3 and Grade 5, not every grade in the band:

- **K.NS.1** \u2014 counting and grouping into tens and ones up to 100.
- **K.MG.2** \u2014 identifying plane figures (circles, triangles, squares, rectangles) by sides/vertices.
- **3.NS.3** \u2014 representing and comparing fractions with region/length/set models.
- **3.CE.2** \u2014 multiplication and division facts through 10 \u00d7 10, with automaticity.
- **3.MG.1** \u2014 estimating/measuring with standard U.S. Customary and metric units.
- **3.MG.4** \u2014 identifying and naming polygons by side count.
- **5.NS.2** \u2014 prime and composite numbers, prime factorization up to 100.
- **5.CE.1** \u2014 multistep problems with all four whole-number operations.
- **5.CE.2** \u2014 adding/subtracting fractions with unlike denominators.
- **5.CE.4** \u2014 order of operations with whole numbers.

## Middle school math (6-8 Virginia SOL) \u2014 `packs/math/courses/va-sol-middle/`

Same source document as above. Items sample Grade 6 and Grade 7:

- **6.NS.1** \u2014 fraction/decimal/percent equivalence.
- **6.NS.2** \u2014 representing, comparing and ordering integers.
- **6.NS.3** \u2014 patterns with whole-number exponents and perfect squares.
- **6.CE.1** \u2014 multiplying and dividing fractions and mixed numbers.
- **7.NS.1** \u2014 scientific notation, converting to/from standard decimal form.
- **7.NS.3** \u2014 square roots of perfect squares from 0 to 400.
- **7.CE.2** \u2014 proportional relationships, ratio tables and proportions.
- **7.MG.1** \u2014 volume/surface area of rectangular prisms and right cylinders.
- **7.MG.2** \u2014 similar triangles and scale factor.
- **7.MG.3** \u2014 classifying quadrilaterals by their properties.

## High school math: Algebra 1, Geometry, Algebra 2 (Virginia SOL) \u2014 `packs/math/courses/va-sol-high/`

Same source document (Algebra 1 begins at document page 61, Geometry at page 66, Algebra 2 at page
75 of the August 2023 PDF). The Algebra 2 item's standard text was cross-checked against VDOE's
separate **"2023 Algebra 2 Mathematics SOL \u2014 Summary of Changes"**
(https://www.doe.virginia.gov/home/showpublisheddocument/49329/638325360068970000), which lists the
full A2.EO/A2.EI/A2.F/A2.ST code set:

- **A.EO.2** \u2014 factoring first/second-degree polynomials in one variable.
- **A.EO.3** \u2014 laws of exponents.
- **A.EI.1** \u2014 multistep linear equations in one variable.
- **A.EI.3** \u2014 real solutions of a quadratic equation in one variable.
- **A.F.1** \u2014 linear functions: slope, intercepts, domain/range.
- **A.F.2** \u2014 quadratic functions: x-intercepts, vertex, domain/range.
- **G.RLT.2** \u2014 angle-pair relationships formed by parallel lines and a transversal.
- **G.TR.1** \u2014 the triangle inequality (range of a third side's length).
- **G.TR.4** \u2014 right-triangle trigonometry and the Pythagorean theorem.
- **G.PC.3** \u2014 properties of circles (circumference, arc length/area of a sector).
- **A2.EO.2** \u2014 simplifying and determining equivalent radical expressions.

## Math test-out ladder (K-12) \u2014 `packs/math/courses/test-out-ladder/`

Adds no new facts: every item is the exact same object (same id, same SOL citation) reused from
the elementary, middle or high-school course above, strung into one rising climb (stage 1 = K,
stage 2 = 3-5, stage 3 = 6-8, stage 4 = 9-12). See those three courses' entries above for sourcing.

## GED Mathematical Reasoning \u2014 `packs/math/courses/ged-math-reasoning/`

Sourced live (fetched Dec 2026, not from memory) from GED Testing Service's own published
**"Assessment Guide for Educators: Mathematical Reasoning"** (March 2016 edition):
https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-math.pdf (a
Wayback Machine snapshot taken 2026-08-26 was used to read the PDF, since GED's own automated-fetch
protections also blocked a direct request during this work \u2014 the text matches GED Testing
Service's own published guide). Appendix B/C of that guide lists the reference codes for every
Mathematical Reasoning assessment target: Q.1\u2013Q.8 (quantitative problem solving) and A.1\u2013A.7
(algebraic problem solving). Per the same guide, the test's own content split is approximately 45%
quantitative problem solving and 55% algebraic problem solving.

Four items are reused from the high-school bank (same question/answer, tagged with the GED code
whose skill it overlaps): `high-a1-linear-eq` (GED A.2), `high-a1-factor` (GED A.1.f),
`high-geo-pythagorean` (GED Q.4.e), `high-a1-quadratic-roots` (GED A.4). Six items are written new
for skills the high-school sample doesn't already cover:

- **Q.3.a** \u2014 unit rates.
- **Q.3.d** \u2014 two-step real-world percent problems (sales tax).
- **Q.4.a** \u2014 area and perimeter of rectangles.
- **Q.7.a** \u2014 mean, median, mode, range.
- **A.2.b** \u2014 real-world problems involving linear equations.
- **A.3.a** \u2014 linear inequalities in one variable.

## Virginia homeschool annual-assessment context

**Code of Virginia \u00a7 22.1-254.1** (https://law.lis.virginia.gov/vacode/22.1-254.1/) exempts
homeschooled students from SOL testing; what a parent must file by August 1 each year is a
composite score at or above the 4th stanine on a nationally-normed standardized achievement test
(or an equivalent ACT/SAT/PSAT score) covering core subjects, or a qualified evaluator's letter.
Virginia never adopted Common Core \u2014 it has always used its own Standards of Learning. This repo
is a study aid toward *what's expected to be known*, not a substitute for that required filing, a
nationally-normed test, the GED exam itself, or school.

**This site is a study aid only. It is not a substitute for school, a diploma, the GED exam, or any
required assessment.** Standards and assessment targets change; always confirm current requirements
with VDOE, GED Testing Service, or your own school division before relying on anything here.
