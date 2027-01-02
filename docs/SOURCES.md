# Course sources

**AvioWeave Public School is a working codename, not yet confirmed by Lewis Moten.**

Every course in this repo is a study aid for what Virginia expects on its math Standards of
Learning (SOL), or what the GED exam expects on Mathematical Reasoning. **This is not a substitute
for school, a diploma, the GED exam itself, or Virginia's required homeschool annual assessment**
(Code of Virginia § 22.1-254.1).

## Elementary math (K-5 Virginia SOL) — `packs/math/courses/va-sol-elementary/`

Sourced live (fetched Dec 2026, not from memory) from the Virginia Department of Education's own
published document: **"Mathematics Standards of Learning for Virginia Public Schools" (August
2023)**, adopted by the Virginia Board of Education on August 31, 2023 and fully implemented
2024-2025. Index page:
https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics
(the PDF itself sits behind that department's document host; a Wayback Machine snapshot taken
2024-11-13 was used to read it, since the live host's edge network returned a 403 to automated
fetches during this work — the text matches VDOE's own published August 2023 standards). Items
sample Kindergarten, Grade 3, Grade 4 and Grade 5, not every grade in the band. The Grade 4 items
were fetched the same way (Wayback Machine snapshot, 2027-01-02) from the separate grade-specific
**"2023 Grade 4" PDF** (VDOE showpublisheddocument/48926/638603401650470000, reached via the same
index page's per-grade table):

- **K.NS.1** — counting and grouping into tens and ones up to 100.
- **K.MG.2** — identifying plane figures (circles, triangles, squares, rectangles) by sides/vertices.
- **3.NS.3** — representing and comparing fractions with region/length/set models.
- **3.CE.2** — multiplication and division facts through 10 × 10, with automaticity.
- **3.MG.1** — estimating/measuring with standard U.S. Customary and metric units.
- **3.MG.4** — identifying and naming polygons by side count.
- **4.NS.3** — comparing fractions with like numerators and unlike denominators of 12 or less.
- **4.CE.2** — multiplication facts through 12 × 12, with automaticity.
- **4.MG.3** — developing/using the area and perimeter formulas for rectangles and squares.
- **4.MG.6** — identifying/describing solid figures by faces, edges and vertices.
- **5.NS.2** — prime and composite numbers, prime factorization up to 100.
- **5.CE.1** — multistep problems with all four whole-number operations.
- **5.CE.2** — adding/subtracting fractions with unlike denominators.
- **5.CE.4** — order of operations with whole numbers.

## Middle school math (6-8 Virginia SOL) — `packs/math/courses/va-sol-middle/`

Same source document as above. Items sample Grade 6 and Grade 7:

- **6.NS.1** — fraction/decimal/percent equivalence.
- **6.NS.2** — representing, comparing and ordering integers.
- **6.NS.3** — patterns with whole-number exponents and perfect squares.
- **6.CE.1** — multiplying and dividing fractions and mixed numbers.
- **7.NS.1** — scientific notation, converting to/from standard decimal form.
- **7.NS.3** — square roots of perfect squares from 0 to 400.
- **7.CE.2** — proportional relationships, ratio tables and proportions.
- **7.MG.1** — volume/surface area of rectangular prisms and right cylinders.
- **7.MG.2** — similar triangles and scale factor.
- **7.MG.3** — classifying quadrilaterals by their properties.

## High school math: Algebra 1, Geometry, Algebra 2 (Virginia SOL) — `packs/math/courses/va-sol-high/`

Same source document (Algebra 1 begins at document page 61, Geometry at page 66, Algebra 2 at page
75 of the August 2023 PDF). The Algebra 2 item's standard text was cross-checked against VDOE's
separate **"2023 Algebra 2 Mathematics SOL — Summary of Changes"**
(https://www.doe.virginia.gov/home/showpublisheddocument/49329/638325360068970000), which lists the
full A2.EO/A2.EI/A2.F/A2.ST code set:

- **A.EO.2** — factoring first/second-degree polynomials in one variable.
- **A.EO.3** — laws of exponents.
- **A.EI.1** — multistep linear equations in one variable.
- **A.EI.3** — real solutions of a quadratic equation in one variable.
- **A.F.1** — linear functions: slope, intercepts, domain/range.
- **A.F.2** — quadratic functions: x-intercepts, vertex, domain/range.
- **G.RLT.2** — angle-pair relationships formed by parallel lines and a transversal.
- **G.TR.1** — the triangle inequality (range of a third side's length).
- **G.TR.4** — right-triangle trigonometry and the Pythagorean theorem.
- **G.PC.3** — properties of circles (circumference, arc length/area of a sector).
- **A2.EO.2** — simplifying and determining equivalent radical expressions.

## Math test-out ladder (K-12) — `packs/math/courses/test-out-ladder/`

Adds no new facts: every item is the exact same object (same id, same SOL citation) reused from
the elementary, middle or high-school course above, strung into one rising climb (stage 1 = K,
stage 2 = 3-5, stage 3 = 6-8, stage 4 = 9-12). See those three courses' entries above for sourcing.

## GED Mathematical Reasoning — `packs/math/courses/ged-math-reasoning/`

Sourced live (fetched Dec 2026, not from memory) from GED Testing Service's own published
**"Assessment Guide for Educators: Mathematical Reasoning"** (March 2016 edition):
https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-math.pdf (a
Wayback Machine snapshot taken 2026-08-26 was used to read the PDF, since GED's own automated-fetch
protections also blocked a direct request during this work — the text matches GED Testing
Service's own published guide). Appendix B/C of that guide lists the reference codes for every
Mathematical Reasoning assessment target: Q.1–Q.8 (quantitative problem solving) and A.1–A.7
(algebraic problem solving). Per the same guide, the test's own content split is approximately 45%
quantitative problem solving and 55% algebraic problem solving.

Four items are reused from the high-school bank (same question/answer, tagged with the GED code
whose skill it overlaps): `high-a1-linear-eq` (GED A.2), `high-a1-factor` (GED A.1.f),
`high-geo-pythagorean` (GED Q.4.e), `high-a1-quadratic-roots` (GED A.4). Six items are written new
for skills the high-school sample doesn't already cover:

- **Q.3.a** — unit rates.
- **Q.3.d** — two-step real-world percent problems (sales tax).
- **Q.4.a** — area and perimeter of rectangles.
- **Q.7.a** — mean, median, mode, range.
- **A.2.b** — real-world problems involving linear equations.
- **A.3.a** — linear inequalities in one variable.

## Virginia homeschool annual-assessment context

**Code of Virginia § 22.1-254.1** (https://law.lis.virginia.gov/vacode/22.1-254.1/) exempts
homeschooled students from SOL testing; what a parent must file by August 1 each year is a
composite score at or above the 4th stanine on a nationally-normed standardized achievement test
(or an equivalent ACT/SAT/PSAT score) covering core subjects, or a qualified evaluator's letter.
Virginia never adopted Common Core — it has always used its own Standards of Learning. This repo
is a study aid toward *what's expected to be known*, not a substitute for that required filing, a
nationally-normed test, the GED exam itself, or school.

**This site is a study aid only. It is not a substitute for school, a diploma, the GED exam, or any
required assessment.** Standards and assessment targets change; always confirm current requirements
with VDOE, GED Testing Service, or your own school division before relying on anything here.

## Elementary reading (K-5 Virginia SOL) — `packs/reading/courses/va-sol-elementary/`

Sourced live (fetched Dec 2026, not from memory) from the Virginia Department of Education's own
published document: **"English Standards of Learning for Virginia Public Schools" (March 2024)**,
adopted by the Virginia Board of Education on March 28, 2024. This 2024 revision replaced the 2017
English SOL and restructured every grade's standards under new strand codes (Reading Literary Text
`RL`, Reading Informational Text `RI`, Reading and Vocabulary `RV`, Writing `W`, Language Usage
`LU`, Foundations for Reading `FFR`, Communication `C`, Research `R`). Index page:
https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/english-reading-literacy/standards-of-learning
(the PDF itself sits behind that department's document host; a Wayback Machine snapshot taken
2026-02-23 was used to read it, since the live host returned an HTML redirect to an automated fetch
during this work — the text matches VDOE's own published March 2024 standards, document ID
53643/638499760936600000). Items sample Kindergarten, Grade 3 and Grade 5, not every grade in the
band:

- **K.RL.1** — retelling a familiar story in sequential order (beginning, middle, end).
- **K.RI.1** — asking and answering literal (who, what, when, where) questions about a text.
- **3.RL.1** — identifying a story's central conflict and resolution.
- **3.RI.1** — determining the main idea of a multi-paragraph text.
- **3.RV.1** — using strategies to infer word meanings from context.
- **3.LU.2** — using commas correctly in a series.
- **5.RL.2** — analyzing an author's use of figurative language (e.g., simile).
- **5.RI.2** — describing a text's organizational pattern (cause/effect, compare/contrast, etc.).
- **5.RV.1** — using Greek and Latin roots/affixes to determine word meaning.
- **5.LU.1** — using adverbs of time, frequency, degree and certainty.

## Middle school reading (6-8 Virginia SOL) — `packs/reading/courses/va-sol-middle/`

Same source document as above. Items sample Grade 6 and Grade 7:

- **6.RL.1** — differentiating internal vs. external conflict in a story.
- **6.RI.1** — tracing an argument's claims, distinguishing those supported by evidence.
- **6.RV.1** — explaining figurative language: simile, hyperbole, metaphor, personification.
- **6.LU.2** — punctuating dialogue and direct quotations.
- **7.RL.1** — describing stated/implied themes and analyzing their development.
- **7.RL.2** — analyzing how an author's style develops tone.
- **7.RI.1** — tracing an argument's claims and assessing evidence relevance.
- **7.RV.1** — distinguishing nuances among connotations of similar-denotation words.
- **7.LU.1** — constructing simple, compound, complex and compound-complex sentences.
- **7.LU.2** — avoiding comma splices and run-on sentences.

## High school reading/language arts (9-12 Virginia SOL) — `packs/reading/courses/va-sol-high/`

Same source document, sampling grades 9 through 12 (each grade's body of literature standards are
explicitly "interchangeable" per the document's own note on grades 10-12):

- **9.RI.2** — analyzing rhetorical devices that create ethos, logos and pathos.
- **9.LU.1** — using active and passive voice appropriately.
- **10.RL.2** — analyzing literary devices including allusion, allegory and paradox.
- **10.LU.2** — applying the rules for using a colon, including introducing a list.
- **11.RV.1** — analyzing nuances in meaning among words with similar denotations.
- **11.RI.1** — evaluating the relevance and quality of an author's claims and evidence.
- **12.RI.2** — analyzing the cumulative impact of word choice on meaning, attitude and mood.
- **12.LU.1** — using independent, dependent, noun, relative and adverbial clauses.

## Reading test-out ladder (K-12) — `packs/reading/courses/test-out-ladder/`

Adds no new facts: every item is the exact same object (same id, same SOL citation) reused from
the elementary, middle or high-school course above, strung into one rising climb (stage 1 = K,
stage 2 = 3-5, stage 3 = 6-8, stage 4 = 9-12). See those three courses' entries above for sourcing.

## GED Reasoning Through Language Arts (RLA) — `packs/reading/courses/ged-rla-reasoning/`

Sourced live (fetched Dec 2026, not from memory) from GED Testing Service's own published
**"Assessment Guide for Educators: Reasoning Through Language Arts (RLA)"** (June 2016 edition):
https://www.ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-rla.pdf
(fetched directly; GED's edge network did not block this particular document during this work).
Appendix B of that guide lists the reporting-category reference codes: R.1-R.9 (reading), W.1-W.3
(writing/extended response), L.1-L.2 (language/editing). Per the same guide, the RLA test's own
content specifications are: 75% of test texts are informational (including workplace contexts),
25% are literary; the test covers three essential skills — close reading, clear writing, and
editing/understanding standard written English in context.

Four items are reused from the high-school bank (same question/answer, tagged with the GED code
whose skill it overlaps): `read-high-rhetoric` (GED R.6.4, rhetorical techniques), `read-high-evidence`
(GED R.8.3, evaluating relevance/sufficiency of evidence), `read-high-clauses` (GED L.1.6, parallelism
and subordination/coordination), `read-high-connotation` (GED R.4.2, how word choice affects meaning
or tone). Six items are written new for skills the high-school sample doesn't already cover:

- **R.2.1** — comprehending explicit details and main ideas in a text.
- **R.6.1** — determining an author's point of view or purpose.
- **L.1.2** — editing to correct subject-verb agreement errors.
- **L.1.3** — editing to correct pronoun-antecedent agreement errors.
- **R.4.1** — determining the meaning of words/phrases as used in a text.
- **W.3** — writing clearly with sufficient command of standard English conventions.

## Electives pack (packs/electives/)

The electives pack's sources (Warren County Public Schools' own published 2026-27 Program of
Studies, fetched live from wcpsva.org/programofstudies, and general public-speaking fundamentals)
are documented in `packs/electives/README.md` and in each course's own `sources` field, not
repeated here: this file covers only the math and reading packs' VDOE/GED sourcing above.

## Elementary science (K-5 Virginia SOL) — `packs/science/courses/va-sol-elementary/`

Sourced live (fetched Jan 2027, not from memory) from the Virginia Department of Education's own
published documents: **"Science Standards of Learning for Virginia Public Schools" (adopted
October 2018)** and the matching Science Standards of Learning Curriculum Framework. Index page:
https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/science/standards-of-learning.
Items sample Kindergarten, Grade 3 and Grade 5, not every grade in the band:

- **K.2** — pushes and pulls affect the motion of objects.
- **K.5** — the five basic senses correspond to specific human body structures.
- **3.2** — the direction and size of force affect motion; simple machines change force.
- **3.7** — the water cycle, driven by energy from the sun.
- **5.4** — electricity is transmitted and used in daily life (conductors/insulators, circuits).
- **5.6** — visible light has characteristics and behaves in predictable ways (transverse waves).

## Middle school science (6-8 Virginia SOL) — `packs/science/courses/va-sol-middle/`

Same source documents as above. Virginia's middle-school sequence runs Grade 6 science by grade,
then Life Science and Physical Science as division-ordered courses (not named "grade 7"/"grade
8" science):

- **6.2** — the solar system is organized; planets differ in size and orbit distance.
- **6.7** — air has properties (mass, takes up space).
- **LS.5** — biotic and abiotic factors affect an ecosystem; matter moves via the carbon, water
  and nitrogen cycles.
- **LS.10** — organisms reproduce and transmit genetic information; Punnett squares predict
  inherited-trait probability.
- **PS.8** — work, force and motion are related; motion is described by Newton's laws.
- **PS.9** — basic principles of electricity and magnetism; an imbalance of charge generates
  static electricity.

## High school science (Earth Science, Biology, Chemistry, Physics) — `packs/science/courses/va-sol-high/`

Same source documents, drawing on the separate high-school course standards (Earth Science ES.x,
Biology BIO.x, Chemistry CH.x, Physics PH.x):

- **ES.1** — Earth science investigations, including measurement tools (volume, mass, density).
- **BIO.2** — chemical/biochemical processes essential for life; photosynthesis and cellular
  respiration capture, store and transform energy.
- **BIO.5** — common mechanisms for inheritance; DNA's structure is the foundation for protein
  synthesis.
- **BIO.7** — populations change through time; natural selection is a mechanism of evolution.
- **CH.3** — atoms are conserved in chemical reactions; chemical formulas model atom counts.
- **CH.4** — molar relationships; Avogadro's principle is their basis.
- **PH.3** — relationships among force, mass and acceleration; Newton's laws of motion.
- **PH.4** — conservation laws govern all interactions; momentum is conserved unless an impulse
  acts on the system.
- **PH.5** — waves transmit energy in predictable patterns.

## Science test-out ladder (K-12) — `packs/science/courses/test-out-ladder/`

Adds no new facts: every item is the exact same object (same id, same SOL citation) reused from
the elementary, middle or high-school course above, strung into one rising climb (stage 1 = K,
stage 2 = 3-5, stage 3 = 6-8, stage 4 = 9-12). See those three courses' entries above for
sourcing.

## GED Science — `packs/science/courses/ged-science/`

Sourced live (fetched Jan 2027, not from memory) from GED Testing Service's own published
**"Assessment Guide for Educators: Science"** (October 2020 edition):
https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-science.pdf.
Chapter 1/Appendix C of that guide lists the reference codes: each item aligns with one Science
Practice (SP.1-SP.8, e.g. SP.8.a describe a data set statistically, SP.8.c determine probability
of events) and one Content Topic (L.a-L.f life science, P.a-P.c physical science, ES.a-ES.c Earth
and space science). Per the same guide, the test's own content split is 40% life science, 40%
physical science, 20% Earth and space science.

Four items are reused from the high-school bank (same question/answer, tagged with the GED
Science Practice and Content Topic codes whose skills they overlap): `sci-bio-photosynthesis`
(SP.7.a, L.b.1), `sci-bio-dna` (SP.7.a, L.e.1), `sci-bio-natural-selection` (SP.7.a, L.f.2),
`sci-ph-newton` (SP.7.a, P.b.2). Six items are written new for Science Practices the high-school
sample doesn't already cover:

- **SP.8.a** — describing a data set statistically (mean of five reaction-time trials).
- **SP.8.c** — probability of events via a Punnett square (a Tt x Tt cross).
- **SP.2.e** — identifying independent and dependent variables (a boiling-time experiment).
- **SP.3.b** — reasoning from data or evidence to a conclusion (wetland loss and flooding).
- **SP.1.c** — understanding a non-textual presentation (the peak of a height-vs-time graph).
- **SP.7.b** — applying a formula from a scientific theory (speed = distance / time).

## Elementary history/social science (K-5 Virginia SOL) — `packs/history/courses/va-sol-elementary/`

Sourced live (fetched Jan 2027, not from memory) from the Virginia Department of Education's own
published document: **"History and Social Science Standards of Learning for Virginia Public
Schools," approved by the Virginia Board of Education April 20, 2023.** Index page:
https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276.
Items sample Kindergarten, Grade 4 (Virginia Studies) and Grade 5 (US History to 1865), not
every grade in the band:

- **K.5** — the roles of important community members (medical personnel, first responders,
  teachers, business leaders).
- **K.7** — maps and globes: similarities/differences, basic symbols.
- **VS.1** — Virginia's five geographic regions and their influence on Virginia history.
- **VS.5** — Virginia's role in the American Revolution, including the victory at Yorktown.
- **USI.5/6** — Colonial America and the American Revolution, including the Declaration of
  Independence.
- **USI.9** — the Civil War (began 1861).

## Middle school history/social science (6-8 Virginia SOL) — `packs/history/courses/va-sol-middle/`

Same source document. Grade 6 is US History 1865-present (USII), Grade 7 is Civics and
Economics (CE), Grade 8 is World Geography (WG):

- **USII.1** — westward expansion after the mid-19th century and its motivations.
- **USII.2** — the ongoing effects of Reconstruction, including Lincoln's assassination.
- **CE.1** — foundations of American constitutional democracy, including the Constitution's
  Preamble.
- **CE.6** — citizenship, including First Amendment rights (speech, press, assembly, petition,
  religion).
- **CE.11** — economic decision-making; scarcity means every choice has an opportunity cost.
- **WG.6** — the regions of Russia and Central Asia.

## High school history/social science (World History I/II, Virginia and US History, Government) — `packs/history/courses/va-sol-high/`

Same source document, drawing on the high-school course standards:

- **WHI.1** — the Paleolithic Era into the Neolithic Era; technological/social developments
  giving rise to settled life.
- **WHII.1** — the political, cultural, geographic and economic conditions of the world around
  1500 A.D., including major world religions.
- **VUS.1** — early North America, including entrepreneurial early explorers such as Ponce de
  León.
- **VUS.10** — westward movement's effect on Indigenous peoples in the late 19th century,
  including the Battle of Little Bighorn.
- **GOVT.1** — foundations of American constitutional government, including its roots in
  Athenian democracy and the Roman Republic.

## History/social science test-out ladder (K-12) — `packs/history/courses/test-out-ladder/`

Adds no new facts: every item is the exact same object (same id, same SOL citation) reused from
the elementary, middle or high-school course above, strung into one rising climb (stage 1 = K,
stage 2 = Virginia Studies/US History I, stage 3 = 6-8, stage 4 = 9-12). See those three
courses' entries above for sourcing.

## GED Social Studies — `packs/history/courses/ged-social-studies/`

Sourced live (fetched Jan 2027, not from memory) from GED Testing Service's own published
**"Assessment Guide for Educators: Social Studies"** (current edition):
https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-social-studies.pdf
(fetched directly). Chapter 1/Appendix D of that guide lists the reference codes: each item
aligns with one Social Studies Practice (SSP.1-SSP.11, e.g. SSP.1.a determine details explicitly
stated in a primary source, SSP.10 read and interpret graphs/charts/data) and one Content Topic
(CG.a-CG.f Civics and Government, USH.a-USH.h U.S. History, E.a-E.h Economics, G.a-G.d Geography
and the World). Per the same guide, the test's own content split is approximately 50% Civics and
Government, 20% U.S. History, 15% Economics, 15% Geography and the World.

Three items are reused from the high-school bank (same question/answer, tagged with the GED
Social Studies Practice and Content Topic codes whose skills they overlap): `hist-govt-foundations`
(SSP.2.a, CG.a.1), `hist-vus-explorers` (SSP.2.b, USH.e), `hist-vus-littlebighorn` (SSP.3.a,
USH.b.7). Eight items are written new for Social Studies Practices and content domains (including
economics and geography, which the VA high-school sample doesn't touch at all) the high-school
sample doesn't already cover:

- **SSP.1.a, CG.d.1** — a detail explicitly stated in the First Amendment's own text.
- **SSP.7.a, USH.c.1** — distinguishing fact from opinion (the Emancipation Proclamation).
- **SSP.10, E.d.9** — reading a data table (U.S. annual GDP growth rates).
- **E.c.5** — opportunity cost (a farmer's choice between corn and soybeans).
- **SSP.3.a, E.d.11** — cause and effect in economic policy (the 1930 Smoot-Hawley Tariff Act).
- **SSP.5.a, USH.d.3** — an author's point of view in a primary source (MLK's "Letter from
  Birmingham Jail").
- **G.c.1** — concepts of region and place (the "Rust Belt" as an economic/industrial region).
- **CG.b.6** — separation of powers (Congress's war-declaring power vs. the President's
  commander-in-chief role).
