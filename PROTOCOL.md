# A disclosure audit for the published SAT matrix construction

Prospective protocol. Freeze this document, cohort generator, runner, independent checker and all inputs before executing the recovery diagnostic. This is a mathematical/model analysis, not an audit of any deployed service or a claim of a newly discovered cryptanalytic technique.

## Source and precise scope

Qi Duan and Ehab Al-Shaer, *Outsourcing SAT-based Verification Computations in Network Security*, arXiv:2505.16137v1, 22 May 2025. All nine pages of extracted text have been read; pages4–5 were rendered to check negations, integer equations and the separate F2 solution-set construction. No original implementation or experimental inputs were identified from the paper. We implement the SectionIII-B integer constraint construction, not the entire paper, not its timing tables, and not a peer-reviewed result. The related FRN preprint was read as context; its 2019 placeholder publication metadata is not a verified venue citation.

For a three-literal clause, convert true literal counts plus two binary auxiliary variables to total3. In coefficient form, the original-variable block has +1 for a positive literal and -1 for a negative literal; right-hand side is3 minus the number of negative literals. Two new columns for that clause are copies of the corresponding standard basis vector. The paper multiplies equations by a full-rank binary matrix over the integers/rationals. This differs from its subsequent F2 solution randomization; we do not conflate the fields.

Question: given only the transmitted matrix C=RA and vector d=Rb in the published block order, can a provider reconstruct R and the original encoded equations from the auxiliary columns? The anticipated algebraic identity is that selecting one auxiliary column per clause gives R itself. This implication was noticed analytically before any cohort execution. A finite study will check an implementation of it, not estimate the probability of an unexpected discovery.

## Assumptions and counterclaim boundaries

The provider knows the published encoding/layout and matrix dimensions, hence n=number_of_columns-2m. The selected columns are n+2i (zero-based). Clause and variable order are not additionally secret-shuffled. No secret key is passed into the recovery function. Rows are mixed using nonsingular binary R with ordinary rational arithmetic. Repeated clauses are allowed; each clause has exactly three distinct variables. We do not test the other transformations, combined F2 variable randomization, arbitrary hidden column permutations, cryptographic protocols, unbounded indistinguishability definitions or real network confidentiality. Names/semantic labels not encoded in the matrix are not recovered.

A successful reconstruction under these assumptions is enough to flag this construction before export. It is not evidence that every implementation or composition of the paper is broken. Ordinary rational elimination is an equally strong conventional control; equal results are expected. No detection superiority or new linear-algebra theorem is claimed.

## Complete fixed cohort

1. The worked two-clause example from paper page4, n=3: (x1 or x2 or x3) and (not x1 or x2 or not x3). Four independently seeded row mixes.
2. All255 nonempty subsets of the eight possible distinct three-literal clauses on three variables. Four independently seeded row mixes each. This finite family includes every original truth table induced by such a clause subset, including the all-eight-clauses unsatisfiable instance. It is not a balanced prediction benchmark.
3. Authored scale checks: n in {4,6,8}, m in {4,8,12}, four formula seeds, four row-mix seeds each. Draw each clause's three distinct variable indices uniformly, then independent signs. Keep repeats; do not remove easy, hard or unsatisfiable instances based on outcomes.

Total1168 transmitted instances, with each formula family kept identifiable. Generate binary R entries by independent fair bits and reject singular matrices using exact rational rank, until the first full-rank matrix. Seed each case with its stable ID. Rank rejection is an input-generation requirement, not result selection. Preserve rejection counts. No outcome-based parameter or cohort changes.

## Candidate, strong reference and primary checks

Candidate: extract the presumed repeated auxiliary columns into a putative R; require each pair to match and exact rank m; compute R inverse by Fraction arithmetic; recover A and b. Validate the entire claimed source encoding: auxiliary columns must be the duplicated identity block; each original row must have exactly three coefficients in {-1,+1}; remaining coefficients zero; RHS must equal3 minus the number of negatives. Return a source-compatible certificate and recovered equations, or an explicit unsupported/invalid-layout result. Never infer confidentiality from failure to recover.

Strong conventional reference: independently reorder one auxiliary column per clause to the pivot positions and rationally row-reduce [C|d], then restore the original column positions. It must reconstruct the same equations without calling the candidate inverse routine.

Primary result: exact recovery of encoded coefficients, RHS and mixing matrix on every registered case, with no R or original-A input to either recovery function. Report all failures and ties with the conventional reference. A success rate is a finite model result conditional on the known layout, not a real-world privacy rate.

Correctness is a separate gate: for all2^n original Boolean assignments, compare original CNF truth with existence of a binary auxiliary extension under the original and transformed equations. The independent checker enumerates all four auxiliary choices for each clause rather than trusting the runner's closed-form count. This yields a product count over clauses; multiplication by invertible R is checked exactly for representative witnesses, every original assignment and the complete matrix identity. For all cases with m<=3, independently enumerate ALL2^(n+2m) extended assignments and compare both systems directly. For larger cases, clearly label the factorized existential check rather than claim a full extended truth-table enumeration.

## Negative and robustness fixtures

For the first row mix of the worked example and all36 larger authored formulas, make four predetermined malformed transmissions: (a) alter one member of an auxiliary pair; (b) set the selected auxiliary column to zero (singular anchor); (c) add1 to the first RHS entry; (d) set an original-variable column to zero. These are diagnostic mutations, not real adversarial traffic. Some RHS/column mutations may remain compatible with a different valid source encoding; distinguish valid alternative certificates from rejected inputs. Do not label all perturbations as errors or tune rules to reject them. The independent checker must validate any accepted certificate by re-multiplication and source schema. Unknown arbitrary matrices should be labelled unsupported rather than private. All variants remain in results.

## Application and useful extension

Build a local pre-export disclosure desk showing original equations, transmitted equations, exposed auxiliary anchors, recovered equations and an exact certificate. Include a small policy-planning example encoded as authored Boolean constraints, explicitly separate from actual firewall configuration. Let a user paste an integer transmitted matrix/vector in the supported published layout; compute a rational certificate locally or explain unsupported structure. Export the numerical evidence and user notes separately. Never upload private matrices, claim a safe cryptographic replacement, contact a service, probe a network or use a real credential.

Add a source/result audit contract: satisfiability preservation and confidentiality are separate properties. The useful improvement is an explicit disclosure check and certificate before outsourcing, not a claim of improved solver performance or privacy. Offer evidence-driven questions/next research directions, not an invented working secure fix.

## Preservation and independent validation

Keep the first full output and any technical failure. Freeze algorithms and input hashes before the run; no tuning for a successful headline. An independent checker must not import the runner: use a separate exact elimination approach, direct CNF evaluation, per-clause four-choice enumeration and full small-instance extended truth tables. Verify all published projections and actual browser-exported certificates. Publication, native interaction QA, responsive states and hosted-byte verification are separate requirements. Any unperformed spoken-reader, exhaustive contrast, OS-motion or performance checks remain explicit. No email, Gmail access, paid service or model inference is used.
