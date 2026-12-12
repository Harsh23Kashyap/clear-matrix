# Clear Matrix: first saved findings

Under the published auxiliary-column layout, all 1,168 registered transmissions disclosed an exact reconstruction of the encoded equations and masking matrix. Conventional rational elimination reconstructed the same equations in every case. This is an application of elementary linear algebra, not an improved detection rate over that strong reference or a new cryptanalytic primitive.

The observation was anticipated analytically before execution: the two auxiliary columns for each clause begin as copies of a standard basis vector. Left multiplication turns those columns into copies of the corresponding masking-matrix column. When those positions are known, selecting one per clause reveals the mask; ordinary elimination then recovers the equations.

## What ran

The cohort includes four row mixes of the paper's worked example, four mixes of every one of the 255 nonempty subsets of the eight three-variable clauses, and 144 authored scale cases. There are 292 formulas and 1,168 transmissions. Sampling used the first four nonsingular binary matrices from each fixed seed; 1,932 singular draws were rejected as the specified input requirement. No recovery outcome was used to select cases.

An independent checker matched all 1,168 reconstructions, checked all 24,320 original Boolean assignments for an auxiliary extension, checked 10,044 representative extension witnesses under both systems, and exhaustively compared 130,560 extended binary assignments for the subset with at most three clauses. Larger cases use factorized existential checks and exact identities, not exhaustive extended enumeration.

Of 148 predetermined mutations, 147 changed transmissions were unsupported by the format check. One operation zeroed an already-zero unused variable column, changed nothing, and correctly retained a valid certificate. This is not a balanced detection benchmark. Unsupported does not mean private; accepted reconstruction certifies equations under assumptions rather than original provenance or secure mask generation.

## Source and limits

The source is Duan and Al-Shaer's 2025 arXiv preprint, Section III-B. The full paper text and mathematical pages 4–5 were read. No original implementation was located. This project reconstructs that integer-constraint construction, not the complete paper, timing tables, an actual network, or a cloud service.

The audit assumes the illustrated column layout is known and treats row multiplication over the rationals/integers. It does not assess hidden column permutations, the later F2 solution-set transformation, combinations of transformations, full indistinguishability definitions or unencoded semantic names. Failure to recover cannot establish confidentiality. The application flags a nonbinary inferred mask as outside the paper's binary choice even when its equations reconstruct correctly.

The useful extension is a local pre-export disclosure contract and an exportable exact certificate. An authored planning example illustrates how two Boolean policy requirements could be inspected before outsourcing; it is outside the registered research cohort and is not a deployed firewall configuration. No replacement cryptosystem, new solver speed, real-world leakage rate or general break of every implementation is claimed.
